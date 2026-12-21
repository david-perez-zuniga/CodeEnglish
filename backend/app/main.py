from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import app.models  # noqa: F401  # registra todas las tablas en Base.metadata
from app.api.routes.rt_countries import router as router_Country
from app.api.routes.rt_idioms import router as router_Idiom
from app.api.routes.rt_pages import router as router_Page
from app.api.routes.rt_sayings import router as router_Saying
from app.api.routes.rt_synonyms import router as router_Synonym
from app.api.routes.rt_verbs import router as router_Verb
from app.api.routes.rt_vocabularies import router as router_Vocabulary
from app.core.config import settings

app = FastAPI(title=settings.app_name)

origins = [
    settings.url_localhost_frontend,
    settings.url_alternativa_frontend,
    settings.url_frontend_produccion
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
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


@app.get("/")
async def root():
    return {"Servidor encendido"}
