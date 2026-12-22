from pydantic import BaseModel, Field


# Esquema para response
class IdiomResponse(BaseModel):
    id: int
    pages_id: int
    phrase: str
    meaning: str
    example: str

    model_config = {
        "from_attributes": True
    }


# Esquema para crear
class IdiomCreate(BaseModel):
    pages_id: int
    page_number: int | None = None
    phrase: str = Field(max_length=100)
    meaning: str = Field(max_length=255)
    example: str = Field(max_length=255)


# Esquema para actualizar
class IdiomUpdate(BaseModel):
    pages_id: int | None = Field(default=None)
    phrase: str | None = Field(default=None, max_length=100)
    meaning: str | None = Field(default=None, max_length=255)
    example: str | None = Field(default=None, max_length=255)
