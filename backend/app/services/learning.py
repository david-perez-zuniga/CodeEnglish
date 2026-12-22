from dataclasses import dataclass
from datetime import UTC, datetime
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.md_Countries import Country
from app.models.md_Idioms import Idiom
from app.models.md_Pages import Page
from app.models.md_Sayings import Saying
from app.models.md_Synonyms import Synonym
from app.models.md_Verbs import Verb
from app.models.md_Vocabulary import Vocabulary

# Máximo de palabras en repaso prioritario por sesión
REVIEW_PRIORITY_LIMIT = 5

# Nivel de dominio (mastery_level)
NEW = 0
LEARNING_FLASHCARD = 1
LEARNING_WRITING = 2
MASTERED = 3


@dataclass(frozen=True)
class LearningModule:
    """Describe un módulo de palabras con progreso de dominio.

    word_field: campo con el término en inglés (prompt del modo inglés).
    meaning_field: campo con la traducción al español.
    extra_fields: campos adicionales que viajan en la respuesta (se muestran o
    quedan disponibles para la UI sin cambiar el contrato base).
    """
    name: str
    model: type[Any]
    word_field: str
    meaning_field: str
    extra_fields: tuple[str, ...] = ()


MODULES: dict[str, LearningModule] = {
    "vocabulary": LearningModule("vocabulary", Vocabulary, "word", "meaning"),
    "idioms": LearningModule("idioms", Idiom, "phrase", "meaning", ("example",)),
    "verbs": LearningModule(
        "verbs",
        Verb,
        "base_form",
        "meaning",
        ("simple_past", "past_part"),
    ),
    "synonyms": LearningModule("synonyms", Synonym, "word", "synonym"),
    "sayings": LearningModule("sayings", Saying, "saying", "meaning", ("example",)),
    "countries": LearningModule("countries", Country, "country", "adjective", ("person",)),
}


class ModuleNotRegisteredError(Exception):
    def __init__(self, name: str) -> None:
        super().__init__(name)
        self.name = name


def get_module(name: str) -> LearningModule:
    module = MODULES.get(name)
    if module is None:
        raise ModuleNotRegisteredError(name)
    return module


def serialize_word(module: LearningModule, word: Any) -> dict[str, Any]:
    return {
        "id": word.id,
        "word": getattr(word, module.word_field),
        "meaning": getattr(word, module.meaning_field),
        "extra": {field: getattr(word, field) or "" for field in module.extra_fields},
        "page_number": word.page_number,
        "mastery_level": word.mastery_level,
        "attempts": word.attempts,
        "last_reviewed_at": word.last_reviewed_at,
    }


def next_mastery_level(current: int, mode: str, is_correct: bool) -> int:
    """Calcula el nuevo mastery_level según la regla de dominio."""
    if not is_correct:
        if current > LEARNING_FLASHCARD:
            return current - 1
        return current

    if mode == "flashcard" and current == NEW:
        return LEARNING_FLASHCARD

    if mode == "writing" and current in (NEW, LEARNING_FLASHCARD):
        return LEARNING_WRITING

    if current == LEARNING_WRITING:
        return MASTERED

    return current


async def get_progress(session: AsyncSession, module: LearningModule) -> dict[str, float | int]:
    model = module.model
    total = (await session.execute(select(func.count(model.id)))).scalar_one()

    counts = {
        level: count
        for level, count in (
            await session.execute(
                select(model.mastery_level, func.count(model.id)).group_by(model.mastery_level)
            )
        ).all()
    }

    new_count = counts.get(NEW, 0)
    learning_count = counts.get(LEARNING_FLASHCARD, 0) + counts.get(LEARNING_WRITING, 0)
    mastered_count = counts.get(MASTERED, 0)

    def percentage(part: int) -> float:
        if not total:
            return 0.0
        return round(part / total * 100, 2)

    return {
        "total_words": total,
        "new_count": new_count,
        "learning_count": learning_count,
        "mastered_count": mastered_count,
        "mastered_percentage": percentage(mastered_count),
        "learning_percentage": percentage(learning_count),
    }


# Subtítulo de página para cada tipo de verbo (los seeds usan esos nombres)
VERB_TYPE_SUBTITLES: dict[str, str] = {
    "regular": "Regular Verbs",
    "irregular": "Irregular Verbs",
}


async def build_session(
    session: AsyncSession,
    module: LearningModule,
    limit: int = 15,
    verb_type: str | None = None,
) -> list[Any]:
    """Cola dinámica: repaso prioritario, luego nuevas en orden del libro y por último repaso total.

    verb_type ('regular' | 'irregular') restringe la cola a las páginas de verbos
    de ese tipo (sólo aplica al módulo 'verbs').
    """
    model = module.model
    batch: list[Any] = []

    def scoped(stmt: Any) -> Any:
        if verb_type is None:
            return stmt
        subtitle = VERB_TYPE_SUBTITLES[verb_type]
        return stmt.join(Page, Page.id == model.pages_id).where(Page.subtitle == subtitle)

    review_limit = min(REVIEW_PRIORITY_LIMIT, limit)
    if review_limit > 0:
        review_stmt = scoped(
            select(model)
            .where(model.mastery_level.in_([LEARNING_FLASHCARD, LEARNING_WRITING]))
            .order_by(model.last_reviewed_at.asc().nullsfirst(), model.id.asc())
            .limit(review_limit)
        )
        batch.extend((await session.execute(review_stmt)).scalars().all())

    new_slots = limit - len(batch)
    if new_slots > 0:
        new_stmt = scoped(
            select(model)
            .where(model.mastery_level == NEW)
            .order_by(model.page_number.asc(), model.id.asc())
            .limit(new_slots)
        )
        batch.extend((await session.execute(new_stmt)).scalars().all())

    fill_slots = limit - len(batch)
    if fill_slots > 0:
        fill_stmt = scoped(
            select(model)
            .where(model.mastery_level == MASTERED)
            .order_by(model.last_reviewed_at.asc().nullsfirst(), model.id.asc())
            .limit(fill_slots)
        )
        batch.extend((await session.execute(fill_stmt)).scalars().all())

    return batch


async def register_answer(
    session: AsyncSession,
    module: LearningModule,
    word_id: int,
    mode: str,
    is_correct: bool,
) -> Any | None:
    model = module.model
    word = (await session.execute(select(model).where(model.id == word_id))).scalars().first()
    if word is None:
        return None

    word.attempts = (word.attempts or 0) + 1
    word.last_reviewed_at = datetime.now(UTC)
    word.mastery_level = next_mastery_level(word.mastery_level, mode, is_correct)
    await session.commit()
    await session.refresh(word)
    return word
