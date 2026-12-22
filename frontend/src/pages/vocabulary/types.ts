export type StudyMode = 'flashcards' | 'speaking' | 'writing';
export type ViewState = 'selection' | 'study';

export interface Word {
  id: number;
  word: string;
  translation: string;
  example: string;
}

export interface Page {
  id: number;
  num: number;
  title: string;
  desc: string;
}

export interface StudySessionResult {
  total: number;
  correct: number;
  incorrect: number;
  mode: StudyMode;
}
export interface PageApiItem {
  id: number;
  page_number: number;
  subtitle: string;
}

export interface VocabularyApiItem {
  id: number;
  word: string;
  meaning: string;
}
