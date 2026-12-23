import { useCallback, useEffect, useRef, useState } from 'react';
import type { LearningWord } from '../../types/learning';
import { API } from '../../utils/api';
import { authorizedFetch } from '../../utils/auth';
import { PAIRS_PER_BOARD } from './constants';
import { getBestScore, getBestTime, saveBestScore, saveBestTime } from './storage';
import type { PairMatchingCard, PairMatchingModule, PairMatchingStatus } from './types';

const POINTS_PER_MATCH = 20;
const MISMATCH_ANIMATION_MS = 420;
const STOPWATCH_TICK_MS = 100;

const buildCards = (items: LearningWord[], module: PairMatchingModule): PairMatchingCard[] => {
  const cards: PairMatchingCard[] = [];

  for (const item of items.slice(0, PAIRS_PER_BOARD)) {
    const wordText = typeof item.word === 'string' ? item.word.trim() : '';
    const meaningText = typeof item.meaning === 'string' ? item.meaning.trim() : '';
    if (!wordText || !meaningText) continue;

    cards.push({
      id: `${item.id}-word`,
      wordId: item.id,
      side: 'word',
      text: wordText,
    });

    const personHint =
      module === 'countries' && typeof item.extra?.person === 'string'
        ? item.extra.person.trim()
        : '';

    cards.push({
      id: `${item.id}-meaning`,
      wordId: item.id,
      side: 'meaning',
      text: meaningText,
      ...(personHint ? { hint: personHint } : {}),
    });
  }

  return cards;
};

const fisherYatesShuffle = <T,>(items: T[]): T[] => {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
};

export interface UsePairMatchingGameResult {
  status: PairMatchingStatus;
  cards: PairMatchingCard[];
  selectedId: string | null;
  matchedIds: string[];
  mismatchIds: string[];
  score: number;
  combo: number;
  errors: number;
  elapsedMs: number;
  pairsMatched: number;
  totalPairs: number;
  bestScore: number;
  bestTime: number | null;
  selectCard: (cardId: string) => void;
  restart: () => void;
}

