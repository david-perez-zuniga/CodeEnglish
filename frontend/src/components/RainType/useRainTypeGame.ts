import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { LearningWord } from '../../types/learning';
import { API } from '../../utils/api';
import { authorizedFetch } from '../../utils/auth';
import { isCorrectAnswer, normalizeText, startsWithTyped } from './normalize';
import { getHighScore, saveHighScore } from './storage';
import type {
  RainTypeDifficulty,
  RainTypeHud,
  RainTypeModule,
  RainTypeStatus,
  VisibleWord,
} from './types';

const STARTING_LIVES = 3;
const BASELINE_Y = 90;
const SPAWN_Y = -10;
const DESTROY_ANIMATION_MS = 340;
const WRONG_ANSWER_FLASH_MS = 350;
const MAX_FRAME_DELTA_SECONDS = 0.1;
const SPEED_INCREASE_PER_WAVE = 0.12;

interface DifficultyConfig {
  spawnIntervalMs: number;
  baseSpeed: number;
}

const DIFFICULTY_CONFIG: Record<RainTypeDifficulty, DifficultyConfig> = {
  chill: { spawnIntervalMs: 3500, baseSpeed: 9 },
  normal: { spawnIntervalMs: 2700, baseSpeed: 11 },
  hard: { spawnIntervalMs: 2000, baseSpeed: 13.5 },
};

interface ActiveWord {
  instanceId: number;
  wordId: number;
  spanish: string;
  english: string;
  x: number;
  baseSpeed: number;
  y: number;
  status: 'falling' | 'destroyed';
  destroyedAt: number | null;
}

export interface UseRainTypeGameResult {
  status: RainTypeStatus;
  words: VisibleWord[];
  hud: RainTypeHud;
  highScore: number;
  typed: string;
  lockedWordId: number | null;
  inputError: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  setTyped: (value: string) => void;
  submitAnswer: () => void;
  restart: () => void;
  focusInput: () => void;
  registerWordElement: (instanceId: number, element: HTMLDivElement | null) => void;
}

const initialState: RainTypeHud = {
  score: 0,
  lives: STARTING_LIVES,
  combo: 1,
  correct: 0,
  failed: 0,
  total: 0,
};

