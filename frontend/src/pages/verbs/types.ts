export type StudyMode = 'flashcards' | 'speaking' | 'writing';
export type ViewState = 'selection' | 'study';

export interface VerbPage {
  id: number;
  pageNumber: number;
  subtitle: string;
  isIrregular?: boolean;
  verbs: VerbData[];
}

export interface VerbData {
  base: string;
  pastSimple: string;
  pastParticiple: string;
  spanish: string;
}

export interface VerbPageApiItem {
  id: number;
  page_number: number;
  subtitle: string;
}

export interface VerbApiItem {
  id: number;
  pages_id: number;
  base_form: string;
  meaning: string;
  present: string;
  simple_past: string;
  present_part: string;
  past_part: string;
}
