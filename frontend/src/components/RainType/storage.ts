import { getUserScope } from '../../utils/auth';
import { RAIN_TYPE_MODULES } from './constants';
import type { RainTypeModule } from './types';

const HIGH_SCORE_PREFIX = 'rainType:highScore:';

export const highScoreKey = (module: RainTypeModule): string =>
  `${HIGH_SCORE_PREFIX}${module}:${getUserScope()}`;

export const getHighScore = (module: RainTypeModule): number => {
  if (typeof window === 'undefined') return 0;

  try {
    const raw = window.localStorage.getItem(highScoreKey(module));
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
};

export const saveHighScore = (module: RainTypeModule, score: number): void => {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(highScoreKey(module), String(score));
  } catch {
    // Storage may be unavailable (private mode, quota, etc.). Ignore safely.
  }
};

export interface RainTypeHighScoreRecord {
  module: RainTypeModule;
  score: number;
}

export const getUserHighScores = (): RainTypeHighScoreRecord[] =>
  RAIN_TYPE_MODULES.map((module) => ({ module, score: getHighScore(module) })).filter(
    (record) => record.score > 0,
  );
