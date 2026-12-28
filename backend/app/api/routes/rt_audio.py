import logging

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from starlette.concurrency import run_in_threadpool

from app.api.deps import get_current_user
from app.models.md_Users import User
from app.services import speech

logger = logging.getLogger(__name__)

router = APIRouter()


# Audio de pronunciación en inglés (respaldo del habla del navegador)
@router.get("/api/v1/audio/speech")
async def speech_audio(
    text: str = Query(min_length=1, max_length=300),
    _user: User = Depends(get_current_user),
) -> Response:
    cleaned = " ".join(text.split())
    if not cleaned:
        raise HTTPException(status_code=422, detail="Text cannot be empty")
    try:
        wav = await run_in_threadpool(speech.synthesize_wav, cleaned)
    except speech.SpeechEngineUnavailable:
        raise HTTPException(status_code=503, detail="Speech engine unavailable") from None
    except Exception:
        logger.exception("Error al sintetizar audio")
        raise HTTPException(status_code=500, detail="Problemas en la petición") from None
    return Response(
        content=wav,
        media_type="audio/wav",
        headers={"Cache-Control": "private, max-age=86400"},
    )
