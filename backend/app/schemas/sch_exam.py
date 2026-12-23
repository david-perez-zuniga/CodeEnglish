from typing import Literal

from pydantic import BaseModel, Field


class ExamField(BaseModel):
    key: str
    label: str
    answers: list[str]


class ExamQuestion(BaseModel):
    number: int
    block: int
    module: str
    kind: Literal["multiple_choice", "writing", "conjugation", "saying_meaning"]
    prompt: str
    prompt_label: str
    options: list[str] = Field(default_factory=list)
    answers: list[str] = Field(default_factory=list)
    fields: list[ExamField] = Field(default_factory=list)
    correct_display: str


class ExamResponse(BaseModel):
    total: int
    pass_score: int
    sections: list[dict[str, str | int]]
    questions: list[ExamQuestion]
