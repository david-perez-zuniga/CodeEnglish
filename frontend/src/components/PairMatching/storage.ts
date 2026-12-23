import { getUserScope } from '../../utils/auth';
import { PAIR_MATCHING_MODULES } from './constants';
import type { PairMatchingModule } from './types';

const BEST_SCORE_PREFIX = 'pairMatching:bestScore:';
const BEST_TIME_PREFIX = 'pairMatching:bestTime:';

export const bestScoreKey = (module: PairMatchingModule): string =>
  `${BEST_SCORE_PREFIX}${module}:${getUserScope()}`;

export const bestTimeKey = (module: PairMatchingModule): string =>
  `${BEST_TIME_PREFIX}${module}:${getUserScope()}`;

export const getBestScore = (module: PairMatchingModule): number => {
  if (typeof window === 'undefined') return 0;

  try {
    const raw = window.localStorage.getItem(bestScoreKey(module));
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
};

export const saveBestScore = (module: PairMatchingModule, score: number): void => {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(bestScoreKey(module), String(score));
  } catch {
    // Storage may be unavailable (private mode, quota, etc.). Ignore safely.
  }
};

export const getBestTime = (module: PairMatchingModule): number | null => {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(bestTimeKey(module));
    if (!raw) return null;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
};

export const saveBestTime = (module: PairMatchingModule, timeMs: number): void => {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(bestTimeKey(module), String(Math.max(0, Math.round(timeMs))));
  } catch {
    // Storage may be unavailable (private mode, quota, etc.). Ignore safely.
  }
};

export interface PairMatchingRecord {
  module: PairMatchingModule;
  bestScore: number;
  bestTime: number | null;
}

export const getUserRecords = (): PairMatchingRecord[] =>
  PAIR_MATCHING_MODULES.map((module) => ({
    module,
    bestScore: getBestScore(module),
    bestTime: getBestTime(module),
  })).filter((record) => record.bestScore > 0 || record.bestTime !== null);
