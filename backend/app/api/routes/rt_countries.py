import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.md_Countries import Country as tbl_Country
from app.models.md_Pages import Page as tbl_Page
from app.schemas.sch_country import CountryCreate, CountryResponse, CountryUpdate

logger = logging.getLogger(__name__)

router = APIRouter()


# API para crear una palabra de un country
@router.post("/create_country", response_model=CountryResponse, status_code=201)
async def create_country(country: CountryCreate,
                         conex: AsyncSession = Depends(get_db)):
    try:
        data = country.model_dump()
        page_number = data.pop("page_number", None)
        if page_number is None:
            page = (
                await conex.execute(select(tbl_Page).where(tbl_Page.id == country.pages_id))
            ).scalars().first()
            page_number = page.page_number if page else 0
        country_new = tbl_Country(**data, page_number=page_number)

        conex.add(country_new)
        await conex.commit()
        await conex.refresh(country_new)

        return country_new

    except IntegrityError:
        await conex.rollback()
        raise HTTPException(status_code=400, detail="Conflicto de datos.") from None

    except Exception:
        await conex.rollback()
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=400, detail="Error al registrar") from None


# API para obtener country
@router.get("/country/{pages_id}", response_model=list[CountryResponse])
async def get_countries(pages_id: int, conex: AsyncSession = Depends(get_db)):
    try:
        stmt = select(tbl_Country).where(tbl_Country.pages_id == pages_id)
        result = await conex.execute(stmt)
        country = result.scalars().all()

    except Exception:
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas con la petición") from None

    if not country:
        raise HTTPException(status_code=404, detail="Country no encontrado") from None

    return country


# API para actualizar country
@router.patch("/update_country/{id}", response_model=CountryResponse)
async def update_country(id: int, country: CountryUpdate,
                         conex: AsyncSession = Depends(get_db)):
    try:
        stmt = select(tbl_Country).where(tbl_Country.id == id)
        result = await conex.execute(stmt)
        upt_country = result.scalars().first()

    except Exception:
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None

    if not upt_country:
        raise HTTPException(status_code=404, detail="Country no encontrado") from None

    try:
        upt_data = country.model_dump(exclude_unset=True)

        for key, value in upt_data.items():
            setattr(upt_country, key, value)

        await conex.commit()
        await conex.refresh(upt_country)

        return upt_country

    except Exception:
        await conex.rollback()
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None


# API para eliminar country
@router.delete("/delete_country/{id}", status_code=204)
async def delete_country(id: int, conex: AsyncSession = Depends(get_db)):

    try:
        stmt = select(tbl_Country).where(tbl_Country.id == id)
        result = await conex.execute(stmt)
        del_country = result.scalars().first()

    except Exception:
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None

    if not del_country:
        raise HTTPException(status_code=404, detail="Country no encontrado") from None

    try:
        await conex.delete(del_country)
        await conex.commit()

        return None

    except Exception:
        await conex.rollback()
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None
