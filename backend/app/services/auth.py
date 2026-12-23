import base64
import hashlib
import hmac
import json
import os
import secrets
from datetime import UTC, datetime, timedelta
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.models.md_Users import User

HASH_ALGORITHM = "pbkdf2_sha256"
HASH_ITERATIONS = 260_000

# Duraciones fijas de la sesión: access 15 minutos, refresh 7 días (en segundos).
ACCESS_TOKEN_TTL_SECONDS = 15 * 60
REFRESH_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60
TOKEN_TYPE_ACCESS = "access"
TOKEN_TYPE_REFRESH = "refresh"



class UsernameAlreadyExistsError(Exception):
    pass


class EmailAlreadyRegisteredError(Exception):
    pass


def normalize_username(username: str) -> str:
    return username.strip().lower()


def hash_password(password: str, salt: bytes | None = None) -> str:
    salt = salt or os.urandom(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, HASH_ITERATIONS)
    return "$".join(
        (
            HASH_ALGORITHM,
            str(HASH_ITERATIONS),
            base64.b64encode(salt).decode(),
            base64.b64encode(digest).decode(),
        )
    )


def verify_password(password: str, stored: str) -> bool:
    try:
        algorithm, iterations, salt_b64, digest_b64 = stored.split("$")
        if algorithm != HASH_ALGORITHM:
            return False
        salt = base64.b64decode(salt_b64)
        expected = base64.b64decode(digest_b64)
    except (ValueError, TypeError):
        return False
    candidate = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, int(iterations))
    return hmac.compare_digest(candidate, expected)


def _b64url(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def _b64url_decode(value: str) -> bytes:
    padding = "=" * (-len(value) % 4)
    return base64.urlsafe_b64decode(value + padding)


def _create_token(user_id: int, token_type: str, ttl_seconds: int) -> tuple[str, int]:
    """Token HS256 (header.payload.signature) firmado con settings.secret_key."""
    header = {"alg": "HS256", "typ": "JWT"}
    now = datetime.now(UTC)
    payload = {
        "sub": str(user_id),
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(seconds=ttl_seconds)).timestamp()),
        "type": token_type,
        "jti": secrets.token_hex(8),
    }
    body = ".".join(
        (
            _b64url(json.dumps(header, separators=(",", ":")).encode()),
            _b64url(json.dumps(payload, separators=(",", ":")).encode()),
        )
    )
    signature = hmac.new(settings.secret_key.encode(), body.encode(), hashlib.sha256).digest()
    return f"{body}.{_b64url(signature)}", ttl_seconds


def create_access_token(user_id: int) -> tuple[str, int]:
    return _create_token(user_id, TOKEN_TYPE_ACCESS, ACCESS_TOKEN_TTL_SECONDS)


def create_refresh_token(user_id: int) -> tuple[str, int]:
    return _create_token(user_id, TOKEN_TYPE_REFRESH, REFRESH_TOKEN_TTL_SECONDS)


def decode_token(token: str, expected_type: str) -> dict[str, Any] | None:
    """Valida firma, expiración y tipo (access/refresh); devuelve el payload o None."""
    try:
        header_b64, payload_b64, signature_b64 = token.split(".")
        body = f"{header_b64}.{payload_b64}"
        expected = hmac.new(settings.secret_key.encode(), body.encode(), hashlib.sha256).digest()
        if not hmac.compare_digest(_b64url_decode(signature_b64), expected):
            return None
        payload = json.loads(_b64url_decode(payload_b64))
        if int(payload.get("exp", 0)) < int(datetime.now(UTC).timestamp()):
            return None
        if payload.get("type") != expected_type:
            return None
        return payload
    except (ValueError, TypeError, json.JSONDecodeError):
        return None


def decode_access_token(token: str) -> dict[str, Any] | None:
    return decode_token(token, TOKEN_TYPE_ACCESS)


def decode_refresh_token(token: str) -> dict[str, Any] | None:
    return decode_token(token, TOKEN_TYPE_REFRESH)


# Hash falso para gastar el mismo tiempo cuando el usuario no existe (evita
# filtrar qué usuarios están registrados por el tiempo de respuesta).
_DUMMY_HASH = hash_password("dummy-password-for-timing")


async def register_user(
    session: AsyncSession,
    *,
    name: str,
    lastname: str,
    birth_date: Any,
    email: str,
    username: str,
    password: str,
) -> User:
    normalized_username = normalize_username(username)
    normalized_email = email.strip().lower()

    existing_username = (
        await session.execute(select(User).where(User.username == normalized_username))
    ).scalars().first()
    if existing_username is not None:
        raise UsernameAlreadyExistsError(normalized_username)

    existing_email = (
        await session.execute(select(User).where(User.email == normalized_email))
    ).scalars().first()
    if existing_email is not None:
        raise EmailAlreadyRegisteredError(normalized_email)

    user = User(
        name=name.strip(),
        lastname=lastname.strip(),
        birth_date=birth_date,
        email=normalized_email,
        username=normalized_username,
        password_hash=hash_password(password),
    )
    session.add(user)
    await session.commit()
    await session.refresh(user)
    return user


async def authenticate(session: AsyncSession, username: str, password: str) -> User | None:
    user = (
        await session.execute(
            select(User).where(User.username == normalize_username(username))
        )
    ).scalars().first()
    if user is None:
        verify_password(password, _DUMMY_HASH)
        return None
    if not verify_password(password, user.password_hash):
        return None
    return user


async def update_username(session: AsyncSession, user: User, username: str) -> User:
    normalized = normalize_username(username)
    if normalized != user.username:
        existing = (
            await session.execute(select(User).where(User.username == normalized))
        ).scalars().first()
        if existing is not None and existing.id != user.id:
            raise UsernameAlreadyExistsError(normalized)
        user.username = normalized
        await session.commit()
        await session.refresh(user)
    return user


async def update_password(session: AsyncSession, user: User, new_password: str) -> User:
    user.password_hash = hash_password(new_password)
    await session.commit()
    await session.refresh(user)
    return user
