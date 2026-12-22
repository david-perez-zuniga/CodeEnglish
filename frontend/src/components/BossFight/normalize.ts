const DIACRITICS_PATTERN = /[\u0300-\u036f]/g;
const WHITESPACE_PATTERN = /\s+/g;
const SEPARATOR_SPACING_PATTERN = /\s*[/,]\s*/g;
const TO_PREFIX_PATTERN = /^\(to\)\s*/;

/**
 * Normalizes text for comparison: trims, lowercases, strips diacritics and
 * collapses repeated whitespace.
 */
export const normalizeText = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(DIACRITICS_PATTERN, '')
    .replace(WHITESPACE_PATTERN, ' ')
    .trim();

/** Removes a leading "(to)" prefix, with or without the space: "(to) go" -> "go". */
export const stripToPrefix = (value: string): string =>
  normalizeText(value).replace(TO_PREFIX_PATTERN, '').trim();

/**
 * Canonical form used to compare alternative lists: spaces around "/" and ","
 * are removed and every separator becomes "/", so "was / were", "was, were" and
 * "was/were" compare equal.
 */
export const canonicalizeAnswer = (value: string): string =>
  normalizeText(value).replace(SEPARATOR_SPACING_PATTERN, '/');

/**
 * Builds every answer variant accepted for a word: the whole canonical string,
 * each "/" or "," alternative, and every variant both with and without the
 * "(to) " prefix.
 */
export const extractAcceptedAnswers = (answer: string): string[] => {
  const accepted = new Set<string>();

  const addVariant = (candidate: string) => {
    if (!candidate) return;
    accepted.add(candidate);
    const bare = stripToPrefix(candidate);
    if (bare) accepted.add(bare);
  };

  addVariant(canonicalizeAnswer(answer));
  for (const part of normalizeText(answer).split(/[/,]/)) {
    addVariant(canonicalizeAnswer(part));
  }

  return [...accepted];
};

export const isCorrectAnswer = (typed: string, answer: string): boolean => {
  const canonicalTyped = canonicalizeAnswer(typed);
  if (!canonicalTyped) return false;

  const accepted = extractAcceptedAnswers(answer);
  if (accepted.includes(canonicalTyped)) return true;

  const bare = stripToPrefix(canonicalTyped);
  return bare !== '' && accepted.includes(bare);
};
