import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

// Los verbos llegan como "(to) go": se quita el prefijo antes de pronunciar.
const LEADING_TO_PATTERN = /^\(to\)\s*/i;
const SPEECH_RATE = 0.9;
const SPEECH_LANG = 'en-US';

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

const getEnglishVoice = (synthesis: SpeechSynthesis): SpeechSynthesisVoice | null => {
  const voices = synthesis.getVoices();
  const exact = voices.find((voice) => voice.lang?.toLowerCase() === 'en-us');
  if (exact) return exact;
  return voices.find((voice) => voice.lang?.toLowerCase().startsWith('en')) ?? null;
};

export const useSpeech = () => {
  const synthesis = useMemo(() => getSpeechSynthesis(), []);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const mountedRef = useRef(true);

  const cancel = useCallback(() => {
    if (!synthesis) return;
    synthesis.cancel();
    utteranceRef.current = null;
    if (mountedRef.current) setIsSpeaking(false);
  }, [synthesis]);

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
      void getEnglishVoice(synthesis);
    };

    synthesis.addEventListener('voiceschanged', handleVoicesChanged);
    void synthesis.getVoices();

    return () => {
      mountedRef.current = false;
      synthesis.removeEventListener('voiceschanged', handleVoicesChanged);
      synthesis.cancel();
      utteranceRef.current = null;
    };
  }, [synthesis]);

  const speak = useCallback(
    (text: string) => {
      if (!synthesis || typeof SpeechSynthesisUtterance === 'undefined') return;
      const spoken = cleanText(text);
      if (spoken.length === 0) return;

      // Cancela la locución anterior antes de lanzar la nueva.
      synthesis.cancel();
      utteranceRef.current = null;

      const utterance = new SpeechSynthesisUtterance(spoken);
      utterance.lang = SPEECH_LANG;
      utterance.rate = SPEECH_RATE;
      const voice = getEnglishVoice(synthesis);
      if (voice) utterance.voice = voice;

      const finish = () => {
        if (utteranceRef.current !== utterance) return;
        utteranceRef.current = null;
        if (mountedRef.current) setIsSpeaking(false);
      };

      utterance.onstart = () => {
        if (utteranceRef.current !== utterance) return;
        if (mountedRef.current) setIsSpeaking(true);
      };
      utterance.onend = finish;
      utterance.onerror = finish;

      utteranceRef.current = utterance;
      synthesis.speak(utterance);
    },
    [synthesis],
  );

  return { speak, cancel, isSpeaking, supported: synthesis !== null };
};
