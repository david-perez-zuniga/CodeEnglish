export type PairMatchingModule = 'vocabulary' | 'verbs' | 'synonyms' | 'sayings' | 'countries';

export type PairMatchingStatus = 'loading' | 'playing' | 'cleared' | 'error';

export interface PairMatchingCard {
  id: string;
  wordId: number;
  side: 'word' | 'meaning';
  text: string;
  hint?: string;
}
