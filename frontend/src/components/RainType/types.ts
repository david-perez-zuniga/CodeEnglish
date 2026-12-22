export type RainTypeModule = 'vocabulary' | 'verbs' | 'synonyms' | 'sayings' | 'countries';

export type RainTypeDifficulty = 'chill' | 'normal' | 'hard';

export type RainTypeStatus = 'loading' | 'playing' | 'gameover' | 'cleared' | 'error';

export interface VisibleWord {
  instanceId: number;
  wordId: number;
  spanish: string;
  english: string;
  x: number;
  y: number;
  destroyed: boolean;
}

export interface RainTypeHud {
  score: number;
  lives: number;
  combo: number;
  correct: number;
  failed: number;
  total: number;
}
