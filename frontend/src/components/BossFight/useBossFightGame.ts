import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { LearningWord } from '../../types/learning';
import { API } from '../../utils/api';
import { authorizedFetch } from '../../utils/auth';
import {
  getPhaseAnswer,
  INITIAL_LIVES,
  PHASE_COUNT,
  SESSION_SIZE,
} from './constants';
import { isCorrectAnswer, normalizeText } from './normalize';
import { getHighScore, saveHighScore } from './storage';
import type {
  BossFightModule,
  BossFightStatus,
  BossFightVerbType,
  BossPhaseIndex,
  BossVerb,
  FailedVerb,
} from './types';

const REVEAL_DURATION_MS = 1000;
const SHAKE_DURATION_MS = 420;

const buildVerbs = (items: LearningWord[]): BossVerb[] => {
  const verbs: BossVerb[] = [];

  for (const item of items) {
    const word = typeof item.word === 'string' ? item.word.trim() : '';
    const meaning = typeof item.meaning === 'string' ? item.meaning.trim() : '';
    const simplePast =
      typeof item.extra?.simple_past === 'string' ? item.extra.simple_past.trim() : '';
    const pastPart =
      typeof item.extra?.past_part === 'string' ? item.extra.past_part.trim() : '';

    if (!word || !meaning || !simplePast || !pastPart) continue;

    verbs.push({
      id: item.id,
      word,
      meaning,
      simplePast,
      pastPart,
    });
  }

  return verbs;
};

export interface UseBossFightGameResult {
  status: BossFightStatus;
  currentVerb: BossVerb | null;
  currentVerbIndex: number;
  phase: BossPhaseIndex;
  totalPhases: number;
  bossHp: number;
  lives: number;
  combo: number;
  score: number;
  highScore: number;
  defeatedCount: number;
  failedVerbs: FailedVerb[];
  typed: string;
  revealAnswer: string | null;
  isShaking: boolean;
  hitToken: number;
  criticalToken: number;
  inputRef: RefObject<HTMLInputElement | null>;
  setTyped: (value: string) => void;
  submitAnswer: () => void;
  restart: () => void;
  focusInput: () => void;
}

