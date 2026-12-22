import type { RainTypeDifficulty, RainTypeModule } from './types';

export const RAIN_TYPE_MODULES: RainTypeModule[] = [
  'vocabulary',
  'verbs',
  'synonyms',
  'sayings',
  'countries',
];

export const MODULE_LABELS: Record<RainTypeModule, string> = {
  vocabulary: 'Vocabulary',
  verbs: 'Regular & Irregular Verbs',
  synonyms: 'Synonyms',
  sayings: 'Sayings',
  countries: 'Countries',
};

export const RAIN_TYPE_DIFFICULTIES: RainTypeDifficulty[] = ['chill', 'normal', 'hard'];

export const DIFFICULTY_LABELS: Record<RainTypeDifficulty, string> = {
  chill: 'Chill',
  normal: 'Normal',
  hard: 'Hard',
};