export const usePairMatchingGame = (module: PairMatchingModule): UsePairMatchingGameResult => {
  const [status, setStatus] = useState<PairMatchingStatus>('loading');
  const [cards, setCards] = useState<PairMatchingCard[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [mismatchIds, setMismatchIds] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [errors, setErrors] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [totalPairs, setTotalPairs] = useState(PAIRS_PER_BOARD);
  const [bestScore, setBestScore] = useState(() => getBestScore(module));
  const [bestTime, setBestTime] = useState<number | null>(() => getBestTime(module));

  const mountedRef = useRef(true);
  const requestIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const mismatchTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const cardsRef = useRef<PairMatchingCard[]>([]);
  const selectedIdRef = useRef<string | null>(null);
  const matchedIdsRef = useRef<string[]>([]);
  const mismatchIdsRef = useRef<string[]>([]);
  const scoreRef = useRef(0);
  const comboRef = useRef(1);
  const errorsRef = useRef(0);
  const totalPairsRef = useRef(PAIRS_PER_BOARD);
  const startTimeRef = useRef<number | null>(null);

  const reportAnswer = useCallback(
    (wordId: number, isCorrect: boolean) => {
      void authorizedFetch(API.learning.answer(module, wordId), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'flashcard', is_correct: isCorrect }),
      })
        .then((response) => {
          if (!response.ok) {
            console.error(
              `Pair Matching answer request failed for ${module}/${wordId} with status ${response.status}`,
            );
          }
        })
        .catch((error: unknown) => {
          console.error(`Pair Matching answer request failed for ${module}/${wordId}:`, error);
        });
    },
    [module],
  );

  const clearMismatchTimers = useCallback(() => {
    for (const timer of mismatchTimersRef.current.values()) {
      clearTimeout(timer);
    }
    mismatchTimersRef.current.clear();
  }, []);

  const loadSession = useCallback(async () => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    clearMismatchTimers();

    try {
      const response = await authorizedFetch(
        API.learning.session(module, PAIRS_PER_BOARD, undefined, 'studied'),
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

      const nextCards = fisherYatesShuffle(buildCards(data, module));
      if (nextCards.length === 0) {
        throw new Error('Session returned no usable pairs');
      }

      const nextPairCount = Math.floor(nextCards.length / 2);
      cardsRef.current = nextCards;
      selectedIdRef.current = null;
      matchedIdsRef.current = [];
      mismatchIdsRef.current = [];
      scoreRef.current = 0;
      comboRef.current = 1;
      errorsRef.current = 0;
      totalPairsRef.current = nextPairCount;

      setCards(nextCards);
      setSelectedId(null);
      setMatchedIds([]);
      setMismatchIds([]);
      setScore(0);
      setCombo(1);
      setErrors(0);
      setElapsedMs(0);
      setTotalPairs(nextPairCount);
      setBestScore(getBestScore(module));
      setBestTime(getBestTime(module));
      startTimeRef.current = performance.now();
      setStatus('playing');
    } catch (error) {
      if (controller.signal.aborted || !mountedRef.current || requestId !== requestIdRef.current) {
        return;
      }
      console.error(`Error fetching ${module} session for Pair Matching:`, error);
      cardsRef.current = [];
      setCards([]);
      setStatus('error');
    }
  }, [clearMismatchTimers, module]);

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
      clearMismatchTimers();
    };
  }, [clearMismatchTimers]);

  useEffect(() => {
    if (status !== 'playing') return;

    const intervalId = setInterval(() => {
      if (!mountedRef.current) return;
      const startedAt = startTimeRef.current;
      if (startedAt === null) return;
      setElapsedMs(Math.max(0, performance.now() - startedAt));
    }, STOPWATCH_TICK_MS);

    return () => clearInterval(intervalId);
  }, [status]);

  const selectCard = useCallback(
    (cardId: string) => {
      if (status !== 'playing') return;
      if (matchedIdsRef.current.includes(cardId)) return;
      if (mismatchIdsRef.current.includes(cardId)) return;

      const currentSelectedId = selectedIdRef.current;
      if (currentSelectedId === null) {
        selectedIdRef.current = cardId;
        setSelectedId(cardId);
        return;
      }
      if (currentSelectedId === cardId) return;

      const firstCard = cardsRef.current.find((card) => card.id === currentSelectedId);
      const secondCard = cardsRef.current.find((card) => card.id === cardId);
      if (!firstCard || !secondCard) {
        selectedIdRef.current = null;
        setSelectedId(null);
        return;
      }

      if (firstCard.wordId === secondCard.wordId) {
        const nextMatchedIds = [...matchedIdsRef.current, firstCard.id, secondCard.id];
        matchedIdsRef.current = nextMatchedIds;
        setMatchedIds(nextMatchedIds);
        selectedIdRef.current = null;
        setSelectedId(null);

        const nextScore = scoreRef.current + POINTS_PER_MATCH * comboRef.current;
        scoreRef.current = nextScore;
        setScore(nextScore);
        comboRef.current += 1;
        setCombo(comboRef.current);

        reportAnswer(firstCard.wordId, true);

        const pairsMatched = Math.floor(nextMatchedIds.length / 2);
        if (pairsMatched >= totalPairsRef.current) {
          const startedAt = startTimeRef.current;
          const finalTimeMs =
            startedAt === null ? 0 : Math.max(0, Math.round(performance.now() - startedAt));
          startTimeRef.current = null;
          setElapsedMs(finalTimeMs);
          setStatus('cleared');

          const previousBestScore = getBestScore(module);
          if (nextScore > previousBestScore) {
            saveBestScore(module, nextScore);
            setBestScore(nextScore);
          } else {
            setBestScore(previousBestScore);
          }

          const previousBestTime = getBestTime(module);
          if (previousBestTime === null || finalTimeMs < previousBestTime) {
            saveBestTime(module, finalTimeMs);
            setBestTime(finalTimeMs);
          } else {
            setBestTime(previousBestTime);
          }
        }
        return;
      }

      errorsRef.current += 1;
      setErrors(errorsRef.current);
      comboRef.current = 1;
      setCombo(1);
      selectedIdRef.current = null;
      setSelectedId(null);

      const nextMismatchIds = [...mismatchIdsRef.current, firstCard.id, secondCard.id];
      mismatchIdsRef.current = nextMismatchIds;
      setMismatchIds(nextMismatchIds);
      reportAnswer(firstCard.wordId, false);

      const pairKey = `${firstCard.id}|${secondCard.id}`;
      const timer = setTimeout(() => {
        mismatchTimersRef.current.delete(pairKey);
        const remainingIds = mismatchIdsRef.current.filter(
          (id) => id !== firstCard.id && id !== secondCard.id,
        );
        mismatchIdsRef.current = remainingIds;
        if (mountedRef.current) setMismatchIds(remainingIds);
      }, MISMATCH_ANIMATION_MS);
      mismatchTimersRef.current.set(pairKey, timer);
    },
    [module, reportAnswer, status],
  );

  const restart = useCallback(() => {
    clearMismatchTimers();
    mismatchIdsRef.current = [];
    selectedIdRef.current = null;
    matchedIdsRef.current = [];
    cardsRef.current = [];
    scoreRef.current = 0;
    comboRef.current = 1;
    errorsRef.current = 0;
    startTimeRef.current = null;

    setCards([]);
    setSelectedId(null);
    setMatchedIds([]);
    setMismatchIds([]);
    setScore(0);
    setCombo(1);
    setErrors(0);
    setElapsedMs(0);
    setStatus('loading');
    void loadSession();
  }, [clearMismatchTimers, loadSession]);

  return {
    status,
    cards,
    selectedId,
    matchedIds,
    mismatchIds,
    score,
    combo,
    errors,
    elapsedMs,
    pairsMatched: Math.floor(matchedIds.length / 2),
    totalPairs,
    bestScore,
    bestTime,
    selectCard,
    restart,
  };
};
