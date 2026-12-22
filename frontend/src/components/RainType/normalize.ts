const DIACRITICS_PATTERN = /[\u0300-\u036f]/g;
const WHITESPACE_PATTERN = /\s+/g;
const TO_PREFIX = '(to) ';

/**
 * Normalizes an answer for comparison:
 * - trims and lowercases
 * - removes accents/diacritics
 * - collapses repeated whitespace
 */
export const normalizeText = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(DIACRITICS_PATTERN, '')
    .replace(WHITESPACE_PATTERN, ' ')
    .trim();

/**
 * Builds every answer variant accepted for a word.
 * Alternatives may be separated by "/" or ",". If an alternative starts with
 * "(to) ", both the prefixed form and the bare infinitive are accepted.
 */
export const extractAcceptedAnswers = (answer: string): string[] => {
  const accepted = new Set<string>();

  for (const part of answer.split(/[/,]/)) {
    const normalized = normalizeText(part);
    if (!normalized) continue;

    accepted.add(normalized);

    if (normalized.startsWith(TO_PREFIX)) {
      const withoutPrefix = normalized.slice(TO_PREFIX.length).trim();
      if (withoutPrefix) accepted.add(withoutPrefix);
    }
  }

  return [...accepted];
};

export const isCorrectAnswer = (typed: string, answer: string): boolean => {
  const normalizedTyped = normalizeText(typed);
  if (!normalizedTyped) return false;
  return extractAcceptedAnswers(answer).includes(normalizedTyped);
};

export const startsWithTyped = (typed: string, answer: string): boolean => {
  const normalizedTyped = normalizeText(typed);
  if (!normalizedTyped) return false;
  return extractAcceptedAnswers(answer).some((accepted) => accepted.startsWith(normalizedTyped));
};
