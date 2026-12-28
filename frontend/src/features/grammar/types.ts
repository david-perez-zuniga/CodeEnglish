export type GrammarDifficulty = 'basic' | 'intermediate' | 'advanced';

export type SentenceKind = 'positive' | 'negative' | 'interrogative';

export interface GrammarExample {
  en: string;
  es: string;
}

export interface GrammarSyntaxCard {
  kind: SentenceKind;
  label: string;
  usage: string;
  keyRule: string;
  formula: string;
  examples: GrammarExample[];
}

export interface EsEnItem {
  id: string;
  es: string;
  answers: string[];
}

export interface EnEsItem {
  id: string;
  en: string;
  reference: string;
  keywords: string[];
}

export interface MarkerRule {
  pattern: RegExp;
  message: string;
}

export interface FreeProductionRules {
  minWords: number;
  positive: MarkerRule[];
  negative: MarkerRule[];
  interrogative: MarkerRule[];
}

export interface GrammarTopic {
  id: string;
  title: string;
  subtitle: string;
  difficulty: GrammarDifficulty;
  cards: GrammarSyntaxCard[];
  esEn: EsEnItem[];
  enEs: EnEsItem[];
  freeProduction: FreeProductionRules;
}

export interface GrammarDifficultyInfo {
  id: GrammarDifficulty;
  label: string;
  subtitle: string;
}

export const GRAMMAR_DIFFICULTIES: GrammarDifficultyInfo[] = [
  {
    id: 'basic',
    label: 'Basic',
    subtitle: 'Essential tenses: present, past, perfect and future.',
  },
  {
    id: 'intermediate',
    label: 'Intermediate',
    subtitle: 'Modal verbs, countable/uncountable nouns and prepositions.',
  },
  {
    id: 'advanced',
    label: 'Advanced',
    subtitle: 'Conditionals, passive voice and phrasal verbs.',
  },
];

export const GRAMMAR_LEVEL_NAMES: Record<number, string> = {
  1: 'Syntax cards',
  2: 'Translate ES → EN',
  3: 'Translate EN → ES',
  4: 'Free production',
};
