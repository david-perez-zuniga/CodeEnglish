import type { FreeProductionRules, GrammarTopic, SentenceKind } from './types';

export const KIND_LABELS: Record<SentenceKind, string> = {
  positive: 'Positive',
  negative: 'Negative',
  interrogative: 'Interrogative',
};

// Sustituciones de contracciones: acepta "don't" y "do not" por igual.
const CONTRACTIONS: Array<[RegExp, string]> = [
  [/\bcannot\b/g, 'can not'],
  [/\bcan't\b/g, 'can not'],
  [/\bwon't\b/g, 'will not'],
  [/\bshan't\b/g, 'shall not'],
  [/\b(\w+)n't\b/g, '$1 not'],
  [/\b(\w+)'re\b/g, '$1 are'],
  [/\b(\w+)'ve\b/g, '$1 have'],
  [/\b(\w+)'ll\b/g, '$1 will'],
  [/\b(\w+)'m\b/g, '$1 am'],
];

// Inglés: minúsculas, sin acentos, sin puntuación, espacios colapsados y
// contracciones expandidas (don't -> do not, isn't -> is not, won't -> will not).
export const normalizeEnglish = (value: string): string => {
  let text = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘`]/g, "'")
    .toLowerCase()
    .replace(/[.,!?;:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  for (const [pattern, replacement] of CONTRACTIONS) {
    text = text.replace(pattern, replacement);
  }
  return text.replace(/\s+/g, ' ').trim();
};

// Español: minúsculas, sin acentos y sin signos de puntuación.
export const normalizeSpanish = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘`]/g, "'")
    .toLowerCase()
    .replace(/[.,;:!?¡¿"'()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// Nivel 2: la traducción al inglés coincide con alguna respuesta aceptada.
export const validateEnglishTranslation = (input: string, answers: string[]): boolean => {
  const normalized = normalizeEnglish(input);
  if (normalized === '') return false;
  return answers.some((answer) => normalizeEnglish(answer) === normalized);
};

// Nivel 3: el sentido clave en español contiene todas las palabras requeridas.
export const validateSpanishMeaning = (input: string, keywords: string[]): boolean => {
  const normalized = normalizeSpanish(input);
  if (normalized === '') return false;
  if (keywords.length === 0) return true;
  return keywords.every((keyword) => normalized.includes(normalizeSpanish(keyword)));
};

export interface FreeProductionInput {
  positive: string;
  negative: string;
  interrogative: string;
}

export interface SentenceValidation {
  kind: SentenceKind;
  label: string;
  ok: boolean;
  errors: string[];
}

export interface FreeProductionResult {
  ok: boolean;
  sentences: SentenceValidation[];
  errors: string[];
}

const AUXILIARY_WORDS = new Set([
  'i',
  'am',
  'is',
  'are',
  'was',
  'were',
  'be',
  'been',
  'being',
  'do',
  'does',
  'did',
  'have',
  'has',
  'had',
  'will',
  'would',
  'can',
  'could',
  'should',
  'must',
  'shall',
  'not',
  'no',
  'never',
  'to',
  'going',
  'gonna',
  'if',
]);

const QUESTION_WORDS = new Set(['what', 'where', 'when', 'why', 'how', 'who', 'which']);

const NEGATION_PATTERN = /\b(not|never)\b|n't\b/i;

export const countWords = (sentence: string): number =>
  sentence
    .trim()
    .split(/\s+/)
    .filter((word) => /[a-z0-9]/i.test(word)).length;

const stem = (word: string): string => {
  let result = word.replace(/'s$/, '').replace(/'/g, '').replace(/n't$/, '');
  if (result.length > 3 && result.endsWith('ies')) {
    result = `${result.slice(0, -3)}y`;
  } else if (result.length > 3 && (result.endsWith('es') || result.endsWith('ed'))) {
    result = result.slice(0, -2);
  } else if (result.length > 3 && result.endsWith('ing')) {
    result = result.slice(0, -3);
  } else if (result.length > 2 && result.endsWith('s') && !result.endsWith('ss')) {
    result = result.slice(0, -1);
  }
  return result;
};

// Firma de patrón: palabras de contenido (sin auxiliares, negaciones ni
// palabras interrogativas) normalizadas con un stem simple. Dos oraciones con
// la misma firma son variaciones robóticas del mismo patrón.
export const patternSignature = (sentence: string): string => {
  const words = normalizeEnglish(sentence)
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .filter((word) => !AUXILIARY_WORDS.has(word) && !QUESTION_WORDS.has(word))
    .map(stem)
    .filter((word) => word.length > 0);
  return Array.from(new Set(words)).sort().join(' ');
};

const normalizeSentenceKey = (sentence: string): string => normalizeEnglish(sentence);

export const validateFreeProduction = (
  rules: FreeProductionRules,
  input: FreeProductionInput,
): FreeProductionResult => {
  const kinds: SentenceKind[] = ['positive', 'negative', 'interrogative'];
  const sentences: SentenceValidation[] = kinds.map((kind) => ({
    kind,
    label: KIND_LABELS[kind],
    ok: true,
    errors: [],
  }));
  const pushError = (sentence: SentenceValidation, message: string): void => {
    if (!sentence.errors.includes(message)) {
      sentence.errors.push(message);
    }
  };

  for (const sentence of sentences) {
    const raw = input[sentence.kind] ?? '';
    const trimmed = raw.trim();

    if (trimmed === '') {
      pushError(sentence, 'write a sentence.');
      continue;
    }

    const words = countWords(trimmed);
    if (words < rules.minWords) {
      pushError(
        sentence,
        `needs at least ${rules.minWords} words (you wrote ${words}).`,
      );
    }

    const endsWithQuestion = /\?\s*$/.test(trimmed);
    const hasNegation = NEGATION_PATTERN.test(trimmed);

    if (sentence.kind === 'positive') {
      if (hasNegation) {
        pushError(sentence, 'must be affirmative: remove not / never.');
      }
      if (endsWithQuestion) {
        pushError(sentence, 'must be a statement, not a question (remove the ?).');
      }
    } else if (sentence.kind === 'negative') {
      if (!hasNegation) {
        pushError(
          sentence,
          "missing negation: use don't / doesn't / didn't / isn't / won't / not.",
        );
      }
      if (endsWithQuestion) {
        pushError(sentence, 'must be a statement, not a question (remove the ?).');
      }
    } else {
      if (!endsWithQuestion) {
        pushError(sentence, 'must end with a question mark (?).');
      }
    }

    for (const rule of rules[sentence.kind]) {
      if (!rule.pattern.test(trimmed)) {
        pushError(sentence, rule.message);
      }
    }
  }

  // Las tres oraciones deben ser distintas y no repetir el mismo patrón.
  for (let i = 0; i < sentences.length; i += 1) {
    for (let j = i + 1; j < sentences.length; j += 1) {
      const first = sentences[i];
      const second = sentences[j];
      const firstText = (input[first.kind] ?? '').trim();
      const secondText = (input[second.kind] ?? '').trim();
      if (firstText === '' || secondText === '') continue;

      if (normalizeSentenceKey(firstText) === normalizeSentenceKey(secondText)) {
        pushError(second, `repeats the ${first.label} sentence; write a different sentence.`);
        continue;
      }

      const firstSignature = patternSignature(firstText);
      const secondSignature = patternSignature(secondText);
      if (firstSignature !== '' && firstSignature === secondSignature) {
        pushError(
          second,
          `uses the same pattern as the ${first.label} sentence; change the subject and the verb.`,
        );
      }
    }
  }

  for (const sentence of sentences) {
    sentence.ok = sentence.errors.length === 0;
  }
  const errors = sentences.flatMap((sentence) =>
    sentence.errors.map((error) => `${sentence.label}: ${error}`),
  );
  return { ok: errors.length === 0, sentences, errors };
};

export const getFreeProductionRules = (topic: GrammarTopic): FreeProductionRules =>
  topic.freeProduction;