export const useBossFightGame = (
  module: BossFightModule = 'verbs',
  verbType: BossFightVerbType = 'irregular',
): UseBossFightGameResult => {
  const [status, setStatus] = useState<BossFightStatus>('loading');
  const [verbs, setVerbs] = useState<BossVerb[]>([]);
  const [currentVerbIndex, setCurrentVerbIndex] = useState(0);
  const [phase, setPhase] = useState<BossPhaseIndex>(0);
  const [totalPhases, setTotalPhases] = useState(0);
  const [bossHp, setBossHp] = useState(100);
  const [lives, setLives] = useState(INITIAL_LIVES);
  const [combo, setCombo] = useState(1);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => getHighScore(module));
  const [defeatedCount, setDefeatedCount] = useState(0);
  const [failedVerbs, setFailedVerbs] = useState<FailedVerb[]>([]);
  const [typed, setTypedState] = useState('');
  const [revealAnswer, setRevealAnswer] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [hitToken, setHitToken] = useState(0);
  const [criticalToken, setCriticalToken] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const mountedRef = useRef(true);
  const requestIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const revealTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const verbsRef = useRef<BossVerb[]>([]);
  const verbIndexRef = useRef(0);
  const phaseRef = useRef<BossPhaseIndex>(0);
  const totalPhasesRef = useRef(0);
  const hitsDoneRef = useRef(0);
  const bossHpRef = useRef(100);
  const livesRef = useRef(INITIAL_LIVES);
  const comboRef = useRef(1);
  const scoreRef = useRef(0);
  const defeatedCountRef = useRef(0);
  const endedRef = useRef(false);
  const lockedRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (revealTimerRef.current) {
      clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    if (shakeTimerRef.current) {
      clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = null;
    }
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
              `Boss Fight answer request failed for ${module}/${wordId} with status ${response.status}`,
            );
          }
        })
        .catch((error: unknown) => {
          console.error(`Boss Fight answer request failed for ${module}/${wordId}:`, error);
        });
    },
    [module],
  );

  const endGame = useCallback(
    (finalStatus: 'victory' | 'defeat') => {
      if (endedRef.current) return;
      endedRef.current = true;
      lockedRef.current = false;

      const finalScore = scoreRef.current;
      const previousHighScore = getHighScore(module);
      if (finalScore > previousHighScore) {
        saveHighScore(module, finalScore);
        setHighScore(finalScore);
      } else {
        setHighScore(previousHighScore);
      }

      setTypedState('');
      setRevealAnswer(null);
      setIsShaking(false);
      setStatus(finalStatus);
    },
    [module],
  );

  const loadSession = useCallback(async () => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    clearTimers();

    try {
      const response = await authorizedFetch(
        API.learning.session(
          module,
          SESSION_SIZE,
          verbType === 'all' ? undefined : verbType,
          'studied',
        ),
        {
          signal: controller.signal,
        },
      );
      if (!response.ok) {
        throw new Error(`Session request failed with status ${response.status}`);
      }

      const data = (await response.json()) as LearningWord[];
      if (!mountedRef.current || requestId !== requestIdRef.current) return;
      if (!Array.isArray(data) || data.length === 0) {
        throw new Error('Session returned no words');
      }

      const nextVerbs = buildVerbs(data);
      if (nextVerbs.length === 0) {
        throw new Error('Session returned no usable verbs');
      }

      const nextTotalPhases = nextVerbs.length * PHASE_COUNT;

      verbsRef.current = nextVerbs;
      verbIndexRef.current = 0;
      phaseRef.current = 0;
      totalPhasesRef.current = nextTotalPhases;
      hitsDoneRef.current = 0;
      bossHpRef.current = 100;
      livesRef.current = INITIAL_LIVES;
      comboRef.current = 1;
      scoreRef.current = 0;
      defeatedCountRef.current = 0;
      endedRef.current = false;
      lockedRef.current = false;

      setVerbs(nextVerbs);
      setCurrentVerbIndex(0);
      setPhase(0);
      setTotalPhases(nextTotalPhases);
      setBossHp(100);
      setLives(INITIAL_LIVES);
      setCombo(1);
      setScore(0);
      setDefeatedCount(0);
      setFailedVerbs([]);
      setTypedState('');
      setRevealAnswer(null);
      setIsShaking(false);
      setHitToken(0);
      setCriticalToken(0);
      setHighScore(getHighScore(module));
      setStatus('playing');
    } catch (error) {
      if (controller.signal.aborted || !mountedRef.current || requestId !== requestIdRef.current) {
        return;
      }
      console.error(`Error fetching ${module} session for Boss Fight:`, error);
      verbsRef.current = [];
      setVerbs([]);
      setStatus('error');
    }
  }, [clearTimers, module, verbType]);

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
      clearTimers();
    };
  }, [clearTimers, loadSession]);

  useEffect(() => {
    if (status !== 'playing' || revealAnswer !== null) return;
    inputRef.current?.focus();
  }, [status, revealAnswer, currentVerbIndex, phase]);

  const focusInput = useCallback(() => {
    inputRef.current?.focus();
  }, []);

  const resolveAnswer = useCallback(
    (rawValue: string) => {
      if (endedRef.current || lockedRef.current) return;
      if (!normalizeText(rawValue)) return;

      const verb = verbsRef.current[verbIndexRef.current];
      if (!verb) return;

      const currentPhase = phaseRef.current;
      const answer = getPhaseAnswer(verb, currentPhase);

      if (!isCorrectAnswer(rawValue, answer)) {
        lockedRef.current = true;
        const nextLives = Math.max(0, livesRef.current - 1);
        livesRef.current = nextLives;
        setLives(nextLives);
        comboRef.current = 1;
        setCombo(1);
        setTypedState('');
        setRevealAnswer(answer);
        setIsShaking(true);

        if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
        shakeTimerRef.current = setTimeout(() => {
          shakeTimerRef.current = null;
          if (mountedRef.current) setIsShaking(false);
        }, SHAKE_DURATION_MS);

        setFailedVerbs((previous) => {
          if (previous.some((item) => item.id === verb.id)) return previous;
          return [
            ...previous,
            {
              id: verb.id,
              word: verb.word,
              meaning: verb.meaning,
              simplePast: verb.simplePast,
              pastPart: verb.pastPart,
            },
          ];
        });
        reportAnswer(verb.id, false);

        if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
        revealTimerRef.current = setTimeout(() => {
          revealTimerRef.current = null;
          if (!mountedRef.current) return;
          lockedRef.current = false;
          setRevealAnswer(null);

          if (livesRef.current <= 0) {
            endGame('defeat');
            return;
          }

          const nextIndex = verbIndexRef.current + 1;
          if (nextIndex >= verbsRef.current.length) {
            endGame('defeat');
            return;
          }

          verbIndexRef.current = nextIndex;
          phaseRef.current = 0;
          setCurrentVerbIndex(nextIndex);
          setPhase(0);
          setTypedState('');
        }, REVEAL_DURATION_MS);
        return;
      }

      if (totalPhasesRef.current <= 0) return;

      // El HP se calcula desde los golpes acertados sobre el total de fases para
      // que el último acierto deje exactamente 100% de daño (sin residuos de redondeo).
      hitsDoneRef.current += 1;
      const nextHp = Math.max(0, 100 - (100 * hitsDoneRef.current) / totalPhasesRef.current);
      bossHpRef.current = nextHp;
      setBossHp(nextHp);

      const points = 15 * comboRef.current;
      scoreRef.current += points;
      setScore(scoreRef.current);
      comboRef.current += 1;
      setCombo(comboRef.current);

      setHitToken((previous) => previous + 1);
      setTypedState('');

      if (currentPhase === 2) {
        setCriticalToken((previous) => previous + 1);
        reportAnswer(verb.id, true);
        defeatedCountRef.current += 1;
        setDefeatedCount(defeatedCountRef.current);
      }

      if (nextHp <= 0) {
        endGame('victory');
        return;
      }

      if (currentPhase === 2) {
        const nextIndex = verbIndexRef.current + 1;
        if (nextIndex >= verbsRef.current.length) {
          endGame('defeat');
          return;
        }
        verbIndexRef.current = nextIndex;
        phaseRef.current = 0;
        setCurrentVerbIndex(nextIndex);
        setPhase(0);
        return;
      }

      const nextPhase: BossPhaseIndex = currentPhase === 0 ? 1 : 2;
      phaseRef.current = nextPhase;
      setPhase(nextPhase);
    },
    [endGame, reportAnswer],
  );

  const submitAnswer = useCallback(() => {
    resolveAnswer(typed);
  }, [resolveAnswer, typed]);

  const setTyped = useCallback(
    (value: string) => {
      if (endedRef.current || lockedRef.current) return;
      setTypedState(value);

      const verb = verbsRef.current[verbIndexRef.current];
      if (!verb) return;
      const answer = getPhaseAnswer(verb, phaseRef.current);
      if (isCorrectAnswer(value, answer)) {
        resolveAnswer(value);
      }
    },
    [resolveAnswer],
  );

  const restart = useCallback(() => {
    clearTimers();
    endedRef.current = true;
    lockedRef.current = false;
    setStatus('loading');
    setTypedState('');
    setRevealAnswer(null);
    setIsShaking(false);
    void loadSession();
  }, [clearTimers, loadSession]);

  const currentVerb = verbs[currentVerbIndex] ?? null;

  return {
    status,
    currentVerb,
    currentVerbIndex,
    phase,
    totalPhases,
    bossHp,
    lives,
    combo,
    score,
    highScore,
    defeatedCount,
    failedVerbs,
    typed,
    revealAnswer,
    isShaking,
    hitToken,
    criticalToken,
    inputRef,
    setTyped,
    submitAnswer,
    restart,
    focusInput,
  };
};
