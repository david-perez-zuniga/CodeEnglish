export type StudyMode = 'flashcards' | 'speaking' | 'writing';
export type ViewState = 'selection' | 'study';

export interface CountryPage {
  id: number;
  pageNumber: number;
  subtitle: string;
}

export interface CountryData {
  id: number;
  country: string;
  adjective: string;
  person: string;
}

export interface PageApiItem {
  id: number;
  page_number: number;
  subtitle: string;
}

export interface CountryApiItem {
  id: number;
  pages_id: number;
  country: string;
  adjective: string;
  person: string;
}
