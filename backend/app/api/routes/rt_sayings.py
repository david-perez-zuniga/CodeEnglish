import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.md_Pages import Page as tbl_Page
from app.models.md_Sayings import Saying as tbl_Saying
from app.schemas.sch_saying import SayingCreate, SayingResponse, SayingUpdate

logger = logging.getLogger(__name__)

router = APIRouter()


# API para crear un Saying
@router.post("/create_saying", response_model=SayingResponse, status_code=201)
async def create_saying(saying: SayingCreate,
                        conex: AsyncSession = Depends(get_db)):
    try:
        data = saying.model_dump()
        page_number = data.pop("page_number", None)
        if page_number is None:
            page = (
                await conex.execute(select(tbl_Page).where(tbl_Page.id == saying.pages_id))
            ).scalars().first()
            page_number = page.page_number if page else 0
        saying_new = tbl_Saying(**data, page_number=page_number)

        conex.add(saying_new)
        await conex.commit()
        await conex.refresh(saying_new)

        return saying_new

    except IntegrityError:
        await conex.rollback()
        raise HTTPException(status_code=400, detail="Conflicto de datos.") from None

    except Exception:
        await conex.rollback()
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=400, detail="Error al registrar") from None


# API para obtener saying
@router.get("/saying/{pages_id}", response_model=list[SayingResponse])
async def get_saying(pages_id: int, conex: AsyncSession = Depends(get_db)):
    try:
        stmt = select(tbl_Saying).where(tbl_Saying.pages_id == pages_id)
        result = await conex.execute(stmt)
        saying = result.scalars().all()

    except Exception:
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas con la petición") from None

    if not saying:
        raise HTTPException(status_code=404, detail="Saying no encontrados") from None

    return saying


# API para actualizar saying
@router.patch("/update_saying/{id}", response_model=SayingResponse)
async def update_saying(id: int, saying: SayingUpdate,
                        conex: AsyncSession = Depends(get_db)):
    try:
        stmt = select(tbl_Saying).where(tbl_Saying.id == id)
        result = await conex.execute(stmt)
        upt_saying = result.scalars().first()

    except Exception:
        logger.exception("Error de lectura")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None

    if not upt_saying:
        raise HTTPException(status_code=404, detail="Saying no encontrado") from None

    try:
        upt_data = saying.model_dump(exclude_unset=True)

        for key, value in upt_data.items():
            setattr(upt_saying, key, value)

        await conex.commit()
        await conex.refresh(upt_saying)

        return upt_saying

    except Exception:
        await conex.rollback()
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None


# API para eliminar saying
@router.delete("/delete_saying/{id}", status_code=204)
async def delete_saying(id: int, conex: AsyncSession = Depends(get_db)):

    try:
        stmt = select(tbl_Saying).where(tbl_Saying.id == id)
        result = await conex.execute(stmt)
        del_saying = result.scalars().first()

    except Exception:
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None

    if not del_saying:
        raise HTTPException(status_code=404, detail="Saying no encontrado") from None

    try:
        await conex.delete(del_saying)
        await conex.commit()

        return None

    except Exception:
        await conex.rollback()
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None
