import random
from typing import Any

# Banco de preguntas de gramática del examen final: 1 básica, 1 intermedia y
# 2 avanzadas por intento. Todas son de opción múltiple (bloque de reconocimiento).

BASIC_QUESTIONS: list[dict[str, Any]] = [
    {
        "prompt": "Choose the correct sentence (Present Simple).",
        "correct": "She plays tennis every weekend.",
        "distractors": [
            "She play tennis every weekend.",
            "She playing tennis every weekend.",
            "She does plays tennis every weekend.",
        ],
    },
    {
        "prompt": "Choose the correct sentence (Present Continuous).",
        "correct": "They are working in Canada right now.",
        "distractors": [
            "They is working in Canada right now.",
            "They working in Canada right now.",
            "They are work in Canada right now.",
        ],
    },
    {
        "prompt": "Choose the correct sentence (Past Simple).",
        "correct": "She went to the cinema and ate popcorn.",
        "distractors": [
            "She go to the cinema and eat popcorn.",
            "She didn't went to the cinema.",
            "She was go to the cinema and ate popcorn.",
        ],
    },
    {
        "prompt": "Choose the correct sentence (Present Perfect).",
        "correct": "I have lived here for five years.",
        "distractors": [
            "I have live here for five years.",
            "I has lived here for five years.",
            "I lived here since five years.",
        ],
    },
    {
        "prompt": "Complete the sentence: 'Look at those dark clouds! It ___ rain.'",
        "correct": "is going to",
        "distractors": ["is go to", "going to", "will be"],
    },
]

INTERMEDIATE_QUESTIONS: list[dict[str, Any]] = [
    {
        "prompt": "Choose the correct sentence (Modal Verbs).",
        "correct": "She can speak three languages.",
        "distractors": [
            "She cans speak three languages.",
            "She can speaks three languages.",
            "She can to speak three languages.",
        ],
    },
    {
        "prompt": "Complete the question: 'How ___ sugar do you want?'",
        "correct": "much",
        "distractors": ["many", "a lot", "few"],
    },
    {
        "prompt": "Complete the sentence: 'The meeting is ___ 3:00 PM ___ Tuesday ___ the main office.'",
        "correct": "at / on / in",
        "distractors": ["in / on / at", "on / at / in", "at / in / on"],
    },
    {
        "prompt": "Choose the correct sentence (Countable / Uncountable).",
        "correct": "We don't have much time.",
        "distractors": [
            "We don't have many time.",
            "We doesn't have much time.",
            "We don't have much times.",
        ],
    },
]

ADVANCED_QUESTIONS: list[dict[str, Any]] = [
    {
        "prompt": "Complete the sentence (Second Conditional): 'If I had money, I ___ travel.'",
        "correct": "would",
        "distractors": ["will", "did", "am"],
    },
    {
        "prompt": "Choose the correct sentence (First Conditional).",
        "correct": "If you study, you will pass the exam.",
        "distractors": [
            "If you study, you would pass the exam.",
            "If you will study, you pass the exam.",
            "If you studied, you will pass the exam.",
        ],
    },
    {
        "prompt": "Choose the correct passive sentence.",
        "correct": "The book was written by Gabriel García Márquez.",
        "distractors": [
            "The book wrote by Gabriel García Márquez.",
            "The book was wrote by Gabriel García Márquez.",
            "The book is written by Gabriel García Márquez yesterday.",
        ],
    },
    {
        "prompt": "Complete the sentence: 'They ___ the meeting until next week.'",
        "correct": "put off",
        "distractors": ["put on", "turn off", "look for"],
    },
    {
        "prompt": "Complete the sentence: 'She didn't ___ on her dreams.'",
        "correct": "give up",
        "distractors": ["wake up", "turn off", "look for"],
    },
]


def _make_question(item: dict[str, Any], difficulty_label: str) -> dict[str, Any]:
    options = [item["correct"], *item["distractors"]]
    random.shuffle(options)
    return {
        "module": "grammar",
        "kind": "multiple_choice",
        "prompt": item["prompt"],
        "prompt_label": f"Grammar · {difficulty_label}",
        "options": options,
        "answers": [item["correct"]],
        "correct_display": item["correct"],
    }


def build_grammar_exam_questions() -> list[dict[str, Any]]:
    """1 pregunta básica, 1 intermedia y 2 avanzadas (opción múltiple)."""
    advanced = random.sample(ADVANCED_QUESTIONS, 2)
    return [
        _make_question(random.choice(BASIC_QUESTIONS), "Basic"),
        _make_question(random.choice(INTERMEDIATE_QUESTIONS), "Intermediate"),
        *[_make_question(item, "Advanced") for item in advanced],
    ]
