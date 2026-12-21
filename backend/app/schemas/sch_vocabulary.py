from pydantic import BaseModel, Field


# Esquema de respuesta
class VocabularyResponse(BaseModel):
    id: int
    pages_id: int
    word: str
    meaning: str

    model_config = {
        "from_attributes": True
    }


# Esquema para crear
class VocabularyCreate(BaseModel):
    pages_id: int
    word: str = Field(max_length=100)
    meaning: str = Field(max_length=255)


# Esquema para actualizar
class VocabularyUpdate(BaseModel):
    pages_id: int | None = Field(default=None)
    word: str | None = Field(default=None, max_length=100)
    meaning: str | None = Field(default=None, max_length=255)
