import { useCallback, useEffect, useRef } from 'react';

// Los verbos llegan como "(to) go": se quita el prefijo antes de pronunciar.
const LEADING_TO_PATTERN = /^\(to\)\s*/i;

const getEnglishVoice = (): SpeechSynthesisVoice | null => {
  const voices = window.speechSynthesis.getVoices();
  const exact = voices.find((voice) => voice.lang?.toLowerCase() === 'en-us');
  if (exact) return exact;
  return voices.find((voice) => voice.lang?.toLowerCase().startsWith('en')) ?? null;
};

export const useSpeech = () => {
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const cancel = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
  }, []);

  // Corta cualquier locución pendiente al desmontar.
  useEffect(() => () => cancel(), [cancel]);

  const speak = useCallback((text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const spoken = text.replace(LEADING_TO_PATTERN, '').trim();
    if (spoken.length === 0) return;

    // Cancela la locución anterior antes de lanzar la nueva.
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(spoken);
    utterance.lang = 'en-US';
    utterance.rate = 0.95;
    const voice = getEnglishVoice();
    if (voice) utterance.voice = voice;

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, []);

  return { speak, cancel };
};
