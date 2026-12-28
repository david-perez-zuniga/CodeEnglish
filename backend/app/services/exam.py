import random
import re
from dataclasses import dataclass
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.md_ExamAttempt import ExamAttempt
from app.models.md_Pages import Page
from app.models.md_UserWordProgress import UserWordProgress
from app.models.md_Verbs import Verb
from app.services import learning
from app.services.grammar_exam import build_grammar_exam_questions

EXAM_TOTAL = 50
PASS_SCORE = 40

# Reparto equilibrado por módulo:
#   Vocabulary 16 | Verbs 10 | Synonyms 8 | Sayings 6 | Countries 6 | Grammar 4
# Y en 3 bloques consecutivos (20 reconocimiento / 15 escritura / 15 dominio).
SECTIONS: list[dict[str, str | int]] = [
    {"block": 1, "title": "Recognition", "description": "Multiple choice (flashcards)", "questions": 20},
    {"block": 2, "title": "Writing & Precision", "description": "Write the exact translation or answer", "questions": 15},
    {"block": 3, "title": "Mastery", "description": "Verb conjugation and saying meanings", "questions": 15},
]


@dataclass(frozen=True)
class ExamSlot:
    module: str
    block: int
    kind: str
    count: int
    prompt_label: str


BLUEPRINT: list[ExamSlot] = [
    ExamSlot("vocabulary", 1, "multiple_choice", 9, "Vocabulary · choose the translation"),
    ExamSlot("synonyms", 1, "multiple_choice", 3, "Synonyms · choose the synonym"),
    ExamSlot("countries", 1, "multiple_choice", 3, "Countries · choose the nationality"),
    ExamSlot("sayings", 1, "multiple_choice", 1, "Sayings · choose the meaning"),
    ExamSlot("grammar", 1, "multiple_choice", 4, "Grammar · choose the correct sentence"),
    ExamSlot("vocabulary", 2, "writing", 7, "English → Spanish"),
    ExamSlot("synonyms", 2, "writing", 5, "Word → Synonym"),
    ExamSlot("countries", 2, "writing", 3, "Country → Nationality"),
    ExamSlot("verbs", 3, "conjugation", 10, "Conjugate the verb"),
    ExamSlot("sayings", 3, "saying_meaning", 5, "Saying → Meaning"),
]


def _split_answers(text: str) -> list[str]:
    if not text:
        return []
    parts = [part.strip() for part in re.split(r"[/,]", text) if part.strip()]
    return list(dict.fromkeys(parts)) or [text.strip()]


def _normalize_label(text: str) -> str:
    return text.strip().lower()


def _with_bare_to(answer: str) -> list[str]:
    answers = [answer]
    stripped = re.sub(r"^\(to\)\s*", "", answer, flags=re.IGNORECASE).strip()
    if stripped and stripped != answer:
        answers.append(stripped)
    return answers


async def _load_previous_words(session: AsyncSession, user_id: int) -> dict[str, set[int]]:
    """Ids de palabras usadas en el intento de examen más reciente del usuario."""
    stmt = (
        select(ExamAttempt)
        .where(ExamAttempt.user_id == user_id)
        .order_by(ExamAttempt.id.desc())
        .limit(1)
    )
    attempt = (await session.execute(stmt)).scalars().first()
    if attempt is None or not isinstance(attempt.used_words, dict):
        return {}
    previous: dict[str, set[int]] = {}
    for module_name, ids in attempt.used_words.items():
        if isinstance(ids, list):
            previous[str(module_name)] = {int(word_id) for word_id in ids}
    return previous


