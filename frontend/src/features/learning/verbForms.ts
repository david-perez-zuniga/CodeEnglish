import type { LearningWord } from '../../types/learning';

export type VerbFieldKey = 'base_form' | 'simple_past' | 'past_part' | 'present_part';

export interface VerbFormField {
  key: VerbFieldKey;
  label: string;
  expected: string;
}

// Normaliza una forma verbal: minúsculas, sin espacios extra, sin prefijo
// "(to) " y con separadores de alternativas homogéneos ("was/were" -> "was / were").
export const normalizeVerbForm = (value: string): string =>
  value
    .replace(/[’‘`]/g, "'")
    .trim()
    .toLowerCase()
    .replace(/^\(to\)\s*/i, '')
    .replace(/\s*\/\s*/g, ' / ')
    .replace(/\s*,\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();

// Alternativas aceptadas: la cadena completa ("was / were") y cada forma
// separada por "/" o "," ("was", "were").
export const verbFormAlternatives = (expected: string): string[] => {
  const whole = normalizeVerbForm(expected);
  const parts = expected
    .split(/[/,]/)
    .map((part) => normalizeVerbForm(part))
    .filter((part) => part !== '');
  return Array.from(new Set([whole, ...parts].filter((part) => part !== '')));
};

export const isVerbFormCorrect = (input: string, expected: string): boolean => {
  const normalized = normalizeVerbForm(input);
  if (normalized === '' || normalizeVerbForm(expected) === '') return false;
  return verbFormAlternatives(expected).includes(normalized);
};

// Campos que se piden en el Practice Gate de verbos: Base Form, Simple Past,
// Past Participle y, en verbos irregulares, Present Participle si el dato existe.
export const buildVerbFields = (
  word: LearningWord,
  verbType?: 'regular' | 'irregular',
): VerbFormField[] => {
  const extra = word.extra ?? {};
  const fields: VerbFormField[] = [
    { key: 'base_form', label: 'Base Form', expected: word.word },
  ];
  if ((extra.simple_past ?? '').trim() !== '') {
    fields.push({ key: 'simple_past', label: 'Simple Past', expected: extra.simple_past });
  }
  if ((extra.past_part ?? '').trim() !== '') {
    fields.push({ key: 'past_part', label: 'Past Participle', expected: extra.past_part });
  }
  if (verbType === 'irregular' && (extra.present_part ?? '').trim() !== '') {
    fields.push({
      key: 'present_part',
      label: 'Present Participle (-ing)',
      expected: extra.present_part,
    });
  }
  return fields;
};
