import logging
from typing import Any

from fastapi import APIRouter, Cookie, Depends, HTTPException, Response
from fastapi.responses import JSONResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.config import settings
from app.core.database import get_db
from app.models.md_Users import User
from app.schemas.sch_auth import LoginRequest, LoginResponse, RegisterRequest, UserResponse
from app.services import auth

logger = logging.getLogger(__name__)

router = APIRouter()

ACCESS_COOKIE = "access_token"
REFRESH_COOKIE = "refresh_token"
ACCESS_COOKIE_PATH = "/"
REFRESH_COOKIE_PATH = "/api/v1/auth"


def _set_auth_cookies(response: Response, access_token: str, refresh_token: str) -> None:
    response.set_cookie(
        key=ACCESS_COOKIE,
        value=access_token,
        max_age=auth.ACCESS_TOKEN_TTL_SECONDS,
        httponly=True,
        samesite="lax",
        secure=settings.cookie_secure,
        path=ACCESS_COOKIE_PATH,
    )
    response.set_cookie(
        key=REFRESH_COOKIE,
        value=refresh_token,
        max_age=auth.REFRESH_TOKEN_TTL_SECONDS,
        httponly=True,
        samesite="lax",
        secure=settings.cookie_secure,
        path=REFRESH_COOKIE_PATH,
    )


def _clear_auth_cookies(response: Response) -> None:
    response.delete_cookie(
        key=ACCESS_COOKIE,
        path=ACCESS_COOKIE_PATH,
        httponly=True,
        samesite="lax",
        secure=settings.cookie_secure,
    )
    response.delete_cookie(
        key=REFRESH_COOKIE,
        path=REFRESH_COOKIE_PATH,
        httponly=True,
        samesite="lax",
        secure=settings.cookie_secure,
    )


def _invalid_refresh_response() -> JSONResponse:
    response = JSONResponse(status_code=401, content={"detail": "Invalid refresh token"})
    _clear_auth_cookies(response)
    return response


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


# Inicio de sesión: deja la sesión en cookies HttpOnly (access 15 min, refresh 7 días)
@router.post("/api/v1/auth/login", response_model=LoginResponse)
async def login(payload: LoginRequest, response: Response, conex: AsyncSession = Depends(get_db)):
    try:
        user = await auth.authenticate(conex, payload.username, payload.password)
    except Exception:
        logger.exception("Error al iniciar sesión")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None

    if user is None:
        raise HTTPException(status_code=401, detail="Invalid username or password") from None

    access_token, _ = auth.create_access_token(user.id)
    refresh_token, _ = auth.create_refresh_token(user.id)
    _set_auth_cookies(response, access_token, refresh_token)
    return LoginResponse(
        expires_in=auth.ACCESS_TOKEN_TTL_SECONDS,
        user=UserResponse.model_validate(user),
    )


# Renueva la sesión con la cookie refresh_token (rota ambas cookies)
@router.post("/api/v1/auth/refresh", response_model=LoginResponse)
async def refresh(
    response: Response,
    conex: AsyncSession = Depends(get_db),
    refresh_token: str | None = Cookie(default=None),
) -> Any:
    if not refresh_token:
        return _invalid_refresh_response()

    payload = auth.decode_refresh_token(refresh_token)
    user_id: int | None = None
    if payload is not None and "sub" in payload:
        try:
            user_id = int(payload["sub"])
        except (TypeError, ValueError):
            user_id = None

    user = await conex.get(User, user_id) if user_id is not None else None
    if user is None:
        return _invalid_refresh_response()

    access_token, _ = auth.create_access_token(user.id)
    new_refresh_token, _ = auth.create_refresh_token(user.id)
    _set_auth_cookies(response, access_token, new_refresh_token)
    return LoginResponse(
        expires_in=auth.ACCESS_TOKEN_TTL_SECONDS,
        user=UserResponse.model_validate(user),
    )


# Cierre de sesión: borra las cookies de sesión
@router.post("/api/v1/auth/logout", status_code=204)
async def logout() -> Response:
    response = Response(status_code=204)
    _clear_auth_cookies(response)
    return response


# Usuario autenticado actual
@router.get("/api/v1/auth/me", response_model=UserResponse)
async def me(user: User = Depends(get_current_user)):
    return UserResponse.model_validate(user)
