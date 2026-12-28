import asyncio
import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text

import app.models  # noqa: F401  # registra todas las tablas en Base.metadata
from app.api.routes.rt_audio import router as router_Audio
from app.api.routes.rt_auth import router as router_Auth
from app.api.routes.rt_countries import router as router_Country
from app.api.routes.rt_exam import router as router_Exam
from app.api.routes.rt_idioms import router as router_Idiom
from app.api.routes.rt_learning import router as router_Learning
from app.api.routes.rt_pages import router as router_Page
from app.api.routes.rt_profile import router as router_Profile
from app.api.routes.rt_sayings import router as router_Saying
from app.api.routes.rt_synonyms import router as router_Synonym
from app.api.routes.rt_verbs import router as router_Verb
from app.api.routes.rt_vocabularies import router as router_Vocabulary
from app.core.config import settings
from app.core.database import engine
from app.core.logging import configure_logging

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    configure_logging()
    try:
        async with asyncio.timeout(3):
            async with engine.connect() as conex:
                await conex.execute(text("SELECT 1"))
        logger.info("Conexión a la base de datos verificada al arrancar")
    except Exception:
        logger.warning("No se pudo verificar la conexión a la base de datos al arrancar", exc_info=True)

    yield

    await engine.dispose()
    logger.info("Engine de base de datos liberado al cerrar")


app = FastAPI(title=settings.app_name, lifespan=lifespan)

origins = [
    settings.url_localhost_frontend,
    settings.url_alternativa_frontend,
    settings.url_frontend_produccion,
]
origins.extend(
    origin.strip()
    for origin in settings.extra_cors_origins.split(",")
    if origin.strip()
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=settings.cors_origin_regex or None,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router_Page, prefix="/api/rt_pages", tags=["page"])
app.include_router(router_Vocabulary, prefix="/api/rt_vocabularies", tags=["vocabularies"])
app.include_router(router_Verb, prefix="/api/rt_verbs", tags=["verbs"])
app.include_router(router_Synonym, prefix="/api/rt_synonyms", tags=["synonyms"])
app.include_router(router_Saying, prefix="/api/rt_sayings", tags=["sayings"])
app.include_router(router_Idiom, prefix="/api/rt_idioms", tags=["idioms"])
app.include_router(router_Country, prefix="/api/rt_countries", tags=["countries"])
app.include_router(router_Learning, tags=["learning"])
app.include_router(router_Auth, tags=["auth"])
app.include_router(router_Profile, tags=["profile"])
app.include_router(router_Exam, tags=["exam"])
app.include_router(router_Audio, tags=["audio"])


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.exception("Error no controlado en %s %s", request.method, request.url.path)
    return JSONResponse(status_code=500, content={"detail": "Error interno del servidor"})


@app.get("/")
async def root():
    return {"Servidor encendido"}
