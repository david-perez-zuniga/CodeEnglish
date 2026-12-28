import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { API } from '../utils/api';
import { authorizedFetch } from '../utils/auth';

// Los verbos llegan como "(to) go": se quita el prefijo antes de pronunciar.
const LEADING_TO_PATTERN = /^\(to\)\s*/i;
const SPEECH_RATE = 0.9;
const SPEECH_LANG = 'en-US';
// Si una voz no dispara "onstart" en este tiempo se prueba la siguiente.
const START_TIMEOUT_MS = 600;
const MAX_VOICE_ATTEMPTS = 4;

const getSpeechSynthesis = (): SpeechSynthesis | null => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  return window.speechSynthesis;
};

// Limpia el texto: quita "(to) " inicial y, si hay alternativas "a / b",
// se queda solo con la primera.
const cleanText = (text: string): string => {
  const withoutPrefix = text.replace(LEADING_TO_PATTERN, '');
  const firstAlternative = withoutPrefix.split('/')[0] ?? '';
  return firstAlternative.trim();
};

const canUseRecordedAudio = (): boolean =>
  typeof Audio !== 'undefined' &&
  typeof URL !== 'undefined' &&
  typeof URL.createObjectURL === 'function' &&
  typeof fetch === 'function';

// Voces candidatas en orden de preferencia: inglés de EE.UU. local, inglés de
// EE.UU. (p. ej. voces remotas de Chrome), otro inglés y por último ninguna voz
// explícita (el navegador usa la voz por defecto con lang="en-US").
const getVoiceCandidates = (synthesis: SpeechSynthesis): (SpeechSynthesisVoice | null)[] => {
  const voices = synthesis.getVoices();
  const english = voices.filter((voice) => voice.lang?.toLowerCase().startsWith('en'));
  const enUs = english.filter((voice) => voice.lang?.toLowerCase() === 'en-us');
  const otherEnglish = english.filter((voice) => voice.lang?.toLowerCase() !== 'en-us');
  const candidates: (SpeechSynthesisVoice | null)[] = [];
  const add = (voice: SpeechSynthesisVoice | null | undefined) => {
    if (voice && !candidates.includes(voice)) candidates.push(voice);
  };
  enUs.filter((voice) => voice.localService).forEach(add);
  enUs.filter((voice) => !voice.localService).forEach(add);
  otherEnglish.filter((voice) => voice.localService).forEach(add);
  otherEnglish.filter((voice) => !voice.localService).forEach(add);
  const bounded = candidates.slice(0, MAX_VOICE_ATTEMPTS - 1);
  bounded.push(null);
  return bounded;
};

