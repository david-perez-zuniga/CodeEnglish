import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.md_Users import User
from app.schemas.sch_exam import ExamResponse
from app.services import exam

logger = logging.getLogger(__name__)

router = APIRouter()


# Examen final de 50 preguntas en 3 bloques (requiere sesión)
@router.get("/api/v1/exam", response_model=ExamResponse)
async def get_final_exam(
    user: User = Depends(get_current_user),
    conex: AsyncSession = Depends(get_db),
):
    try:
        return await exam.build_exam(conex, user.id)
    except Exception:
        await conex.rollback()
        logger.exception("Error al armar el examen final de %s", user.id)
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None
