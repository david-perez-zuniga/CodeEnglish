import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.md_Pages import Page as tblPage
from app.schemas.sch_page import PageCreate, PageResponse, PageUpdate

logger = logging.getLogger(__name__)

router = APIRouter()


# API para crear página
@router.post("/create_page", response_model=PageResponse, status_code=201)
async def create_page(page: PageCreate,
                      conex: AsyncSession = Depends(get_db)):
    try:
        page_new = tblPage(**page.model_dump())

        conex.add(page_new)
        await conex.commit()
        await conex.refresh(page_new)
        return page_new

    except Exception:
        await conex.rollback()
        logger.exception("Error al registrar")
        raise HTTPException(status_code=400, detail="Error al registrar") from None


# API para obtener páginas
@router.get("/pages/{module_type}", response_model=list[PageResponse])
async def get_pages(module_type: str, conex: AsyncSession = Depends(get_db)):
    try:
        stmt = select(tblPage).where(tblPage.module_type == module_type)
        result = await conex.execute(stmt)
        pages = result.scalars().all()

    except Exception:
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas con la petición") from None

    if not pages:
        raise HTTPException(status_code=404, detail="Páginas no encontradas") from None

    return pages


# API para actualizar página
@router.patch("/update_page/{id}", response_model=PageResponse)
async def update_page(id: int, page: PageUpdate,
                      conex: AsyncSession = Depends(get_db)):
    try:
        stmt = select(tblPage).where(tblPage.id == id)
        result = await conex.execute(stmt)
        upt_page = result.scalars().first()

    except Exception:
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None

    if not upt_page:
        raise HTTPException(status_code=404, detail="Página no encontrada") from None

    try:
        upt_data = page.model_dump(exclude_unset=True)

        for key, value in upt_data.items():
            setattr(upt_page, key, value)

        await conex.commit()
        await conex.refresh(upt_page)

        return upt_page

    except Exception:
        await conex.rollback()
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None
