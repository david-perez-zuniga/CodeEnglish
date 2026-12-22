import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.md_Pages import Page as tbl_Page
from app.models.md_Vocabulary import Vocabulary as tbl_Vocabulary
from app.schemas.sch_vocabulary import VocabularyCreate, VocabularyResponse, VocabularyUpdate

logger = logging.getLogger(__name__)

router = APIRouter()


# API para crear una palabra de un vocabulario
@router.post("/create_vocabulary", response_model=VocabularyResponse, status_code=201)
async def create_vocabulary(vocabulary: VocabularyCreate,
                            conex: AsyncSession = Depends(get_db)):
    try:
        data = vocabulary.model_dump()
        page_number = data.pop("page_number", None)
        if page_number is None:
            page = (
                await conex.execute(select(tbl_Page).where(tbl_Page.id == vocabulary.pages_id))
            ).scalars().first()
            page_number = page.page_number if page else 0
        vocabulary_new = tbl_Vocabulary(**data, page_number=page_number)

        conex.add(vocabulary_new)
        await conex.commit()
        await conex.refresh(vocabulary_new)

        return vocabulary_new

    except IntegrityError:
        await conex.rollback()
        raise HTTPException(status_code=400, detail="Conflicto de datos.") from None

    except Exception:
        await conex.rollback()
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=400, detail="Error al registrar") from None


# API para obtener vocabularios
@router.get("/vocabulary/{pages_id}", response_model=list[VocabularyResponse])
async def get_vocabulary(pages_id: int, conex: AsyncSession = Depends(get_db)):
    try:
        stmt = select(tbl_Vocabulary).where(tbl_Vocabulary.pages_id == pages_id)
        result = await conex.execute(stmt)
        vocabularies = result.scalars().all()

    except Exception:
        logger.exception("Error de base de datos")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None

    if not vocabularies:
        raise HTTPException(status_code=404, detail="Vocabulario no encontrado") from None

    return vocabularies


# API para actualizar vocabulario
@router.patch("/update_vocabulary/{id}", response_model=VocabularyResponse)
async def update_vocabulary(id: int, vocabulary: VocabularyUpdate,
                            conex: AsyncSession = Depends(get_db)):
    try:
        stmt = select(tbl_Vocabulary).where(tbl_Vocabulary.id == id)
        result = await conex.execute(stmt)
        upt_vocabulary = result.scalars().first()

    except Exception:
        logger.exception("Error de lectura")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None

    if not upt_vocabulary:
        raise HTTPException(status_code=404, detail="Vocabulario no encontrado") from None

    try:
        upt_data = vocabulary.model_dump(exclude_unset=True)

        for key, value in upt_data.items():
            setattr(upt_vocabulary, key, value)

        await conex.commit()
        await conex.refresh(upt_vocabulary)
        return upt_vocabulary

    except Exception:
        await conex.rollback()
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None


# API para eliminar vocabulario
@router.delete("/delete_vocabulary/{id}", status_code=204)
async def delete_vocabulary(id: int, conex: AsyncSession = Depends(get_db)):

    try:
        stmt = select(tbl_Vocabulary).where(tbl_Vocabulary.id == id)
        result = await conex.execute(stmt)
        del_vocabulary = result.scalars().first()

    except Exception:
        logger.exception("Error al buscar")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None

    if not del_vocabulary:
        raise HTTPException(status_code=404, detail="Vocabulario no encontrado") from None

    try:
        await conex.delete(del_vocabulary)
        await conex.commit()

        return None

    except Exception:
        await conex.rollback()
        logger.exception("Error al procesar la petición")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None
