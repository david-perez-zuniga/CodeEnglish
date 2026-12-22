from pydantic import BaseModel, Field


# Esquema para reponse
class SayingResponse(BaseModel):
    id: int
    pages_id: int
    saying: str
    meaning: str
    example: str

    model_config = {
        "from_attributes": True
    }


# Esquema para crear
class SayingCreate(BaseModel):
    pages_id: int
    page_number: int | None = None
    saying: str = Field(max_length=100)
    meaning: str = Field(max_length=255)
    example: str = Field(max_length=255)


# Esquema para actualizar
class SayingUpdate(BaseModel):
    pages_id: int | None = Field(default=None)
    saying: str | None = Field(default=None, max_length=100)
    meaning: str | None = Field(default=None, max_length=255)
    example: str | None = Field(default=None, max_length=255)
