from fastapi import Cookie, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.md_Users import User
from app.services import auth as auth_service

bearer_scheme = HTTPBearer(auto_error=False)

NOT_AUTHENTICATED = HTTPException(
    status_code=401,
    detail="Not authenticated",
    headers={"WWW-Authenticate": "Bearer"},
)


async def get_current_user(
    access_token: str | None = Cookie(default=None),
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    conex: AsyncSession = Depends(get_db),
) -> User:
    # El header Bearer explícito tiene prioridad; si no viene, se usa la cookie.
    token: str | None = None
    if credentials is not None and credentials.scheme.lower() == "bearer":
        token = credentials.credentials
    elif access_token:
        token = access_token
    if not token:
        raise NOT_AUTHENTICATED

    payload = auth_service.decode_access_token(token)
    if payload is None or "sub" not in payload:
        raise NOT_AUTHENTICATED

    try:
        user_id = int(payload["sub"])
    except (TypeError, ValueError):
        raise NOT_AUTHENTICATED from None

    user = (await conex.execute(select(User).where(User.id == user_id))).scalars().first()
    if user is None:
        raise NOT_AUTHENTICATED
    return user