async def _pick_words(
    session: AsyncSession,
    module: learning.LearningModule,
    user_id: int,
    count: int,
    exclude_ids: set[int] | None = None,
    exclude_labels: set[str] | None = None,
    avoid_ids: set[int] | None = None,
) -> list[Any]:
    """Prefiere palabras estudiadas y evita las del intento de examen anterior.

    Orden de preferencia:
      1. estudiadas no usadas en el intento anterior
      2. no estudiadas no usadas en el intento anterior
      3. estudiadas usadas en el intento anterior (sólo si no alcanza)
      4. no estudiadas usadas en el intento anterior (sólo si no alcanza)
    No repite palabras ya usadas en este examen (por id) ni etiquetas repetidas
    del libro (varios seeds comparten la misma palabra en páginas distintas).
    """
    model = module.model
    excluded_ids = set(exclude_ids or set())
    excluded_labels = set(exclude_labels or set())
    previous_ids = set(avoid_ids or set())

    def label_of(word: Any) -> str:
        return _normalize_label(str(getattr(word, module.word_field)))

    studied_stmt = (
        select(model)
        .join(UserWordProgress, learning._progress_join(model, user_id, module))
        .where(
            UserWordProgress.user_id == user_id,
            UserWordProgress.module == module.name,
            UserWordProgress.attempts > 0,
        )
    )
    studied_all = [
        word
        for word in (await session.execute(studied_stmt)).scalars().all()
        if word.id not in excluded_ids and label_of(word) not in excluded_labels
    ]
    studied_ids = {word.id for word in studied_all}

    all_words = (
        await session.execute(select(model).order_by(model.page_number.asc(), model.id.asc()))
    ).scalars().all()
    rest_all = [
        word
        for word in all_words
        if word.id not in excluded_ids
        and word.id not in studied_ids
        and label_of(word) not in excluded_labels
    ]

    pools = [
        [word for word in studied_all if word.id not in previous_ids],
        [word for word in rest_all if word.id not in previous_ids],
        [word for word in studied_all if word.id in previous_ids],
        [word for word in rest_all if word.id in previous_ids],
    ]
    for pool in pools:
        random.shuffle(pool)

    selected: list[Any] = []
    taken_labels: set[str] = set()
    for pool in pools:
        for word in pool:
            if len(selected) == count:
                break
            label = label_of(word)
            if label in taken_labels:
                continue
            taken_labels.add(label)
            selected.append(word)
        if len(selected) == count:
            break
    return selected


async def _distractors(
    session: AsyncSession, module: learning.LearningModule, correct_label: str, count: int = 3
) -> list[str]:
    model = module.model
    field = getattr(model, module.meaning_field)
    rows = (await session.execute(select(field))).scalars().all()
    correct_norm = _normalize_label(correct_label)
    labels = list(dict.fromkeys(row for row in rows if row and _normalize_label(row) != correct_norm))
    random.shuffle(labels)
    return labels[:count]


def _multiple_choice(module_name: str, prompt: str, correct: str, distractors: list[str], label: str) -> dict[str, Any]:
    options = [correct, *distractors]
    random.shuffle(options)
    return {
        "module": module_name,
        "kind": "multiple_choice",
        "prompt": prompt,
        "prompt_label": label,
        "options": options,
        "answers": [correct],
        "correct_display": correct,
    }


async def _conjugation_question(
    session: AsyncSession, word: Verb, page_subtitle: str
) -> dict[str, Any]:
    irregular = "irregular" in (page_subtitle or "").lower()
    fields: list[dict[str, Any]] = []
    display: list[str] = []

    if irregular:
        fields.append({"key": "base", "label": "Simple Form", "answers": _with_bare_to(word.base_form)})
        display.append(f"Simple Form: {word.base_form}")
    fields.append(
        {
            "key": "simple_past",
            "label": "Simple Past",
            "answers": _split_answers(word.simple_past),
        }
    )
    display.append(f"Simple Past: {word.simple_past}")
    if irregular and word.present_part:
        fields.append(
            {"key": "gerund", "label": "Gerund", "answers": _split_answers(word.present_part)}
        )
        display.append(f"Gerund: {word.present_part}")
    fields.append(
        {
            "key": "past_part",
            "label": "Past Participle",
            "answers": _split_answers(word.past_part),
        }
    )
    display.append(f"Past Participle: {word.past_part}")

    return {
        "module": "verbs",
        "kind": "conjugation",
        "prompt": word.meaning,
        "prompt_label": "Irregular verb · write all forms" if irregular else f"Regular verb · base: {word.base_form}",
        "fields": fields,
        "correct_display": " · ".join(display),
    }


