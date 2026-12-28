import io
import wave

from app.services import speech


# El audio de pronunciación exige sesión
def test_audio_speech_requires_auth(client):
    assert client.get("/api/v1/audio/speech", params={"text": "Hello"}).status_code == 401


# Con sesión devuelve un WAV válido en inglés
def test_audio_speech_returns_wav(auth_client):
    response = auth_client.get("/api/v1/audio/speech", params={"text": "Hello world"})
    assert response.status_code == 200, response.text
    assert response.headers["content-type"].startswith("audio/wav")
    body = response.content
    assert body[:4] == b"RIFF"
    with wave.open(io.BytesIO(body), "rb") as wav_file:
        assert wav_file.getnchannels() == 1
        assert wav_file.getsampwidth() == 2
        assert wav_file.getframerate() > 0
        assert wav_file.getnframes() > 1000


# La misma frase se sirve desde caché y sigue siendo WAV
def test_audio_speech_cache(auth_client):
    first = auth_client.get("/api/v1/audio/speech", params={"text": "Good morning"})
    second = auth_client.get("/api/v1/audio/speech", params={"text": "  Good   morning  "})
    assert first.status_code == 200 and second.status_code == 200
    assert first.content == second.content


# Validación del texto: vacío o demasiado largo devuelve 422
def test_audio_speech_validates_text(auth_client):
    assert auth_client.get("/api/v1/audio/speech", params={"text": ""}).status_code == 422
    assert auth_client.get("/api/v1/audio/speech", params={"text": "a" * 301}).status_code == 422
    assert auth_client.get("/api/v1/audio/speech", params={"text": "   "}).status_code == 422


# Si no hay motor de voz disponible responde 503 sin romper la API
def test_audio_speech_engine_unavailable(auth_client, monkeypatch):
    def boom(_text):
        raise speech.SpeechEngineUnavailable("no engine")

    monkeypatch.setattr(speech, "synthesize_wav", boom)
    response = auth_client.get("/api/v1/audio/speech", params={"text": "Hello"})
    assert response.status_code == 503
    assert response.json()["detail"] == "Speech engine unavailable"
