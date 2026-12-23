from pydantic import BaseModel, Field, field_validator, model_validator

from app.schemas.sch_auth import UserResponse


class UsernameUpdateRequest(BaseModel):
    username: str = Field(min_length=8, max_length=50)

    @field_validator("username", mode="before")
    @classmethod
    def normalize_username(cls, value: object) -> object:
        if isinstance(value, str):
            return value.strip().lower()
        return value


class PasswordChangeRequest(BaseModel):
    current_password: str = Field(min_length=1, max_length=128)
    new_password: str = Field(min_length=8, max_length=128)
    confirm_password: str = Field(min_length=8, max_length=128)

    @model_validator(mode="after")
    def passwords_match(self) -> "PasswordChangeRequest":
        if self.new_password != self.confirm_password:
            raise ValueError("Las contraseñas no coinciden")
        return self


class ModuleProgressEntry(BaseModel):
    module: str
    total_words: int
    new_count: int
    learning_count: int
    mastered_count: int
    mastered_percentage: float
    learning_percentage: float


class ProfileResponse(BaseModel):
    user: UserResponse
    modules: list[ModuleProgressEntry]
