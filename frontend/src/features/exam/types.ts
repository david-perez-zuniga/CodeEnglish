export type ExamModule = 'vocabulary' | 'verbs' | 'synonyms' | 'sayings' | 'countries' | 'grammar';

export type ExamQuestionKind = 'multiple_choice' | 'writing' | 'conjugation' | 'saying_meaning';

export interface ExamField {
  key: string;
  label: string;
  answers: string[];
}

export interface ExamQuestion {
  number: number;
  block: number;
  module: ExamModule;
  kind: ExamQuestionKind;
  prompt: string;
  prompt_label: string;
  options?: string[];
  answers?: string[];
  fields?: ExamField[];
  correct_display: string;
}

export interface ExamSection {
  block: number;
  title: string;
  description: string;
  questions: number;
}

export interface ExamResponse {
  total: number;
  pass_score: number;
  sections: ExamSection[];
  questions: ExamQuestion[];
}

export type UserAnswer =
  | { kind: 'multiple_choice'; option: string }
  | { kind: 'text'; text: string }
  | { kind: 'conjugation'; fields: Record<string, string> };

export interface ModuleResult {
  module: string;
  label: string;
  correct: number;
  total: number;
  percentage: number;
  weak: boolean;
}

export interface FailedQuestion {
  question: ExamQuestion;
  userDisplay: string;
}

export interface ExamResult {
  total: number;
  correct: number;
  passScore: number;
  percentage: number;
  approved: boolean;
  modules: ModuleResult[];
  correctAnswers: FailedQuestion[];
  failed: FailedQuestion[];
}