export const useSpeech = () => {
  const synthesis = useMemo(() => getSpeechSynthesis(), []);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const attemptRef = useRef(0);
  const startTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speakTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const mountedRef = useRef(true);

  const clearTimers = useCallback(() => {
    if (startTimerRef.current !== null) {
      clearTimeout(startTimerRef.current);
      startTimerRef.current = null;
    }
    if (speakTimerRef.current !== null) {
      clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
  }, []);

  const releaseAudio = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.onplay = null;
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audioRef.current = null;
    }
    if (audioUrlRef.current !== null) {
      if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
        URL.revokeObjectURL(audioUrlRef.current);
      }
      audioUrlRef.current = null;
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    clearTimers();
    attemptRef.current += 1;
    if (synthesis) synthesis.cancel();
    releaseAudio();
    if (mountedRef.current) setIsSpeaking(false);
  }, [clearTimers, synthesis, releaseAudio]);

  const cancel = useCallback(() => {
    stopSpeaking();
  }, [stopSpeaking]);

  // Mantiene las voces cargadas (algunas llegan de forma asíncrona) y corta
  // cualquier locución pendiente al desmontar.
  useEffect(() => {
    mountedRef.current = true;
    if (!synthesis) {
      return () => {
        mountedRef.current = false;
        releaseAudio();
      };
    }

    const handleVoicesChanged = () => {
      void synthesis.getVoices();
    };

    synthesis.addEventListener('voiceschanged', handleVoicesChanged);
    void synthesis.getVoices();

    return () => {
      mountedRef.current = false;
      clearTimers();
      releaseAudio();
      synthesis.removeEventListener('voiceschanged', handleVoicesChanged);
      synthesis.cancel();
    };
  }, [synthesis, clearTimers, releaseAudio]);

  const speak = useCallback(
    (text: string) => {
      const spoken = cleanText(text);
      if (spoken.length === 0) return;

      clearTimers();
      const attemptId = attemptRef.current + 1;
      attemptRef.current = attemptId;
      releaseAudio();
      if (mountedRef.current) setIsSpeaking(false);

      const finish = (): void => {
        if (attemptRef.current === attemptId && mountedRef.current) setIsSpeaking(false);
      };

      // Respaldo: audio WAV en inglés generado por el backend (funciona aunque
      // el navegador no tenga voces o el motor de voz del sistema falle).
      const playRecorded = async (): Promise<void> => {
        if (attemptRef.current !== attemptId) return;
        if (!canUseRecordedAudio()) {
          finish();
          return;
        }
        try {
          const response = await authorizedFetch(API.audio.speech(spoken));
          if (attemptRef.current !== attemptId) return;
          if (!response.ok) {
            finish();
            return;
          }
          const blob = await response.blob();
          if (attemptRef.current !== attemptId || blob.size === 0) {
            finish();
            return;
          }
          const url = URL.createObjectURL(blob);
          audioUrlRef.current = url;
          const audio = new Audio(url);
          audioRef.current = audio;
          const done = (): void => {
            if (audioRef.current === audio) releaseAudio();
            finish();
          };
          audio.onplay = () => {
            if (attemptRef.current === attemptId && mountedRef.current) setIsSpeaking(true);
          };
          audio.onended = done;
          audio.onerror = done;
          if (synthesis) synthesis.cancel();
          await audio.play();
        } catch {
          finish();
        }
      };

      if (!synthesis || typeof SpeechSynthesisUtterance === 'undefined') {
        void playRecorded();
        return;
      }

      const candidates = getVoiceCandidates(synthesis);

      const runCandidate = (index: number): void => {
        if (attemptRef.current !== attemptId) return;
        if (index >= candidates.length) {
          finish();
          void playRecorded();
          return;
        }

        const utterance = new SpeechSynthesisUtterance(spoken);
        utterance.lang = SPEECH_LANG;
        utterance.rate = SPEECH_RATE;
        const voice = candidates[index];
        if (voice) utterance.voice = voice;

        let started = false;
        const isActive = (): boolean => attemptRef.current === attemptId;

        const clearStartTimer = (): void => {
          if (startTimerRef.current !== null) {
            clearTimeout(startTimerRef.current);
            startTimerRef.current = null;
          }
        };

        const finishCandidate = (): void => {
          if (!isActive()) return;
          clearStartTimer();
          started = false;
          finish();
        };

        utterance.onstart = () => {
          if (!isActive()) return;
          started = true;
          clearStartTimer();
          if (mountedRef.current) setIsSpeaking(true);
        };
        utterance.onend = () => {
          finishCandidate();
        };
        utterance.onerror = () => {
          if (!isActive()) return;
          clearStartTimer();
          // Si nunca arrancó (voz rota o motor mudo), siguiente voz o audio grabado.
          if (!started) {
            if (mountedRef.current) setIsSpeaking(false);
            if (index + 1 < candidates.length) {
              runCandidate(index + 1);
            } else {
              finish();
              void playRecorded();
            }
            return;
          }
          finishCandidate();
        };

        // Algunas voces no disparan ni onstart ni onerror: reintento acotado.
        startTimerRef.current = setTimeout(() => {
          if (!isActive() || started) return;
          startTimerRef.current = null;
          synthesis.cancel();
          if (index + 1 < candidates.length) {
            runCandidate(index + 1);
          } else {
            finish();
            void playRecorded();
          }
        }, START_TIMEOUT_MS);

        if (synthesis.paused) synthesis.resume();
        synthesis.speak(utterance);
      };

      // No cancelar de forma síncrona cuando no hay nada hablando: en Chrome
      // cancel()+speak() en el mismo tick puede descartar la locución nueva.
      if (synthesis.speaking || synthesis.pending) {
        synthesis.cancel();
        speakTimerRef.current = setTimeout(() => {
          speakTimerRef.current = null;
          if (attemptRef.current !== attemptId) return;
          if (synthesis.paused) synthesis.resume();
          runCandidate(0);
        }, 0);
        return;
      }

      if (synthesis.paused) synthesis.resume();
      runCandidate(0);
    },
    [synthesis, clearTimers, releaseAudio],
  );

  const browserSpeechAvailable = synthesis !== null && typeof SpeechSynthesisUtterance !== 'undefined';

  return {
    speak,
    cancel,
    isSpeaking,
    supported: browserSpeechAvailable || canUseRecordedAudio(),
  };
};
