import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

globalThis.window = { location: { hostname: 'localhost' } };
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
const { isAnswerCorrect, normalizeAnswer, gradeExam, getModuleLabel } = await server.ssrLoadModule('/src/features/exam/grade.ts');

test('normalización: mayúsculas, acentos, espacios y prefijo (to)', () => {
  assert.equal(normalizeAnswer('  (to) PLAY  '), 'play');
  assert.equal(normalizeAnswer('(to)Go'), 'go');
  assert.equal(normalizeAnswer('Después'), 'despues');
  assert.equal(normalizeAnswer('grosería  tonta'), 'groseria tonta');
});

test('multiple_choice y writing aceptan alternativas y (to)', () => {
  const mcq = { number: 1, block: 1, module: 'vocabulary', kind: 'multiple_choice', prompt: 'Car', prompt_label: 'x', options: ['Carro', 'Casa'], answers: ['Carro'], correct_display: 'Carro' };
  assert.equal(isAnswerCorrect(mcq, { kind: 'multiple_choice', option: 'Carro' }), true);
  assert.equal(isAnswerCorrect(mcq, { kind: 'multiple_choice', option: 'Casa' }), false);
  assert.equal(isAnswerCorrect(mcq, undefined), false);

  const writing = { number: 21, block: 2, module: 'synonyms', kind: 'writing', prompt: 'Abroad', prompt_label: 'x', answers: ['Overseas', 'internationally'], correct_display: 'Overseas / internationally' };
  assert.equal(isAnswerCorrect(writing, { kind: 'text', text: 'internationalLY' }), true);
  assert.equal(isAnswerCorrect(writing, { kind: 'text', text: ' overseas ' }), true);
  assert.equal(isAnswerCorrect(writing, { kind: 'text', text: '' }), false);

  const verbWriting = { number: 22, block: 2, module: 'vocabulary', kind: 'writing', prompt: 'Listen', prompt_label: 'x', answers: ['(to) Listen'], correct_display: '(to) Listen' };
  assert.equal(isAnswerCorrect(verbWriting, { kind: 'text', text: 'listen' }), true);
  assert.equal(isAnswerCorrect(verbWriting, { kind: 'text', text: '(to) Listen' }), true);
});

test('conjugación: todos los campos deben ser correctos', () => {
  const question = {
    number: 41, block: 3, module: 'verbs', kind: 'conjugation', prompt: 'Ser o estar', prompt_label: 'Irregular verb',
    fields: [
      { key: 'base', label: 'Simple Form', answers: ['Be'] },
      { key: 'simple_past', label: 'Simple Past', answers: ['Was', 'were'] },
      { key: 'gerund', label: 'Gerund', answers: ['Being'] },
      { key: 'past_part', label: 'Past Participle', answers: ['Been'] },
    ],
    correct_display: 'x',
  };
  const allRight = { kind: 'conjugation', fields: { base: 'be', simple_past: 'WERE', gerund: 'being', past_part: 'been' } };
  assert.equal(isAnswerCorrect(question, allRight), true);
  assert.equal(isAnswerCorrect(question, { kind: 'conjugation', fields: { ...allRight.fields, past_part: 'bees' } }), false);
  assert.equal(isAnswerCorrect(question, { kind: 'conjugation', fields: { ...allRight.fields, gerund: '' } }), false);
});

test('nota: 39/50 no aprueba, 40/50 aprueba; módulos flojos < 80% y revisión de fallos', () => {
  const questions = [];
  for (let index = 1; index <= 50; index += 1) {
    questions.push({
      number: index, block: index <= 20 ? 1 : index <= 35 ? 2 : 3,
      module: index <= 20 ? 'vocabulary' : index <= 30 ? 'verbs' : index <= 38 ? 'synonyms' : index <= 44 ? 'sayings' : 'countries',
      kind: 'writing', prompt: `P${index}`, prompt_label: 'x', answers: [`A${index}`], correct_display: `A${index}`,
    });
  }
  const exam = { total: 50, pass_score: 40, sections: [], questions };
  const buildAnswers = (correctCount) => {
    const answers = {};
    for (const question of questions) {
      answers[question.number] = { kind: 'text', text: question.number <= correctCount ? `a${question.number}` : 'mal' };
    }
    return answers;
  };

  const failedExam = gradeExam(exam, buildAnswers(39));
  assert.equal(failedExam.correct, 39);
  assert.equal(failedExam.approved, false);
  assert.equal(failedExam.percentage, 78);
  assert.equal(failedExam.failed.length, 11);
  assert.equal(failedExam.correctAnswers.length, 39);
  assert.equal(failedExam.failed[0].question.correct_display, 'A40');
  const weak = failedExam.modules.filter((module) => module.weak).map((module) => module.module);
  assert.ok(weak.length > 0);

  const approvedExam = gradeExam(exam, buildAnswers(40));
  assert.equal(approvedExam.approved, true);
  assert.equal(approvedExam.correct, 40);
  assert.equal(approvedExam.failed.length, 10);
  assert.equal(approvedExam.correctAnswers.length, 40);

  // Aprobado con errores: se listan tanto las correctas como las incorrectas
  const approvedWithMistakes = gradeExam(exam, buildAnswers(45));
  assert.equal(approvedWithMistakes.approved, true);
  assert.equal(approvedWithMistakes.correctAnswers.length, 45);
  assert.equal(approvedWithMistakes.failed.length, 5);
  assert.equal(
    approvedWithMistakes.correctAnswers[0].question.number,
    1,
  );
  assert.equal(approvedWithMistakes.failed[0].question.number, 46);

  // Cada pregunta queda exactamente en una de las dos listas
  for (const result of [failedExam, approvedExam, approvedWithMistakes]) {
    const numbers = [
      ...result.correctAnswers.map((item) => item.question.number),
      ...result.failed.map((item) => item.question.number),
    ].sort((a, b) => a - b);
    assert.deepEqual(numbers, questions.map((question) => question.number));
    assert.equal(new Set(numbers).size, 50);
  }
});

test('gramática: etiqueta Grammar y desglose por módulo en el examen', () => {
  assert.equal(getModuleLabel('grammar'), 'Grammar');

  const questions = [
    {
      number: 1, block: 1, module: 'grammar', kind: 'multiple_choice',
      prompt: 'Choose the correct sentence (Present Perfect).', prompt_label: 'Grammar · Basic',
      options: ['I have lived here for five years.', 'I have live here for five years.', 'I has lived here for five years.', 'I lived here since five years.'],
      answers: ['I have lived here for five years.'], correct_display: 'I have lived here for five years.',
    },
    {
      number: 2, block: 1, module: 'grammar', kind: 'multiple_choice',
      prompt: "Complete the sentence: 'They ___ the meeting until next week.'", prompt_label: 'Grammar · Advanced',
      options: ['put off', 'put on', 'turn off', 'look for'], answers: ['put off'], correct_display: 'put off',
    },
  ];
  const exam = { total: 2, pass_score: 2, sections: [], questions };
  const result = gradeExam(exam, {
    1: { kind: 'multiple_choice', option: 'I have lived here for five years.' },
    2: { kind: 'multiple_choice', option: 'put on' },
  });
  const grammar = result.modules.find((module) => module.module === 'grammar');
  assert.equal(grammar.label, 'Grammar');
  assert.equal(grammar.correct, 1);
  assert.equal(grammar.total, 2);
  assert.equal(grammar.weak, true); // 1/2 = 50% < 80%
  assert.equal(result.correctAnswers.length, 1);
  assert.equal(result.failed.length, 1);
  assert.equal(result.failed[0].question.module, 'grammar');
});

await server.close();
