import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.md_Pages import Page as tbl_Page
from app.models.md_Synonyms import Synonym as tbl_Synonym
from app.schemas.sch_synonym import SynonymCreate, SynonymResponse, SynonymUpdate

logger = logging.getLogger(__name__)

router = APIRouter()


# API para crear una palabra de un synonym
@router.post("/create_synonym", response_model=SynonymResponse, status_code=201)
async def create_synonym(synonym: SynonymCreate,
                         conex: AsyncSession = Depends(get_db)):
    try:
        data = synonym.model_dump()
        page_number = data.pop("page_number", None)
        if page_number is None:
            page = (
                await conex.execute(select(tbl_Page).where(tbl_Page.id == synonym.pages_id))
            ).scalars().first()
            page_number = page.page_number if page else 0
        synonym_new = tbl_Synonym(**data, page_number=page_number)

        conex.add(synonym_new)
        await conex.commit()
        await conex.refresh(synonym_new)

        return synonym_new

    except IntegrityError:
        await conex.rollback()
        raise HTTPException(status_code=400, detail="Conflicto de datos.") from None

    except Exception:
        await conex.rollback()
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=400, detail="Error al registrar") from None


# API para obtener synonym
@router.get("/synonyms/{pages_id}", response_model=list[SynonymResponse])
async def get_synonym(pages_id: int, conex: AsyncSession = Depends(get_db)):
    try:
        stmt = select(tbl_Synonym).where(tbl_Synonym.pages_id == pages_id)
        result = await conex.execute(stmt)
        synonyms = result.scalars().all()

    except Exception:
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas con la peticion") from None

    if not synonyms:
        raise HTTPException(status_code=404, detail="Synonym no encontrados") from None

    return synonyms


# API para actualizar synonym
@router.patch("/update_synonym/{id}", response_model=SynonymResponse)
async def update_synonym(id: int, synonym: SynonymUpdate,
                         conex: AsyncSession = Depends(get_db)):
    try:
        stmt = select(tbl_Synonym).where(tbl_Synonym.id == id)
        result = await conex.execute(stmt)
        upt_synonym = result.scalars().first()

    except Exception:
        logger.exception("Error de lectura")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None

    if not upt_synonym:
        raise HTTPException(status_code=404, detail="Synonym no encontrado") from None

    try:
        upt_data = synonym.model_dump(exclude_unset=True)

        for key, value in upt_data.items():
            setattr(upt_synonym, key, value)

        await conex.commit()
        await conex.refresh(upt_synonym)

        return upt_synonym

    except Exception:
        await conex.rollback()
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None


# API para eliminar synonym
@router.delete("/delete_synonym/{id}", status_code=204)
async def delete_synonym(id: int, conex: AsyncSession = Depends(get_db)):

    try:
        stmt = select(tbl_Synonym).where(tbl_Synonym.id == id)
        result = await conex.execute(stmt)
        del_synonym = result.scalars().first()

    except Exception:
        logger.exception("Error de lectura")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None

    if not del_synonym:
        raise HTTPException(status_code=404, detail="Synonym no encontrado") from None

    try:
        await conex.delete(del_synonym)
        await conex.commit()

        return None

    except Exception:
        await conex.rollback()
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None
