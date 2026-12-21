import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.md_Idioms import Idiom as tbl_Idiom
from app.schemas.sch_idiom import IdiomCreate, IdiomResponse, IdiomUpdate

logger = logging.getLogger(__name__)

router = APIRouter()


# API para crear una palabra de un Idiom
@router.post("/create_idiom", response_model=IdiomResponse)
async def create_idiom(idiom: IdiomCreate,
                       conex: AsyncSession = Depends(get_db)):
    try:
        idiom_new = tbl_Idiom(**idiom.model_dump())

        conex.add(idiom_new)
        await conex.commit()
        await conex.refresh(idiom_new)

        return idiom_new

    except IntegrityError:
        await conex.rollback()
        raise HTTPException(status_code=400, detail="Conflicto de datos.")

    except Exception:
        await conex.rollback()
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=400, detail="Error al registrar")


# API para obtener idiom
@router.get("/idiom/{pages_id}", response_model=list[IdiomResponse])
async def get_idiom(pages_id: int, conex: AsyncSession = Depends(get_db)):
    try:
        stmt = select(tbl_Idiom).where(tbl_Idiom.pages_id == pages_id)
        result = await conex.execute(stmt)
        idiom = result.scalars().all()

    except Exception:
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas con la petición")

    if not idiom:
        raise HTTPException(status_code=404, detail="Idiom no encontrado")

    return idiom


# API para actualizar idiom
@router.patch("/update_idiom/{id}")
async def update_idiom(id: int, idiom: IdiomUpdate,
                       conex: AsyncSession = Depends(get_db)):
    try:
        stmt = select(tbl_Idiom).where(tbl_Idiom.id == id)
        result = await conex.execute(stmt)
        upt_idiom = result.scalars().first()

    except Exception:
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas en la petición")

    if not upt_idiom:
        raise HTTPException(status_code=404, detail="Idiom no encontrado")

    try:
        upt_data = idiom.model_dump(exclude_unset=True)

        for key, value in upt_data.items():
            setattr(upt_idiom, key, value)

        await conex.commit()
        await conex.refresh(upt_idiom)
        return upt_idiom

    except Exception:
        await conex.rollback()
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas en la petición")


# API para eliminar idiom
@router.delete("/delete_idiom/{id}")
async def delete_idiom(id: int, conex: AsyncSession = Depends(get_db)):

    try:
        stmt = select(tbl_Idiom).where(tbl_Idiom.id == id)
        result = await conex.execute(stmt)
        del_idiom = result.scalars().first()

    except Exception:
        await conex.rollback()
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas en la petición")

    if not del_idiom:
        raise HTTPException(status_code=404, detail="Idiom no encontrado")

    try:
        await conex.delete(del_idiom)
        await conex.commit()

        return {"mensaje": "Idiom eliminado correctamente"}

    except Exception:
        await conex.rollback()
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas en la petición")
