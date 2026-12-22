from pydantic import BaseModel, Field


# Creando esquema para reponse
class SynonymResponse(BaseModel):
    id: int
    pages_id: int
    word: str
    synonym: str

    model_config = {
       "from_attributes": True
    }


# Creando esquema para crear synonym
class SynonymCreate(BaseModel):
    pages_id: int
    page_number: int | None = None
    word: str = Field(max_length=30)
    synonym: str = Field(max_length=30)


# Esquema para actualizar
class SynonymUpdate(BaseModel):
    pages_id: int | None = Field(default=None)
    word: str | None = Field(default=None, max_length=30)
    synonym: str | None = Field(default=None, max_length=30)
