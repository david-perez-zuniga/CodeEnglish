import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.sch_auth import LoginRequest, RegisterRequest, TokenResponse, UserResponse
from app.services import auth

logger = logging.getLogger(__name__)

router = APIRouter()


# Registro de usuario
@router.post("/api/v1/auth/register", response_model=UserResponse, status_code=201)
async def register(payload: RegisterRequest, conex: AsyncSession = Depends(get_db)):
    try:
        return await auth.register_user(
            conex,
            name=payload.name,
            lastname=payload.lastname,
            birth_date=payload.birth_date,
            email=payload.email,
            username=payload.username,
            password=payload.password,
        )
    except auth.UsernameAlreadyExistsError:
        raise HTTPException(status_code=409, detail="Username already in use") from None
    except auth.EmailAlreadyRegisteredError:
        raise HTTPException(status_code=409, detail="Email already registered") from None
    except Exception:
        await conex.rollback()
        logger.exception("Error al registrar usuario")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None


# Inicio de sesión
@router.post("/api/v1/auth/login", response_model=TokenResponse)
async def login(payload: LoginRequest, conex: AsyncSession = Depends(get_db)):
    try:
        user = await auth.authenticate(conex, payload.username, payload.password)
    except Exception:
        logger.exception("Error al iniciar sesión")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None

    if user is None:
        raise HTTPException(status_code=401, detail="Invalid username or password") from None

    token, expires_in = auth.create_access_token(user.id)
    return TokenResponse(
        access_token=token,
        expires_in=expires_in,
        user=UserResponse.model_validate(user),
    )
