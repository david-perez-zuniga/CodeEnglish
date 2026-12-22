from datetime import datetime

from pydantic import BaseModel, Field


# Esquema de respuesta
class VocabularyResponse(BaseModel):
    id: int
    pages_id: int
    page_number: int
    word: str
    meaning: str
    mastery_level: int
    attempts: int
    last_reviewed_at: datetime | None

    model_config = {
        "from_attributes": True
    }


# Esquema para crear
class VocabularyCreate(BaseModel):
    pages_id: int
    page_number: int | None = None
    word: str = Field(max_length=100)
    meaning: str = Field(max_length=255)


# Esquema para actualizar
class VocabularyUpdate(BaseModel):
    pages_id: int | None = Field(default=None)
    word: str | None = Field(default=None, max_length=100)
    meaning: str | None = Field(default=None, max_length=255)
