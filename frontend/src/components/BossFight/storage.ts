import type { BossFightModule } from './types';

const HIGH_SCORE_PREFIX = 'bossFight:highScore:';

export const highScoreKey = (module: BossFightModule): string =>
  `${HIGH_SCORE_PREFIX}${module}`;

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
