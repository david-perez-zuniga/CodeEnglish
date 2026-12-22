export interface ModuleProgress {
  total_words: number;
  new_count: number;
  learning_count: number;
  mastered_count: number;
  mastered_percentage: number;
  learning_percentage: number;
}

export interface LearningWord {
  id: number;
  word: string;
  meaning: string;
  extra?: Record<string, string>;
  page_number: number;
  mastery_level: number;
  attempts: number;
  last_reviewed_at: string | null;
}

export type LearningModuleName = 'vocabulary' | 'verbs' | 'synonyms' | 'sayings' | 'countries' | 'idioms';
