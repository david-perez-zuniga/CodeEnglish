import ctypes
import ctypes.util
import io
import threading
import wave
from functools import lru_cache

# Síntesis de voz offline con libespeak-ng (la misma voz del sistema que usa
# speech-dispatcher). Se usa como respaldo cuando el navegador no puede hablar.

AUDIO_OUTPUT_RETRIEVAL = 1
ESPEAK_RATE_PARAMETER = 1
WORDS_PER_MINUTE = 160


class SpeechEngineUnavailable(Exception):
    pass


_lock = threading.Lock()
_lib = None
_sample_rate: int | None = None
_callback = None
_chunks: list[bytes] = []


def _load_library():
    name = ctypes.util.find_library("espeak-ng") or "libespeak-ng.so.1"
    try:
        lib = ctypes.CDLL(name)
    except OSError:
        raise SpeechEngineUnavailable("libespeak-ng is not installed") from None

    callback_type = ctypes.CFUNCTYPE(
        ctypes.c_int,
        ctypes.POINTER(ctypes.c_short),
        ctypes.c_int,
        ctypes.c_void_p,
    )
    lib.espeak_Initialize.argtypes = [ctypes.c_int, ctypes.c_int, ctypes.c_char_p, ctypes.c_int]
    lib.espeak_Initialize.restype = ctypes.c_int
    lib.espeak_SetSynthCallback.argtypes = [callback_type]
    lib.espeak_SetSynthCallback.restype = ctypes.c_int
    lib.espeak_SetVoiceByName.argtypes = [ctypes.c_char_p]
    lib.espeak_SetVoiceByName.restype = ctypes.c_int
    lib.espeak_SetParameter.argtypes = [ctypes.c_int, ctypes.c_int, ctypes.c_int]
    lib.espeak_SetParameter.restype = ctypes.c_int
    lib.espeak_Synth.argtypes = [
        ctypes.c_void_p,
        ctypes.c_size_t,
        ctypes.c_uint,
        ctypes.c_int,
        ctypes.c_uint,
        ctypes.c_uint,
        ctypes.c_void_p,
        ctypes.c_void_p,
    ]
    lib.espeak_Synth.restype = ctypes.c_int
    lib.espeak_Synchronize.argtypes = []
    lib.espeak_Synchronize.restype = ctypes.c_int
    return lib, callback_type


def _ensure_engine():
    global _lib, _sample_rate, _callback
    if _lib is not None and _sample_rate is not None:
        return _lib, _sample_rate

    lib, callback_type = _load_library()
    rate = lib.espeak_Initialize(AUDIO_OUTPUT_RETRIEVAL, 0, None, 0)
    if rate <= 0:
        raise SpeechEngineUnavailable("espeak-ng could not be initialized")

    def collect(wav_pointer, num_samples, _events):
        if num_samples > 0:
            _chunks.append(ctypes.string_at(wav_pointer, num_samples * 2))
        return 0

    # El callback debe seguir vivo mientras exista la librería.
    _callback = callback_type(collect)
    lib.espeak_SetSynthCallback(_callback)
    if lib.espeak_SetVoiceByName(b"en-us") != 0:
        lib.espeak_SetVoiceByName(b"en")
    lib.espeak_SetParameter(ESPEAK_RATE_PARAMETER, WORDS_PER_MINUTE, 0)

    _lib = lib
    _sample_rate = rate
    return lib, rate


def _synthesize(text: str) -> bytes:
    with _lock:
        lib, rate = _ensure_engine()
        _chunks.clear()
        payload = text.encode("utf-8")
        result = lib.espeak_Synth(payload, len(payload) + 1, 0, 0, 0, 1, None, None)
        lib.espeak_Synchronize()
        if result != 0:
            raise SpeechEngineUnavailable("espeak-ng failed to synthesize speech")
        pcm = b"".join(_chunks)
        _chunks.clear()
    if not pcm:
        raise SpeechEngineUnavailable("espeak-ng returned no audio")
    buffer = io.BytesIO()
    with wave.open(buffer, "wb") as wav_file:
        wav_file.setnchannels(1)
        wav_file.setsampwidth(2)
        wav_file.setframerate(rate)
        wav_file.writeframes(pcm)
    return buffer.getvalue()


@lru_cache(maxsize=256)
def synthesize_wav(text: str) -> bytes:
    """Devuelve un WAV (PCM 16 bits mono) con la pronunciación en inglés."""
    return _synthesize(text)
