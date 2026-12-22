import type { PairMatchingModule } from './types';

export const PAIR_MATCHING_MODULES: PairMatchingModule[] = [
  'synonyms',
  'countries',
  'vocabulary',
  'verbs',
  'sayings',
];

export const PAIR_MATCHING_MODULE_LABELS: Record<PairMatchingModule, string> = {
  vocabulary: 'Vocabulary',
  verbs: 'Regular & Irregular Verbs',
  synonyms: 'Synonyms',
  sayings: 'Sayings',
  countries: 'Countries & Nationalities',
};

export const PAIRS_PER_BOARD = 8;
