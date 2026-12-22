import type { Word } from './types';

// Títulos conocidos por número de página del libro; el resto usa "Page N".
export const PAGE_TITLES: Record<number, string> = {
  26: 'House & Furniture',
  27: 'Family',
  28: 'Body & Organs',
  29: 'Animals',
};

export const pageTitle = (pageNumber: number) => PAGE_TITLES[pageNumber] ?? `Page ${pageNumber}`;

export const mockWords: Word[] = [
  { id: 1, word: 'Algorithm', translation: 'Algoritmo', example: 'The algorithm processes data efficiently.' },
  { id: 2, word: 'Database', translation: 'Base de datos', example: 'The database stores all user information.' },
  { id: 3, word: 'Function', translation: 'Función', example: 'This function returns a boolean value.' },
  { id: 4, word: 'Variable', translation: 'Variable', example: 'Declare a variable before using it.' },
];

export const STUDY_MODES = ['flashcards', 'speaking', 'writing'] as const;