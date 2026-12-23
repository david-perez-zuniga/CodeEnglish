import logging
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.md_Users import User
from app.schemas.sch_learning import AnswerPayload, LearningWord, ModuleProgress
from app.services import learning

logger = logging.getLogger(__name__)

router = APIRouter()


def _resolve_module(name: str) -> learning.LearningModule:
    try:
        return learning.get_module(name)
    except learning.ModuleNotRegisteredError:
        raise HTTPException(status_code=404, detail="Módulo no encontrado") from None


# Progreso global del módulo para el usuario autenticado
@router.get("/api/v1/{module}/progress", response_model=ModuleProgress)
async def get_module_progress(
    module: str,
    verb_type: Literal["regular", "irregular"] | None = Query(default=None),
    user: User = Depends(get_current_user),
    conex: AsyncSession = Depends(get_db),
):
    learning_module = _resolve_module(module)
    if verb_type is not None and module != "verbs":
        raise HTTPException(status_code=400, detail="El filtro verb_type solo aplica al módulo verbs")
    try:
        return await learning.get_progress(conex, learning_module, user.id, verb_type=verb_type)
    except Exception:
        logger.exception("Error al calcular el progreso de %s", module)
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None


# Cola dinámica de la próxima sesión
@router.get("/api/v1/{module}/session", response_model=list[LearningWord])
async def get_module_session(
    module: str,
    limit: int = Query(default=15, ge=1, le=50),
    verb_type: Literal["regular", "irregular"] | None = Query(default=None),
    pool: Literal["studied"] | None = Query(default=None),
    user: User = Depends(get_current_user),
    conex: AsyncSession = Depends(get_db),
):
    learning_module = _resolve_module(module)
    if verb_type is not None and module != "verbs":
        raise HTTPException(status_code=400, detail="El filtro verb_type solo aplica al módulo verbs")
    try:
        batch = await learning.build_session(
            conex,
            learning_module,
            user_id=user.id,
            limit=limit,
            verb_type=verb_type,
            pool=pool,
        )
        return [learning.serialize_word(learning_module, word, progress) for word, progress in batch]
    except Exception:
        logger.exception("Error al armar la sesión de %s", module)
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None


# Registrar la respuesta de una palabra
@router.patch("/api/v1/{module}/words/{word_id}/answer", response_model=LearningWord)
async def register_word_answer(
    module: str,
    word_id: int,
    payload: AnswerPayload,
    user: User = Depends(get_current_user),
    conex: AsyncSession = Depends(get_db),
):
    learning_module = _resolve_module(module)
    try:
        result = await learning.register_answer(
            conex,
            learning_module,
            word_id,
            payload.mode,
            payload.is_correct,
            user_id=user.id,
        )
    except Exception:
        await conex.rollback()
        logger.exception("Error al registrar la respuesta de %s/%s", module, word_id)
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None

    if result is None:
        raise HTTPException(status_code=404, detail="Palabra no encontrada") from None

    word, progress = result
    return learning.serialize_word(learning_module, word, progress)
