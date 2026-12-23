import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.md_Users import User
from app.schemas.sch_auth import UserResponse
from app.schemas.sch_profile import (
    ModuleProgressEntry,
    PasswordChangeRequest,
    ProfileResponse,
    UsernameUpdateRequest,
)
from app.services import auth, learning

logger = logging.getLogger(__name__)

router = APIRouter()


# Perfil del usuario autenticado con el progreso de cada módulo
@router.get("/api/v1/profile", response_model=ProfileResponse)
async def get_profile(
    user: User = Depends(get_current_user),
    conex: AsyncSession = Depends(get_db),
):
    try:
        modules = []
        for module in learning.MODULES.values():
            progress = await learning.get_progress(conex, module, user.id)
            modules.append(ModuleProgressEntry(module=module.name, **progress))
    except Exception:
        logger.exception("Error al calcular el perfil de %s", user.id)
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None

    return ProfileResponse(user=UserResponse.model_validate(user), modules=modules)


# Cambiar el nombre de usuario
@router.patch("/api/v1/profile/username", response_model=UserResponse)
async def update_username(
    payload: UsernameUpdateRequest,
    user: User = Depends(get_current_user),
    conex: AsyncSession = Depends(get_db),
):
    try:
        updated = await auth.update_username(conex, user, payload.username)
    except auth.UsernameAlreadyExistsError:
        raise HTTPException(status_code=409, detail="Username already in use") from None
    except Exception:
        await conex.rollback()
        logger.exception("Error al cambiar el username de %s", user.id)
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None
    return updated


# Cambiar la contraseña
@router.post("/api/v1/profile/password")
async def change_password(
    payload: PasswordChangeRequest,
    user: User = Depends(get_current_user),
    conex: AsyncSession = Depends(get_db),
):
    if not auth.verify_password(payload.current_password, user.password_hash):
        raise HTTPException(status_code=401, detail="Current password is incorrect")

    try:
        await auth.update_password(conex, user, payload.new_password)
    except Exception:
        await conex.rollback()
        logger.exception("Error al cambiar la contraseña de %s", user.id)
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None

    return {"detail": "Password updated"}
