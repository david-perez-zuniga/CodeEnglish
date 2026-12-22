export type StudyMode = 'flashcards' | 'writing';
export type ViewState = 'entry' | 'study' | 'summary';

export interface Word {
  id: number;
  word: string;
  translation: string;
}
