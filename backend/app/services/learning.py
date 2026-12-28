from dataclasses import dataclass
from datetime import UTC, datetime
from typing import Any

from sqlalchemy import and_, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.md_Countries import Country
from app.models.md_Idioms import Idiom
from app.models.md_Pages import Page
from app.models.md_Sayings import Saying
from app.models.md_Synonyms import Synonym
from app.models.md_UserWordProgress import UserWordProgress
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
    extra_fields: campos adicionales que viajan en la respuesta.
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
        ("present", "simple_past", "present_part", "past_part"),
    ),
    "synonyms": LearningModule("synonyms", Synonym, "word", "synonym"),
    "sayings": LearningModule("sayings", Saying, "saying", "meaning", ("example",)),
    "countries": LearningModule("countries", Country, "country", "adjective", ("person",)),
}

# Subtítulo de página para cada tipo de verbo (los seeds usan esos nombres)
VERB_TYPE_SUBTITLES: dict[str, str] = {
    "regular": "Regular Verbs",
    "irregular": "Irregular Verbs",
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


def serialize_word(module: LearningModule, word: Any, progress: Any | None) -> dict[str, Any]:
    return {
        "id": word.id,
        "word": getattr(word, module.word_field),
        "meaning": getattr(word, module.meaning_field),
        "extra": {field: getattr(word, field) or "" for field in module.extra_fields},
        "page_number": word.page_number,
        "mastery_level": progress.mastery_level if progress else NEW,
        "attempts": progress.attempts if progress else 0,
        "last_reviewed_at": progress.last_reviewed_at if progress else None,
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


def _progress_join(model: type[Any], user_id: int, module: LearningModule) -> Any:
    return and_(
        UserWordProgress.word_id == model.id,
        UserWordProgress.user_id == user_id,
        UserWordProgress.module == module.name,
    )


async def get_progress(
    session: AsyncSession,
    module: LearningModule,
    user_id: int,
    verb_type: str | None = None,
) -> dict[str, float | int]:
    model = module.model

    total_stmt = select(func.count(model.id))
    counts_stmt = select(UserWordProgress.mastery_level, func.count(UserWordProgress.id)).where(
        UserWordProgress.user_id == user_id,
        UserWordProgress.module == module.name,
    )
    if verb_type is not None:
        subtitle = VERB_TYPE_SUBTITLES[verb_type]
        total_stmt = total_stmt.join(Page, Page.id == model.pages_id).where(
            Page.subtitle == subtitle
        )
        word_ids = (
            select(model.id)
            .join(Page, Page.id == model.pages_id)
            .where(Page.subtitle == subtitle)
        )
        counts_stmt = counts_stmt.where(UserWordProgress.word_id.in_(word_ids))

    total = (await session.execute(total_stmt)).scalar_one()
    counts = {
        level: count
        for level, count in (
            await session.execute(counts_stmt.group_by(UserWordProgress.mastery_level))
        ).all()
    }

    new_count = counts.get(NEW, 0)
    learning_count = counts.get(LEARNING_FLASHCARD, 0) + counts.get(LEARNING_WRITING, 0)
    mastered_count = counts.get(MASTERED, 0)
    # Las palabras sin fila de progreso cuentan como nuevas
    tracked = new_count + learning_count + mastered_count
    new_count += max(0, total - tracked)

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


async def build_session(
    session: AsyncSession,
    module: LearningModule,
    *,
    user_id: int,
    limit: int = 15,
    verb_type: str | None = None,
    pool: str | None = None,
) -> list[tuple[Any, Any | None]]:
    """Cola dinámica por usuario: repaso prioritario, luego nuevas y por último dominadas.

    Con pool="studied" (juegos) devuelve primero las palabras ya practicadas por
    el usuario y completa con las primeras palabras del libro si faltan.
    """
    model = module.model
    batch: list[tuple[Any, Any | None]] = []

    def scoped(stmt: Any) -> Any:
        if verb_type is not None:
            stmt = stmt.join(Page, Page.id == model.pages_id).where(
                Page.subtitle == VERB_TYPE_SUBTITLES[verb_type]
            )
        return stmt

    if pool == "studied":
        studied_stmt = (
            scoped(
                select(model, UserWordProgress)
                .join(UserWordProgress, _progress_join(model, user_id, module))
                .where(
                    UserWordProgress.user_id == user_id,
                    UserWordProgress.module == module.name,
                    UserWordProgress.attempts > 0,
                )
            )
            .order_by(model.page_number.asc(), model.id.asc())
            .limit(limit)
        )
        batch.extend((await session.execute(studied_stmt)).all())

        remaining = limit - len(batch)
        if remaining > 0:
            selected_ids = [word.id for word, _ in batch]
            fill_stmt = (
                scoped(
                    select(model, UserWordProgress)
                    .outerjoin(UserWordProgress, _progress_join(model, user_id, module))
                    .where(
                        or_(
                            UserWordProgress.id.is_(None),
                            UserWordProgress.attempts == 0,
                        )
                    )
                )
                .order_by(model.page_number.asc(), model.id.asc())
                .limit(remaining)
            )
            if selected_ids:
                fill_stmt = fill_stmt.where(model.id.notin_(selected_ids))
            batch.extend((await session.execute(fill_stmt)).all())
        return batch

    review_limit = min(REVIEW_PRIORITY_LIMIT, limit)
    if review_limit > 0:
        review_stmt = (
            scoped(
                select(model, UserWordProgress)
                .join(UserWordProgress, _progress_join(model, user_id, module))
                .where(
                    UserWordProgress.user_id == user_id,
                    UserWordProgress.module == module.name,
                    UserWordProgress.mastery_level.in_([LEARNING_FLASHCARD, LEARNING_WRITING]),
                )
            )
            .order_by(UserWordProgress.last_reviewed_at.asc().nullsfirst(), model.id.asc())
            .limit(review_limit)
        )
        batch.extend((await session.execute(review_stmt)).all())

    new_slots = limit - len(batch)
    if new_slots > 0:
        new_stmt = (
            scoped(
                select(model, UserWordProgress)
                .outerjoin(UserWordProgress, _progress_join(model, user_id, module))
                .where(
                    or_(
                        UserWordProgress.id.is_(None),
                        and_(
                            UserWordProgress.user_id == user_id,
                            UserWordProgress.module == module.name,
                            UserWordProgress.mastery_level == NEW,
                        ),
                    )
                )
            )
            .order_by(model.page_number.asc(), model.id.asc())
            .limit(new_slots)
        )
        batch.extend((await session.execute(new_stmt)).all())

    fill_slots = limit - len(batch)
    if fill_slots > 0:
        fill_stmt = (
            scoped(
                select(model, UserWordProgress)
                .join(UserWordProgress, _progress_join(model, user_id, module))
                .where(
                    UserWordProgress.user_id == user_id,
                    UserWordProgress.module == module.name,
                    UserWordProgress.mastery_level == MASTERED,
                )
            )
            .order_by(UserWordProgress.last_reviewed_at.asc().nullsfirst(), model.id.asc())
            .limit(fill_slots)
        )
        batch.extend((await session.execute(fill_stmt)).all())

    return batch


async def get_or_create_progress(
    session: AsyncSession, user_id: int, module: LearningModule, word_id: int
) -> UserWordProgress:
    progress = (
        await session.execute(
            select(UserWordProgress).where(
                UserWordProgress.user_id == user_id,
                UserWordProgress.module == module.name,
                UserWordProgress.word_id == word_id,
            )
        )
    ).scalars().first()
    if progress is None:
        progress = UserWordProgress(
            user_id=user_id,
            module=module.name,
            word_id=word_id,
            mastery_level=NEW,
            attempts=0,
        )
        session.add(progress)
    return progress


async def register_answer(
    session: AsyncSession,
    module: LearningModule,
    word_id: int,
    mode: str,
    is_correct: bool,
    *,
    user_id: int,
) -> tuple[Any, Any] | None:
    model = module.model
    word = (await session.execute(select(model).where(model.id == word_id))).scalars().first()
    if word is None:
        return None

    progress = await get_or_create_progress(session, user_id, module, word_id)
    progress.attempts = (progress.attempts or 0) + 1
    progress.last_reviewed_at = datetime.now(UTC)
    progress.mastery_level = next_mastery_level(progress.mastery_level, mode, is_correct)
    await session.commit()
    await session.refresh(word)
    await session.refresh(progress)
    return word, progress
