export type BossFightModule = 'verbs';

export type BossFightVerbType = 'irregular' | 'regular' | 'all';

export type BossFightStatus = 'loading' | 'playing' | 'victory' | 'defeat' | 'error';

export type BossPhaseIndex = 0 | 1 | 2;

export interface BossVerb {
  id: number;
  word: string;
  meaning: string;
  simplePast: string;
  pastPart: string;
}

export interface FailedVerb {
  id: number;
  word: string;
  meaning: string;
  simplePast: string;
  pastPart: string;
}