export const useRainTypeGame = (
  module: RainTypeModule,
  difficulty: RainTypeDifficulty,
): UseRainTypeGameResult => {
  const [status, setStatus] = useState<RainTypeStatus>('loading');
  const [words, setWords] = useState<VisibleWord[]>([]);
  const [hud, setHud] = useState<RainTypeHud>(initialState);
  const [highScore, setHighScore] = useState(() => getHighScore(module));
  const [typed, setTypedState] = useState('');
  const [inputError, setInputError] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const mountedRef = useRef(true);
  const requestIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const wordElementsRef = useRef<Map<number, HTMLDivElement>>(new Map());

  const wordsRef = useRef<ActiveWord[]>([]);
  const queueRef = useRef<LearningWord[]>([]);
  const nextSpawnIndexRef = useRef(0);
  const spawnTimerRef = useRef(0);
  const firstSpawnPendingRef = useRef(false);
  const instanceCounterRef = useRef(1);

  const scoreRef = useRef(0);
  const livesRef = useRef(STARTING_LIVES);
  const comboRef = useRef(1);
  const correctRef = useRef(0);
  const failedRef = useRef(0);
  const totalWordsRef = useRef(0);
  const endedRef = useRef(false);
  const wrongTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const syncWords = useCallback(() => {
    setWords(
      wordsRef.current.map((word) => ({
        instanceId: word.instanceId,
        wordId: word.wordId,
        spanish: word.spanish,
        english: word.english,
        x: word.x,
        y: word.y,
        destroyed: word.status === 'destroyed',
      })),
    );
  }, []);

  const syncHud = useCallback(() => {
    setHud({
      score: scoreRef.current,
      lives: livesRef.current,
      combo: comboRef.current,
      correct: correctRef.current,
      failed: failedRef.current,
      total: totalWordsRef.current,
    });
  }, []);

  const reportAnswer = useCallback(
    (wordId: number, isCorrect: boolean) => {
      void authorizedFetch(API.learning.answer(module, wordId), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'writing', is_correct: isCorrect }),
      })
        .then((response) => {
          if (!response.ok) {
            console.error(
              `Rain Type answer request failed for ${module}/${wordId} with status ${response.status}`,
            );
          }
        })
        .catch((error: unknown) => {
          console.error(`Rain Type answer request failed for ${module}/${wordId}:`, error);
        });
    },
    [module],
  );

  const endGame = useCallback(
    (finalStatus: 'gameover' | 'cleared') => {
      if (endedRef.current) return;
      endedRef.current = true;

      const finalScore = scoreRef.current;
      const previousHighScore = getHighScore(module);
      if (finalScore > previousHighScore) {
        saveHighScore(module, finalScore);
        setHighScore(finalScore);
      } else {
        setHighScore(previousHighScore);
      }

      syncHud();
      setStatus(finalStatus);
    },
    [module, syncHud],
  );

  const loadSession = useCallback(async () => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await authorizedFetch(API.learning.session(module, 15, undefined, 'studied'), {
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(`Session request failed with status ${response.status}`);
      }

      const data = (await response.json()) as LearningWord[];
      if (!mountedRef.current || requestId !== requestIdRef.current) return;
      if (!Array.isArray(data) || data.length === 0) {
        throw new Error('Session returned no words');
      }

      queueRef.current = data;
      totalWordsRef.current = data.length;
      nextSpawnIndexRef.current = 0;
      spawnTimerRef.current = 0;
      firstSpawnPendingRef.current = true;
      wordsRef.current = [];
      instanceCounterRef.current = 1;
      scoreRef.current = 0;
      livesRef.current = STARTING_LIVES;
      comboRef.current = 1;
      correctRef.current = 0;
      failedRef.current = 0;
      endedRef.current = false;

      setWords([]);
      setHud({
        score: 0,
        lives: STARTING_LIVES,
        combo: 1,
        correct: 0,
        failed: 0,
        total: data.length,
      });
      setTypedState('');
      setInputError(false);
      setHighScore(getHighScore(module));
      setStatus('playing');
    } catch (error) {
      if (controller.signal.aborted || !mountedRef.current || requestId !== requestIdRef.current) {
        return;
      }
      console.error(`Error fetching ${module} session for Rain Type:`, error);
      setWords([]);
      setStatus('error');
    }
  }, [module]);

  useEffect(() => {
    mountedRef.current = true;
    const load = async () => {
      await loadSession();
    };
    void load();

    return () => {
      mountedRef.current = false;
      requestIdRef.current += 1;
      abortRef.current?.abort();
    };
  }, [loadSession]);

  useEffect(() => {
    return () => {
      if (wrongTimerRef.current) {
        clearTimeout(wrongTimerRef.current);
        wrongTimerRef.current = null;
      }
    };
  }, []);

  const focusInput = useCallback(() => {
    inputRef.current?.focus();
  }, []);

  const registerWordElement = useCallback((instanceId: number, element: HTMLDivElement | null) => {
    if (element) {
      wordElementsRef.current.set(instanceId, element);
    } else {
      wordElementsRef.current.delete(instanceId);
    }
  }, []);

  const setTyped = useCallback((value: string) => {
    setTypedState(value);
    setInputError(false);
  }, []);

  const submitAnswer = useCallback(() => {
    if (status !== 'playing' || endedRef.current) return;
    if (!normalizeText(typed)) return;

    const target = wordsRef.current.find(
      (word) => word.status === 'falling' && isCorrectAnswer(typed, word.english),
    );

    if (!target) {
      setInputError(true);
      if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = setTimeout(() => {
        wrongTimerRef.current = null;
        if (mountedRef.current) setInputError(false);
      }, WRONG_ANSWER_FLASH_MS);
      return;
    }

    target.status = 'destroyed';
    target.destroyedAt = performance.now();
    correctRef.current += 1;
    scoreRef.current += 10 * comboRef.current;
    comboRef.current += 1;
    reportAnswer(target.wordId, true);
    syncWords();
    syncHud();
    setTypedState('');
    setInputError(false);
    if (wrongTimerRef.current) {
      clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = null;
    }
  }, [reportAnswer, status, syncHud, syncWords, typed]);

  const restart = useCallback(() => {
    if (wrongTimerRef.current) {
      clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = null;
    }
    setStatus('loading');
    setWords([]);
    setHud(initialState);
    setTypedState('');
    setInputError(false);
    void loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (status !== 'playing') return;

    const config = DIFFICULTY_CONFIG[difficulty];
    let frameId = 0;
    let lastTime = performance.now();
    let cancelled = false;

    const spawnNextWord = () => {
      const nextWord = queueRef.current[nextSpawnIndexRef.current];
      if (!nextWord) return;

      nextSpawnIndexRef.current += 1;
      const instanceId = instanceCounterRef.current;
      instanceCounterRef.current += 1;

      wordsRef.current.push({
        instanceId,
        wordId: nextWord.id,
        spanish: nextWord.meaning,
        english: nextWord.word,
        x: 5 + Math.random() * 50,
        y: SPAWN_Y,
        baseSpeed: config.baseSpeed,
        status: 'falling',
        destroyedAt: null,
      });
      syncWords();
    };

    const step = (now: number) => {
      if (cancelled) return;

      const dtSeconds = Math.min(
        Math.max((now - lastTime) / 1000, 0),
        MAX_FRAME_DELTA_SECONDS,
      );
      lastTime = now;

      if (firstSpawnPendingRef.current) {
        firstSpawnPendingRef.current = false;
        spawnNextWord();
      } else {
        spawnTimerRef.current += dtSeconds * 1000;
        if (spawnTimerRef.current >= config.spawnIntervalMs) {
          const activeCount = wordsRef.current.reduce(
            (count, word) => (word.status === 'falling' ? count + 1 : count),
            0,
          );
          const maxConcurrent =
            correctRef.current >= 10 ? 3 : correctRef.current >= 5 ? 2 : 1;
          const hasQueuedWords = nextSpawnIndexRef.current < queueRef.current.length;

          if (activeCount < maxConcurrent && hasQueuedWords) {
            spawnNextWord();
            spawnTimerRef.current = 0;
          } else {
            spawnTimerRef.current = config.spawnIntervalMs;
          }
        }
      }

      const speedMultiplier =
        1 + Math.floor(correctRef.current / 5) * SPEED_INCREASE_PER_WAVE;
      let hudChanged = false;
      let wordsChanged = false;

      for (let index = wordsRef.current.length - 1; index >= 0; index -= 1) {
        const word = wordsRef.current[index];

        if (word.status === 'destroyed') {
          if (
            word.destroyedAt !== null &&
            now - word.destroyedAt >= DESTROY_ANIMATION_MS
          ) {
            wordsRef.current.splice(index, 1);
            wordsChanged = true;
          }
          continue;
        }

        word.y += word.baseSpeed * speedMultiplier * dtSeconds;
        const element = wordElementsRef.current.get(word.instanceId);
        if (element) {
          element.style.top = `${word.y}%`;
        }

        if (word.y >= BASELINE_Y) {
          wordsRef.current.splice(index, 1);
          wordsChanged = true;
          hudChanged = true;
          livesRef.current = Math.max(0, livesRef.current - 1);
          comboRef.current = 1;
          failedRef.current += 1;
          reportAnswer(word.wordId, false);
        }
      }

      if (wordsChanged) syncWords();
      if (hudChanged) syncHud();

      if (livesRef.current <= 0) {
        endGame('gameover');
        return;
      }

      if (
        nextSpawnIndexRef.current >= queueRef.current.length &&
        wordsRef.current.length === 0
      ) {
        endGame('cleared');
        return;
      }

      frameId = requestAnimationFrame(step);
    };

    frameId = requestAnimationFrame(step);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
    };
  }, [difficulty, endGame, reportAnswer, status, syncHud, syncWords]);

  useEffect(() => {
    if (status !== 'playing') return;

    inputRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.metaKey || event.ctrlKey || event.altKey) return;
      const input = inputRef.current;
      if (input && document.activeElement !== input) {
        input.focus();
        if (event.key.length === 1) {
          event.preventDefault();
          setTypedState((prev) => prev + event.key);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [status]);

  const lockedWordId = useMemo(() => {
    if (!normalizeText(typed)) return null;
    const match = words.find((word) => !word.destroyed && startsWithTyped(typed, word.english));
    return match ? match.instanceId : null;
  }, [typed, words]);

  return {
    status,
    words,
    hud,
    highScore,
    typed,
    lockedWordId,
    inputError,
    inputRef,
    setTyped,
    submitAnswer,
    restart,
    focusInput,
    registerWordElement,
  };
};
