export type StudyMode = 'flashcards' | 'speaking' | 'writing';
export type ViewState = 'selection' | 'study';

export interface SayingPage {
  id: number;
  pageNumber: number;
  subtitle: string;
}

export interface SayingData {
  saying: string;
  meaning: string;
  example: string;
}

export interface PageApiItem {
  id: number;
  page_number: number;
  subtitle: string;
}

export interface SayingApiItem {
  id: number;
  pages_id: number;
  saying: string;
  meaning: string;
  example: string;
}
