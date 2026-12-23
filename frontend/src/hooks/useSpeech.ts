import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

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

// Voces candidatas en orden de preferencia: inglés de EE.UU. local, inglés de
// EE.UU. (p. ej. voces remotas de Chrome), otro inglés y por último ninguna voz
// explícita (el navegador usa la voz por defecto con lang="en-US").
// Se prueban acotadas para no encadenar reintentos eternos.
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
  // Se acota la lista y se garantiza que la voz por defecto (null) sea la última
  // sin duplicarla cuando hay muy pocas voces.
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

  const stopSpeaking = useCallback(() => {
    clearTimers();
    attemptRef.current += 1;
    if (synthesis) synthesis.cancel();
    if (mountedRef.current) setIsSpeaking(false);
  }, [clearTimers, synthesis]);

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
      synthesis.removeEventListener('voiceschanged', handleVoicesChanged);
      synthesis.cancel();
    };
  }, [synthesis, clearTimers]);

  const speak = useCallback(
    (text: string) => {
      if (!synthesis || typeof SpeechSynthesisUtterance === 'undefined') return;
      const spoken = cleanText(text);
      if (spoken.length === 0) return;

      clearTimers();
      const attemptId = attemptRef.current + 1;
      attemptRef.current = attemptId;
      if (mountedRef.current) setIsSpeaking(false);

      const runCandidate = (candidates: (SpeechSynthesisVoice | null)[], index: number): void => {
        if (attemptRef.current !== attemptId) return;
        if (index >= candidates.length) {
          if (mountedRef.current) setIsSpeaking(false);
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

        const finish = (): void => {
          if (!isActive()) return;
          clearStartTimer();
          started = false;
          if (mountedRef.current) setIsSpeaking(false);
        };

        utterance.onstart = () => {
          if (!isActive()) return;
          started = true;
          clearStartTimer();
          if (mountedRef.current) setIsSpeaking(true);
        };
        utterance.onend = () => {
          finish();
        };
        utterance.onerror = () => {
          if (!isActive()) return;
          clearStartTimer();
          // Si nunca arrancó (voz rota o motor mudo), probar la siguiente voz.
          if (!started && index + 1 < candidates.length) {
            if (mountedRef.current) setIsSpeaking(false);
            runCandidate(candidates, index + 1);
            return;
          }
          finish();
        };

        // Algunas voces no disparan ni onstart ni onerror: reintento acotado.
        startTimerRef.current = setTimeout(() => {
          if (!isActive() || started) return;
          startTimerRef.current = null;
          synthesis.cancel();
          if (index + 1 < candidates.length) {
            runCandidate(candidates, index + 1);
          } else if (mountedRef.current) {
            setIsSpeaking(false);
          }
        }, START_TIMEOUT_MS);

        if (synthesis.paused) synthesis.resume();
        synthesis.speak(utterance);
      };

      const candidates = getVoiceCandidates(synthesis);
      // No cancelar de forma síncrona cuando no hay nada hablando: en Chrome
      // cancel()+speak() en el mismo tick puede descartar la locución nueva.
      if (synthesis.speaking || synthesis.pending) {
        synthesis.cancel();
        speakTimerRef.current = setTimeout(() => {
          speakTimerRef.current = null;
          if (attemptRef.current !== attemptId) return;
          if (synthesis.paused) synthesis.resume();
          runCandidate(candidates, 0);
        }, 0);
        return;
      }

      if (synthesis.paused) synthesis.resume();
      runCandidate(candidates, 0);
    },
    [synthesis, clearTimers],
  );

  return {
    speak,
    cancel,
    isSpeaking,
    supported: synthesis !== null && typeof SpeechSynthesisUtterance !== 'undefined',
  };
};
