import type { MarkerRule } from '../types';

// Reglas de marcadores reutilizadas por los temas de producción libre.

export const NOT_NEGATIVE: MarkerRule = {
  pattern: /^(?!.*\b(not|never)\b)(?!.*n't\b).+$/i,
  message: 'must be affirmative: do not use not / never.',
};

export const NOT_QUESTION: MarkerRule = {
  pattern: /^[^?]+[.!]?$/,
  message: 'the positive sentence must not end with a question mark (?).',
};

export const HAS_NEGATION: MarkerRule = {
  pattern: /\b(not|never)\b|n't\b/i,
  message: "must be negative: use not / never or a contraction (don't, doesn't, isn't, won't...).",
};

export const ENDS_QUESTION: MarkerRule = {
  pattern: /\?\s*$/,
  message: 'the interrogative sentence must end with a question mark (?).',
};

export const NEGATIVE_NOT_QUESTION: MarkerRule = {
  pattern: /^[^?]+$/,
  message: 'the negative sentence must be a statement, not a question (remove the ?).',
};
