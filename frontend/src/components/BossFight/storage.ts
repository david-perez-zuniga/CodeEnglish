import { getUserScope } from '../../utils/auth';
import { BOSS_FIGHT_MODULES } from './constants';
import type { BossFightModule } from './types';

const HIGH_SCORE_PREFIX = 'bossFight:highScore:';

export const highScoreKey = (module: BossFightModule): string =>
  `${HIGH_SCORE_PREFIX}${module}:${getUserScope()}`;

export const getHighScore = (module: BossFightModule): number => {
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

export const saveHighScore = (module: BossFightModule, score: number): void => {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(highScoreKey(module), String(score));
  } catch {
    // Storage may be unavailable (private mode, quota, etc.). Ignore safely.
  }
};

export interface BossFightHighScoreRecord {
  module: BossFightModule;
  highScore: number;
}

export const getUserHighScores = (): BossFightHighScoreRecord[] =>
  BOSS_FIGHT_MODULES.map((module) => ({ module, highScore: getHighScore(module) })).filter(
    (record) => record.highScore > 0,
  );
