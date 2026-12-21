from pydantic import BaseModel, Field


# Esquema para response
class CountryResponse(BaseModel):
    id: int
    pages_id: int
    country: str
    adjective: str
    person: str

    model_config = {
        "from_attributes": True
    }


# Esquema para crear
class CountryCreate(BaseModel):
    pages_id: int
    country: str = Field(max_length=30)
    adjective: str = Field(max_length=30)
    person: str = Field(max_length=30)


# Esquema para actualizar
class CountryUpdate(BaseModel):
    pages_id: int | None = Field(default=None)
    country: str | None = Field(default=None, max_length=30)
    adjective: str | None = Field(default=None, max_length=30)
    person: str | None = Field(default=None, max_length=30)
