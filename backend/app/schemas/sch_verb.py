from pydantic import BaseModel, Field


# Esquema para Response
class VerbResponse(BaseModel):
    id: int
    pages_id: int
    base_form: str
    meaning: str
    present: str
    simple_past: str
    present_part: str
    past_part: str

    model_config = {
       "from_attributes": True
    }


# Esquema para crear verbo
class VerbCreate(BaseModel):
    pages_id: int
    page_number: int | None = None
    base_form: str = Field(max_length=25)
    meaning: str = Field(max_length=25)
    present: str = Field(max_length=25)
    simple_past: str = Field(max_length=25)
    present_part: str = Field(max_length=25)
    past_part: str = Field(max_length=25)


# Esquema para actualizar
class VerbUpdate(BaseModel):
    pages_id: int | None = Field(default=None)
    base_form: str | None = Field(default=None, max_length=25)
    meaning: str | None = Field(default=None, max_length=25)
    present: str | None = Field(default=None, max_length=25)
    simple_past: str | None = Field(default=None, max_length=25)
    present_part: str | None = Field(default=None, max_length=25)
    past_part: str | None = Field(default=None, max_length=25)
