import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const storage = new Map();
globalThis.window = {
  localStorage: {
    getItem: (key) => (storage.has(key) ? storage.get(key) : null),
    setItem: (key, value) => storage.set(key, value),
    removeItem: (key) => storage.delete(key),
  },
  location: { hostname: 'localhost', pathname: '/dashboard/grammar' },
};

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
const data = await server.ssrLoadModule('/src/features/grammar/data/index.ts');
const validate = await server.ssrLoadModule('/src/features/grammar/validate.ts');
const progress = await server.ssrLoadModule('/src/features/grammar/progress.ts');
const roadmapConfig = await server.ssrLoadModule('/src/features/learning/roadmapConfig.ts');
const queue = await server.ssrLoadModule('/src/features/grammar/queue.ts');
const apiModule = await server.ssrLoadModule('/src/utils/api.ts');

test('11 temas en orden de dificultad con contenido para los 4 niveles', () => {
  const topics = data.GRAMMAR_TOPICS;
  assert.equal(topics.length, 11);
  assert.deepEqual(
    topics.filter((t) => t.difficulty === 'basic').map((t) => t.title),
    ['Present Simple', 'Present Continuous', 'Past Simple', 'Present Perfect', 'Future: Will & Going to'],
  );
  assert.deepEqual(
    topics.filter((t) => t.difficulty === 'intermediate').map((t) => t.title),
    ['Modal Verbs (can, should, must, would)', 'Countable & Uncountable Nouns', 'Prepositions: in, on, at'],
  );
  assert.deepEqual(
    topics.filter((t) => t.difficulty === 'advanced').map((t) => t.title),
    ['Conditionals (Zero, First, Second)', 'Passive Voice', 'Phrasal Verbs'],
  );

  for (const topic of topics) {
    assert.deepEqual(topic.cards.map((card) => card.kind), ['positive', 'negative', 'interrogative'], topic.id);
    for (const card of topic.cards) {
      assert.ok(card.label && card.usage && card.keyRule && card.formula, `${topic.id}/${card.kind}`);
      assert.ok(card.examples.length >= 1, `${topic.id}/${card.kind}`);
      for (const example of card.examples) {
        assert.ok(example.en.length > 0 && example.es.length > 0, `${topic.id}/${card.kind}`);
      }
    }

    assert.ok(topic.esEn.length >= 4, `${topic.id} esEn`);
    for (const item of topic.esEn) {
      assert.ok(item.es.length > 0 && item.answers.length >= 1, item.id);
      assert.ok(item.answers.every((answer) => answer.length > 0), item.id);
    }
    assert.ok(topic.enEs.length >= 4, `${topic.id} enEs`);
    for (const item of topic.enEs) {
      assert.ok(item.en.length > 0 && item.reference.length > 0 && item.keywords.length >= 1, item.id);
    }

    // Nivel 3 usa oraciones nuevas: ninguna coincide con las respuestas del nivel 2
    const level2English = new Set(
      topic.esEn.flatMap((item) => item.answers).map((answer) => validate.normalizeEnglish(answer)),
    );
    for (const item of topic.enEs) {
      assert.equal(
        level2English.has(validate.normalizeEnglish(item.en)),
        false,
        `${topic.id}/${item.id} reuses a level 2 sentence`,
      );
    }

    const expectedMinWords =
      topic.difficulty === 'basic' ? 6 : topic.difficulty === 'intermediate' ? 8 : 10;
    assert.equal(topic.freeProduction.minWords, expectedMinWords, topic.id);
  }
});

test('Nivel 2: ignora mayúsculas, espacios y acepta contracciones equivalentes', () => {
  assert.equal(validate.validateEnglishTranslation('  I DO NOT play   tennis. ', ["I don't play tennis"]), true);
  assert.equal(validate.validateEnglishTranslation("i'm studying english right now", ['I am studying English right now']), true);
  assert.equal(validate.validateEnglishTranslation('She is not sleeping', ["She isn't sleeping"]), true);
  assert.equal(validate.validateEnglishTranslation('We will not travel next month', ["We won't travel next month"]), true);
  assert.equal(
    validate.validateEnglishTranslation(
      'If you do not study, you will not pass the exam',
      ["If you don't study, you won't pass the exam"],
    ),
    true,
  );
  assert.equal(validate.validateEnglishTranslation(['I ', 'am ', 'hungry. I am going to study'].join(''), ['I am hungry. I am going to study']), true);
  assert.equal(validate.validateEnglishTranslation('She play tennis', ['She plays tennis']), false);
  assert.equal(validate.validateEnglishTranslation('   ', ['She plays tennis']), false);
  assert.equal(validate.validateEnglishTranslation('I did not went to Paris', ["I didn't go to Paris"]), false);
});

