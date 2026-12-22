from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


# Progreso global de un módulo
class ModuleProgress(BaseModel):
    total_words: int
    new_count: int
    learning_count: int
    mastered_count: int
    mastered_percentage: float
    learning_percentage: float


# Palabra dentro de una sesión de estudio
class LearningWord(BaseModel):
    id: int
    word: str
    meaning: str
    extra: dict[str, str] = Field(default_factory=dict)
    page_number: int
    mastery_level: int
    attempts: int
    last_reviewed_at: datetime | None

    model_config = {
        "from_attributes": True
    }


# Respuesta del usuario a una palabra
class AnswerPayload(BaseModel):
    mode: Literal["flashcard", "writing"]
    is_correct: bool
