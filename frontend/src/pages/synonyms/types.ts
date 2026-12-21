export type StudyMode = 'flashcards' | 'speaking' | 'writing';
export type ViewState = 'selection' | 'study';

export interface SynonymPage {
  id: number;
  pageNumber: number;
  subtitle: string;
}

export interface SynonymData {
  word: string;
  synonym: string;
}

export interface PageApiItem {
  id: number;
  page_number: number;
  subtitle: string;
}

export interface SynonymApiItem {
  id: number;
  pages_id: number;
  word: string;
  synonym: string;
}