test('Nivel 3: valida el sentido clave en español sin exigir puntuación ni acentos', () => {
  const item = data.getGrammarTopic('present-simple').enEs.find((entry) => entry.id === 'ps-5');
  assert.equal(validate.validateSpanishMeaning('Ella siempre se despierta temprano.', item.keywords), true);
  assert.equal(validate.validateSpanishMeaning('Siempre se despierta temprano', item.keywords), true);
  assert.equal(validate.validateSpanishMeaning('Ella siempre se despierta tarde', item.keywords), false);
  assert.equal(validate.validateSpanishMeaning('', item.keywords), false);

  const phrase = data.getGrammarTopic('future-will-going-to').enEs.find((entry) => entry.id === 'fut-8');
  assert.equal(validate.validateSpanishMeaning('Ella no va a comprar ese coche', phrase.keywords), true);
});

test('Nivel 4: mínimo de palabras, marcadores por tipo y ? final en la interrogativa', () => {
  const rules = data.getGrammarTopic('present-simple').freeProduction;
  const good = {
    positive: 'My sister plays tennis every weekend.',
    negative: "They don't watch television at night.",
    interrogative: 'Does your brother study English on Mondays?',
  };
  const ok = validate.validateFreeProduction(rules, good);
  assert.equal(ok.ok, true, JSON.stringify(ok.errors));
  assert.equal(ok.errors.length, 0);

  const short = validate.validateFreeProduction(rules, { ...good, positive: 'She plays tennis.' });
  assert.equal(short.ok, false);
  assert.ok(short.errors.some((error) => error.startsWith('Positive:') && error.includes('at least 6 words')));

  const noNegation = validate.validateFreeProduction(rules, {
    ...good,
    negative: 'They watch television at night.',
  });
  assert.ok(noNegation.errors.some((error) => error.startsWith('Negative:') && error.includes('missing negation')));

  const noQuestionMark = validate.validateFreeProduction(rules, {
    ...good,
    interrogative: 'Does your brother study English on Mondays',
  });
  assert.ok(
    noQuestionMark.errors.some(
      (error) => error.startsWith('Interrogative:') && error.includes('must end with a question mark'),
    ),
  );

  const wrongAux = validate.validateFreeProduction(rules, {
    ...good,
    interrogative: 'Your brother studies English on Mondays?',
  });
  assert.ok(
    wrongAux.errors.some((error) => error.startsWith('Interrogative:') && error.includes('start with Do or Does')),
  );

  const notAffirmative = validate.validateFreeProduction(rules, {
    ...good,
    positive: "My sister doesn't play tennis every weekend.",
  });
  assert.ok(
    notAffirmative.errors.some((error) => error.startsWith('Positive:') && error.includes('must be affirmative')),
  );
});

test('Nivel 4: prohíbe repetir oraciones y variaciones robóticas del mismo patrón', () => {
  const rules = data.getGrammarTopic('present-simple').freeProduction;
  const robotic = validate.validateFreeProduction(rules, {
    positive: 'He plays video games every day.',
    negative: "He doesn't play video games every day.",
    interrogative: 'Does he play video games every day?',
  });
  assert.equal(robotic.ok, false);
  assert.ok(robotic.errors.some((error) => error.includes('same pattern') || error.includes('repeats')));

  const repeated = validate.validateFreeProduction(rules, {
    positive: 'They study English every morning.',
    negative: "They don't study English every morning.",
    interrogative: "They don't study English every morning?",
  });
  assert.equal(repeated.ok, false);
  assert.ok(repeated.errors.some((error) => error.includes('repeats')));
});

test('Nivel 4: marcadores de Present Perfect y Conditionals, mínimo avanzado de 10 palabras', () => {
  const perfect = data.getGrammarTopic('present-perfect').freeProduction;
  const validPerfect = {
    positive: 'My family has visited three different countries.',
    negative: "I haven't finished my homework yet.",
    interrogative: 'Have you ever been to London?',
  };
  const okPerfect = validate.validateFreeProduction(perfect, validPerfect);
  assert.equal(okPerfect.ok, true, JSON.stringify(okPerfect.errors));

  const missingHave = validate.validateFreeProduction(perfect, {
    ...validPerfect,
    positive: 'My family visited three different countries.',
  });
  assert.ok(missingHave.errors.some((error) => error.startsWith('Positive:') && error.includes('use have / has')));

  const conditionals = data.getGrammarTopic('conditionals').freeProduction;
  const validConditionals = {
    positive: 'If you study every day, you will pass the exam.',
    negative: "If you don't practice every day, you won't improve your English.",
    interrogative: 'Will you travel to Canada if you save enough money?',
  };
  const okConditionals = validate.validateFreeProduction(conditionals, validConditionals);
  assert.equal(okConditionals.ok, true, JSON.stringify(okConditionals.errors));

  const missingIf = validate.validateFreeProduction(conditionals, {
    ...validConditionals,
    positive: 'You will definitely pass the exam with enough practice.',
  });
  assert.ok(missingIf.errors.some((error) => error.startsWith('Positive:') && error.includes('use if')));

  const tooShort = validate.validateFreeProduction(conditionals, {
    ...validConditionals,
    positive: 'If you study, you will pass.',
  });
  assert.ok(tooShort.errors.some((error) => error.startsWith('Positive:') && error.includes('at least 10 words')));
});