async def build_exam(session: AsyncSession, user_id: int) -> dict[str, Any]:
    """Arma el examen final de 50 preguntas en 3 bloques con reparto por módulo."""
    block_questions: dict[int, list[dict[str, Any]]] = {1: [], 2: [], 3: []}
    verbs_module = learning.get_module("verbs")
    used_ids: dict[str, set[int]] = {}
    used_labels: dict[str, set[str]] = {}
    picked_ids: dict[str, list[int]] = {}
    previous_words = await _load_previous_words(session, user_id)

    for slot in BLUEPRINT:
        if slot.module == "verbs":
            stmt = (
                select(Verb, Page.subtitle)
                .join(Page, Page.id == Verb.pages_id)
                .order_by(Verb.page_number.asc(), Verb.id.asc())
            )
            all_verbs = (await session.execute(stmt)).all()
            studied_ids = set(
                (
                    await session.execute(
                        select(UserWordProgress.word_id).where(
                            UserWordProgress.user_id == user_id,
                            UserWordProgress.module == verbs_module.name,
                            UserWordProgress.attempts > 0,
                        )
                    )
                ).scalars().all()
            )
            # El prompt de conjugación es el significado en español: se deduplica
            # por ese texto (dos verbos distintos pueden compartir significado).
            # Se evitan los verbos del intento anterior mientras haya suficientes.
            used_verb_labels = used_labels.get("verbs", set())
            previous_verb_ids = previous_words.get("verbs", set())

            def verb_label(row: Any) -> str:
                return _normalize_label(row[0].meaning)

            verb_pools: list[list[Any]] = []
            for is_previous in (False, True):
                for is_studied in (True, False):
                    pool_rows = [
                        row
                        for row in all_verbs
                        if (row[0].id in previous_verb_ids) == is_previous
                        and (row[0].id in studied_ids) == is_studied
                        and verb_label(row) not in used_verb_labels
                    ]
                    random.shuffle(pool_rows)
                    verb_pools.append(pool_rows)
            chosen: list[Any] = []
            taken_verb_labels: set[str] = set(used_verb_labels)
            for pool in verb_pools:
                for row in pool:
                    if len(chosen) == slot.count:
                        break
                    label = verb_label(row)
                    if label in taken_verb_labels:
                        continue
                    taken_verb_labels.add(label)
                    chosen.append(row)
                if len(chosen) == slot.count:
                    break
            used_labels.setdefault("verbs", set()).update(taken_verb_labels - used_verb_labels)
            picked_ids.setdefault("verbs", []).extend(row[0].id for row in chosen)
            for word, subtitle in chosen:
                block_questions[slot.block].append(
                    await _conjugation_question(session, word, subtitle or "")
                )
            continue

        if slot.module == "grammar":
            block_questions[slot.block].extend(build_grammar_exam_questions())
            continue

        module = learning.get_module(slot.module)
        if slot.block == 1:
            # Un bloque MCQ por módulo: se piden todas juntas para no repetir palabra
            mcq_by_module = {
                "vocabulary": 9,
                "synonyms": 3,
                "countries": 3,
                "sayings": 1,
            }
            words = await _pick_words(
                session,
                module,
                user_id,
                mcq_by_module[slot.module],
                used_ids.get(slot.module),
                used_labels.get(slot.module),
                previous_words.get(slot.module),
            )
            used_ids.setdefault(slot.module, set()).update(word.id for word in words)
            picked_ids.setdefault(slot.module, []).extend(word.id for word in words)
            used_labels.setdefault(slot.module, set()).update(
                _normalize_label(str(getattr(word, module.word_field))) for word in words
            )
            for word in words:
                prompt = getattr(word, module.word_field)
                correct = getattr(word, module.meaning_field)
                distractors = await _distractors(session, module, correct)
                block_questions[slot.block].append(
                    _multiple_choice(slot.module, prompt, correct, distractors, slot.prompt_label)
                )
            continue

        words = await _pick_words(
            session,
            module,
            user_id,
            slot.count,
            used_ids.get(slot.module),
            used_labels.get(slot.module),
            previous_words.get(slot.module),
        )
        used_ids.setdefault(slot.module, set()).update(word.id for word in words)
        picked_ids.setdefault(slot.module, []).extend(word.id for word in words)
        used_labels.setdefault(slot.module, set()).update(
            _normalize_label(str(getattr(word, module.word_field))) for word in words
        )
        for word in words:
            if slot.kind == "writing":
                prompt = getattr(word, module.word_field)
                answer_source = getattr(word, module.meaning_field)
                prompt_label = slot.prompt_label
            else:  # saying_meaning
                prompt = getattr(word, module.word_field)
                answer_source = getattr(word, module.meaning_field)
                prompt_label = slot.prompt_label
            answers = _split_answers(answer_source)
            block_questions[slot.block].append(
                {
                    "module": slot.module,
                    "kind": slot.kind,
                    "prompt": prompt,
                    "prompt_label": prompt_label,
                    "answers": answers,
                    "correct_display": answer_source,
                }
            )

    questions: list[dict[str, Any]] = []
    number = 1
    for block in (1, 2, 3):
        items = block_questions[block]
        random.shuffle(items)
        for item in items:
            questions.append({"number": number, "block": block, **item})
            number += 1

    # Registra las palabras de este intento para rotar en el siguiente examen
    session.add(
        ExamAttempt(
            user_id=user_id,
            used_words={module_name: sorted(ids) for module_name, ids in picked_ids.items()},
        )
    )
    await session.commit()

    return {
        "total": len(questions),
        "pass_score": PASS_SCORE,
        "sections": SECTIONS,
        "questions": questions,
    }
