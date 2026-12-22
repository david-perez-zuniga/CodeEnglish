from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .base import Base

# Comprobamos que no hayan relaciones redundantes
if TYPE_CHECKING:
    from .md_Pages import Page


# Creamos tabla countries para base de datos
class Country(Base):
    __tablename__ = "countries"
    id: Mapped[int] = mapped_column(primary_key=True)
    pages_id: Mapped[int] = mapped_column(ForeignKey("pages.id"))
    page_number: Mapped[int] = mapped_column(nullable=False, index=True)
    mastery_level: Mapped[int] = mapped_column(default=0, server_default="0", nullable=False)
    last_reviewed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    attempts: Mapped[int] = mapped_column(default=0, server_default="0", nullable=False)
    country: Mapped[str] = mapped_column(String(60), index=True, nullable=False)
    adjective: Mapped[str] = mapped_column(String(60), nullable=False)
    person: Mapped[str] = mapped_column(String(60), nullable=False)
    page: Mapped["Page"] = relationship(back_populates="countries")
