import type { BossFightModule, BossFightVerbType, BossPhaseIndex, BossVerb } from './types';

export const BOSS_FIGHT_MODULES: BossFightModule[] = ['verbs'];

export const BOSS_FIGHT_MODULE_LABELS: Record<BossFightModule, string> = {
  verbs: 'Regular & Irregular Verbs',
};

export const BOSS_FIGHT_VERB_TYPES: BossFightVerbType[] = ['irregular', 'regular', 'all'];

export const BOSS_FIGHT_VERB_TYPE_LABELS: Record<BossFightVerbType, string> = {
  irregular: 'Irregular Verbs',
  regular: 'Regular Verbs',
  all: 'All Verbs',
};

export const BOSS_NAME = 'Irregular Overlord';

export const SESSION_SIZE = 10;

export const PHASE_COUNT = 3;

export const INITIAL_LIVES = 3;

export const PHASE_LABELS = ['Base', 'Past', 'Participle'] as const;

export const PHASE_PROMPTS: Record<BossPhaseIndex, string> = {
  0: 'Type the base form of the verb',
  1: 'Type the Simple Past',
  2: 'Type the Past Participle',
};

export const getPhaseAnswer = (verb: BossVerb, phase: BossPhaseIndex): string => {
  if (phase === 0) return verb.word;
  if (phase === 1) return verb.simplePast;
  return verb.pastPart;
};
