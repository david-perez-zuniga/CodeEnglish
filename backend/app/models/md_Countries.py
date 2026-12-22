from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, String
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
    country: Mapped[str] = mapped_column(String(60), index=True, nullable=False)
    adjective: Mapped[str] = mapped_column(String(60), nullable=False)
    person: Mapped[str] = mapped_column(String(60), nullable=False)
    page: Mapped["Page"] = relationship(back_populates="countries")
