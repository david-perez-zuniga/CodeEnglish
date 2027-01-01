import type { LearningModuleName } from '../../types/learning';
import { getUserScope } from '../../utils/auth';

export type RoadmapStepKind = 'module' | 'comingSoon' | 'challenge' | 'grammar';
export type RoadmapVerbType = 'regular' | 'irregular';

export interface RoadmapStep {
  id: number;
  title: string;
  description: string;
  kind: RoadmapStepKind;
  module?: LearningModuleName;
  verbType?: RoadmapVerbType;
  targetPath?: string;
}

export interface RoadmapPhase {
  id: number;
  title: string;
  subtitle: string;
  steps: RoadmapStep[];
}

// Clave base del roadmap; el progreso real se guarda por usuario con
// getRoadmapStorageKey() para que cada cuenta tenga su propio recorrido.
export const ROADMAP_STORAGE_KEY = 'codeenglish_roadmap_progress';

export const getRoadmapStorageKey = (): string =>
  `${ROADMAP_STORAGE_KEY}:${getUserScope()}`;

// Cada paso del roadmap evalúa 15 palabras y exige >= 80% (12 aciertos).
export const SESSION_SIZE = 15;
export const PASS_RATIO = 0.8;
export const PASS_MIN_CORRECT = Math.ceil(PASS_RATIO * SESSION_SIZE);

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    id: 1,
    title: 'Foundations',
    subtitle: 'Build the base: everyday words and places.',
    steps: [
      {
        id: 1,
        title: 'Vocabulary',
        description: 'Core words to build your foundation.',
        kind: 'module',
        module: 'vocabulary',
      },
      {
        id: 2,
        title: 'Countries & Nationalities',
        description: 'Countries, origins and nationalities.',
        kind: 'module',
        module: 'countries',
      },
    ],
  },
  {
    id: 2,
    title: 'Action',
    subtitle: 'Move into verbs and sentence building.',
    steps: [
      {
        id: 3,
        title: 'Regular Verbs',
        description: 'Regular verbs: base form, simple past and past participle.',
        kind: 'module',
        module: 'verbs',
        verbType: 'regular',
      },
      {
        id: 4,
        title: 'Irregular Verbs',
        description: 'Irregular verbs: base form, simple past and past participle.',
        kind: 'module',
        module: 'verbs',
        verbType: 'irregular',
      },
      {
        id: 5,
        title: 'Grammar',
        description: 'Grammar patterns step by step: syntax cards, translations and free production.',
        kind: 'grammar',
        targetPath: '/dashboard/grammar',
      },
    ],
  },
  {
    id: 3,
    title: 'Connection',
    subtitle: 'Connect ideas with synonyms, sayings and idioms.',
    steps: [
      {
        id: 6,
        title: 'Synonyms',
        description: 'Word alternatives and their nuances.',
        kind: 'module',
        module: 'synonyms',
      },
      {
        id: 7,
        title: 'Sayings',
        description: 'Popular sayings and proverbs with their meaning.',
        kind: 'module',
        module: 'sayings',
      },
      {
        id: 8,
        title: 'Idioms',
        description: 'Common idiomatic expressions and what they really mean.',
        kind: 'module',
        module: 'idioms',
      },
    ],
  },
  {
    id: 4,
    title: 'Production',
    subtitle: 'Put everything together under pressure.',
    steps: [
      {
        id: 9,
        title: 'Mixed Review / Boss Challenge',
        description: 'Face the arcade challenge with everything you have learned.',
        kind: 'challenge',
        targetPath: '/dashboard/games',
      },
    ],
  },
];

export const ROADMAP_STEPS: RoadmapStep[] = ROADMAP_PHASES.flatMap((phase) => phase.steps);
