import logging
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.sch_learning import AnswerPayload, LearningWord, ModuleProgress
from app.services import learning

logger = logging.getLogger(__name__)

router = APIRouter()


def _resolve_module(name: str) -> learning.LearningModule:
    try:
        return learning.get_module(name)
    except learning.ModuleNotRegisteredError:
        raise HTTPException(status_code=404, detail="Módulo no encontrado") from None


# Progreso global del módulo
@router.get("/api/v1/{module}/progress", response_model=ModuleProgress)
async def get_module_progress(module: str, conex: AsyncSession = Depends(get_db)):
    learning_module = _resolve_module(module)
    try:
        return await learning.get_progress(conex, learning_module)
    except Exception:
        logger.exception("Error al calcular el progreso de %s", module)
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None


# Cola dinámica de la próxima sesión
@router.get("/api/v1/{module}/session", response_model=list[LearningWord])
async def get_module_session(
    module: str,
    limit: int = Query(default=15, ge=1, le=50),
    verb_type: Literal["regular", "irregular"] | None = Query(default=None),
    conex: AsyncSession = Depends(get_db),
):
    learning_module = _resolve_module(module)
    if verb_type is not None and module != "verbs":
        raise HTTPException(status_code=400, detail="El filtro verb_type solo aplica al módulo verbs")
    try:
        batch = await learning.build_session(conex, learning_module, limit=limit, verb_type=verb_type)
        return [learning.serialize_word(learning_module, word) for word in batch]
    except Exception:
        logger.exception("Error al armar la sesión de %s", module)
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None


# Registrar la respuesta de una palabra
@router.patch("/api/v1/{module}/words/{word_id}/answer", response_model=LearningWord)
async def register_word_answer(
    module: str,
    word_id: int,
    payload: AnswerPayload,
    conex: AsyncSession = Depends(get_db),
):
    learning_module = _resolve_module(module)
    try:
        word = await learning.register_answer(
            conex,
            learning_module,
            word_id,
            payload.mode,
            payload.is_correct,
        )
    except Exception:
        await conex.rollback()
        logger.exception("Error al registrar la respuesta de %s/%s", module, word_id)
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None

    if word is None:
        raise HTTPException(status_code=404, detail="Palabra no encontrada") from None

    return learning.serialize_word(learning_module, word)
