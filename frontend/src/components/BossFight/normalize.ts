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
 * Alternatives may be separated by "/" or ",". The whole string is accepted
 * too, and any variant starting with "(to) " also accepts the bare form.
 */
export const extractAcceptedAnswers = (answer: string): string[] => {
  const accepted = new Set<string>();
  const normalized = normalizeText(answer);
  if (!normalized) return [];

  const addVariant = (candidate: string) => {
    if (!candidate) return;
    accepted.add(candidate);
    if (candidate.startsWith(TO_PREFIX)) {
      const withoutPrefix = candidate.slice(TO_PREFIX.length).trim();
      if (withoutPrefix) accepted.add(withoutPrefix);
    }
  };

  addVariant(normalized);
  for (const part of normalized.split(/[/,]/)) {
    addVariant(part.trim());
  }

  return [...accepted];
};

export const isCorrectAnswer = (typed: string, answer: string): boolean => {
  const normalizedTyped = normalizeText(typed);
  if (!normalizedTyped) return false;

  const accepted = extractAcceptedAnswers(answer);
  if (accepted.includes(normalizedTyped)) return true;

  if (normalizedTyped.startsWith(TO_PREFIX)) {
    const withoutPrefix = normalizedTyped.slice(TO_PREFIX.length).trim();
    if (withoutPrefix && accepted.includes(withoutPrefix)) return true;
  }

  return false;
};
