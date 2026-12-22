import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.md_Pages import Page as tbl_Page
from app.models.md_Verbs import Verb as tbl_Verb
from app.schemas.sch_verb import VerbCreate, VerbResponse, VerbUpdate

logger = logging.getLogger(__name__)

router = APIRouter()


# API para crear un verbo
@router.post("/create_verb", response_model=VerbResponse, status_code=201)
async def create_verb(verb: VerbCreate,
                      conex: AsyncSession = Depends(get_db)):
    try:
        data = verb.model_dump()
        page_number = data.pop("page_number", None)
        if page_number is None:
            page = (
                await conex.execute(select(tbl_Page).where(tbl_Page.id == verb.pages_id))
            ).scalars().first()
            page_number = page.page_number if page else 0
        verb_new = tbl_Verb(**data, page_number=page_number)

        conex.add(verb_new)
        await conex.commit()
        await conex.refresh(verb_new)

        return verb_new

    except IntegrityError:
        await conex.rollback()
        raise HTTPException(status_code=400, detail="Conflicto de datos.") from None

    except Exception:
        await conex.rollback()
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=400, detail="Error al registrar") from None


# API para obtener verbos
@router.get("/verbs/{page_id}", response_model=list[VerbResponse])
async def get_verb(page_id: int, conex: AsyncSession = Depends(get_db)):
    try:
        stmt = select(tbl_Verb).where(tbl_Verb.pages_id == page_id)
        result = await conex.execute(stmt)
        verbs = result.scalars().all()

    except Exception:
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Error en la petición") from None

    if not verbs:
        raise HTTPException(status_code=404, detail="Verbos no encontrados") from None

    return verbs


# API para actualizar verbo
@router.patch("/update_verb/{id}", response_model=VerbResponse)
async def update_verb(id: int, verb: VerbUpdate,
                      conex: AsyncSession = Depends(get_db)):
    try:
        stmt = select(tbl_Verb).where(tbl_Verb.id == id)
        result = await conex.execute(stmt)
        upt_verb = result.scalars().first()

    except Exception:
        logger.exception("Error de lectura")
        raise HTTPException(status_code=500, detail="Problemas con la petición") from None

    if not upt_verb:
        raise HTTPException(status_code=404, detail="Verbo no encontrado") from None

    try:
        upt_data = verb.model_dump(exclude_unset=True)

        for key, value in upt_data.items():
            setattr(upt_verb, key, value)

        await conex.commit()
        await conex.refresh(upt_verb)

        return upt_verb

    except Exception:
        await conex.rollback()
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None


# API para eliminar verbo
@router.delete("/delete_verb/{id}", status_code=204)
async def delete_verb(id: int, conex: AsyncSession = Depends(get_db)):

    try:
        stmt = select(tbl_Verb).where(tbl_Verb.id == id)
        result = await conex.execute(stmt)
        del_verb = result.scalars().first()

    except Exception:
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None

    if not del_verb:
        raise HTTPException(status_code=404, detail="Verbo no encontrado") from None

    try:
        await conex.delete(del_verb)
        await conex.commit()

        return None

    except Exception:
        await conex.rollback()
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None