test('Progreso: niveles obligatorios en secuencia, persistencia y resumen para el roadmap', () => {
  storage.clear();
  const empty = progress.readGrammarProgress();
  assert.equal(progress.getGrammarSummary(empty).topicsCompleted, 0);

  // No se puede completar el nivel 2 sin completar antes el nivel 1
  const skipped = progress.completeGrammarLevel('present-simple', 2, empty);
  assert.equal(skipped.topics['present-simple'] ?? 0, 0);

  const level1 = progress.completeGrammarLevel('present-simple', 1, empty);
  assert.equal(level1.topics['present-simple'], 1);
  const level2 = progress.completeGrammarLevel('present-simple', 2, level1);
  assert.equal(level2.topics['present-simple'], 2);
  const skippedAgain = progress.completeGrammarLevel('present-simple', 4, level2);
  assert.equal(skippedAgain.topics['present-simple'], 2);

  const stored = progress.parseGrammarProgress(storage.get(progress.getGrammarStorageKey()));
  assert.equal(stored.topics['present-simple'], 2);

  const summary = progress.getGrammarSummary(stored);
  assert.equal(summary.totalTopics, 11);
  assert.equal(summary.totalLevels, 44);
  assert.equal(summary.levelsCompleted, 2);
  assert.equal(summary.topicsCompleted, 0);
  assert.equal(progress.isGrammarComplete(summary), false);

  const complete = progress.getGrammarSummary({
    version: 1,
    topics: Object.fromEntries(data.GRAMMAR_TOPICS.map((topic) => [topic.id, 4])),
  });
  assert.equal(complete.topicsCompleted, 11);
  assert.equal(complete.levelsCompleted, 44);
  assert.equal(progress.isGrammarComplete(complete), true);

  const parsed = progress.parseGrammarProgress(
    JSON.stringify({ version: 1, topics: { 'present-simple': 4, unknown: 3, conditionals: 9, sayings: 1 } }),
  );
  assert.equal(parsed.topics['present-simple'], 4);
  assert.equal(parsed.topics['conditionals'], undefined);
  assert.equal(parsed.topics['unknown'], undefined);
  assert.equal(parsed.topics['sayings'], undefined);
});

test('Roadmap: Grammar ya no es Coming Soon y navega al módulo', () => {
  const step = roadmapConfig.ROADMAP_STEPS.find((entry) => entry.id === 5);
  assert.equal(step.title, 'Grammar');
  assert.equal(step.kind, 'grammar');
  assert.equal(step.targetPath, '/dashboard/grammar');
  assert.ok(roadmapConfig.ROADMAP_STEPS.every((entry) => entry.kind !== 'comingSoon'));
});

test('Práctica de traducción: al fallar se rota la oración y la fallada vuelve al final', () => {
  const initial = [0, 1, 2, 3];
  const afterFailure = queue.rotateAfterFailure(initial);
  assert.deepEqual(afterFailure, [1, 2, 3, 0]);
  assert.notEqual(afterFailure[0], initial[0]);
  assert.equal(afterFailure[afterFailure.length - 1], initial[0]);

  // Con una sola oración pendiente no hay otra distinta para mostrar
  assert.deepEqual(queue.rotateAfterFailure([2]), [2]);

  // Al acertar, la oración sale de la cola (queda dominada)
  assert.deepEqual(queue.removeAfterSuccess([1, 2, 3, 0]), [2, 3, 0]);
  assert.deepEqual(queue.removeAfterSuccess([0]), []);
  assert.deepEqual(queue.removeAfterSuccess(queue.removeAfterSuccess([0, 1])), []);
});

test('API de audio: apunta al endpoint de pronunciación con el texto codificado', () => {
  assert.match(apiModule.API.audio.speech('Hello world'), /\/api\/v1\/audio\/speech\?text=Hello%20world$/);
});

await server.close();
