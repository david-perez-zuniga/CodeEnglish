import type {
  ExamQuestion,
  ExamResponse,
  ExamResult,
  FailedQuestion,
  ModuleResult,
  UserAnswer,
} from './types';

export const PASS_RATIO = 0.8;

const MODULE_ORDER = [
  'vocabulary',
  'verbs',
  'synonyms',
  'sayings',
  'countries',
  'grammar',
] as const;

const MODULE_LABELS: Record<string, string> = {
  vocabulary: 'Vocabulary',
  verbs: 'Verbs',
  synonyms: 'Synonyms',
  sayings: 'Sayings',
  countries: 'Countries',
  grammar: 'Grammar',
};

export const getModuleLabel = (module: string): string => MODULE_LABELS[module] ?? module;

// Normaliza tanto la respuesta del usuario como las respuestas aceptadas:
// minúsculas, sin diacríticos, sin espacios sobrantes y sin un "(to)" inicial.
export const normalizeAnswer = (value: string): string => {
  const normalized = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
  return normalized.replace(/^\(to\)\s*/, '').trim().replace(/\s+/g, ' ');
};

const matchesAnyAccepted = (value: string, answers: string[] | undefined): boolean => {
  const normalized = normalizeAnswer(value);
  if (normalized === '') return false;
  return (answers ?? []).some((answer) => {
    const expected = normalizeAnswer(answer);
    return expected !== '' && expected === normalized;
  });
};

export const isAnswerCorrect = (
  question: ExamQuestion,
  answer: UserAnswer | undefined,
): boolean => {
  if (!answer) return false;

  switch (question.kind) {
    case 'multiple_choice': {
      if (answer.kind !== 'multiple_choice') return false;
      const expected = normalizeAnswer(question.answers?.[0] ?? '');
      return expected !== '' && normalizeAnswer(answer.option) === expected;
    }
    case 'writing':
    case 'saying_meaning': {
      if (answer.kind !== 'text') return false;
      return matchesAnyAccepted(answer.text, question.answers);
    }
    case 'conjugation': {
      if (answer.kind !== 'conjugation') return false;
      const fields = question.fields ?? [];
      if (fields.length === 0) return false;
      return fields.every((field) =>
        matchesAnyAccepted(answer.fields[field.key] ?? '', field.answers),
      );
    }
    default:
      return false;
  }
};

export const formatUserAnswer = (
  question: ExamQuestion,
  answer: UserAnswer | undefined,
): string => {
  if (!answer) return 'No answer';

  if (question.kind === 'multiple_choice') {
    if (answer.kind !== 'multiple_choice') return 'No answer';
    const option = answer.option.trim();
    return option === '' ? 'No answer' : option;
  }

  if (question.kind === 'conjugation') {
    if (answer.kind !== 'conjugation') return 'No answer';
    const fields = question.fields ?? [];
    if (fields.length === 0) return 'No answer';
    const hasAnyValue = fields.some((field) => (answer.fields[field.key] ?? '').trim() !== '');
    if (!hasAnyValue) return 'No answer';
    return fields
      .map((field) => {
        const value = (answer.fields[field.key] ?? '').trim();
        return `${field.label}: ${value === '' ? '—' : value}`;
      })
      .join(' · ');
  }

  if (answer.kind !== 'text') return 'No answer';
  const text = answer.text.trim();
  return text === '' ? 'No answer' : text;
};

export const gradeExam = (
  exam: ExamResponse,
  answers: Record<number, UserAnswer>,
): ExamResult => {
  const total = exam.questions.length;
  const moduleStats = new Map<string, { correct: number; total: number }>();
  const correctAnswers: FailedQuestion[] = [];
  const failed: FailedQuestion[] = [];
  let correctCount = 0;

  for (const question of exam.questions) {
    const answer = answers[question.number];
    const isCorrect = isAnswerCorrect(question, answer);

    if (isCorrect) correctCount += 1;

    const stats = moduleStats.get(question.module) ?? { correct: 0, total: 0 };
    stats.total += 1;
    if (isCorrect) stats.correct += 1;
    moduleStats.set(question.module, stats);

    const entry: FailedQuestion = {
      question,
      userDisplay: formatUserAnswer(question, answer),
    };
    if (isCorrect) {
      correctAnswers.push(entry);
    } else {
      failed.push(entry);
    }
  }

  const orderedModules = [
    ...MODULE_ORDER.filter((module) => moduleStats.has(module)),
    ...Array.from(moduleStats.keys()).filter(
      (module) => !(MODULE_ORDER as readonly string[]).includes(module),
    ),
  ];

  const modules: ModuleResult[] = orderedModules.map((module) => {
    const stats = moduleStats.get(module) ?? { correct: 0, total: 0 };
    const moduleTotal = stats.total;
    const percentage =
      moduleTotal > 0 ? Math.round((stats.correct / moduleTotal) * 100) : 0;
    const weak = moduleTotal > 0 && stats.correct / moduleTotal < PASS_RATIO;
    return {
      module,
      label: getModuleLabel(module),
      correct: stats.correct,
      total: moduleTotal,
      percentage,
      weak,
    };
  });

  const passScore =
    typeof exam.pass_score === 'number' && Number.isFinite(exam.pass_score) && exam.pass_score > 0
      ? exam.pass_score
      : Math.ceil(total * PASS_RATIO);
  const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const approved = total > 0 && correctCount >= passScore;

  return {
    total,
    correct: correctCount,
    passScore,
    percentage,
    approved,
    modules,
    correctAnswers,
    failed,
  };
};
