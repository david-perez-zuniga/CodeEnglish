import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

globalThis.window = { location: { hostname: 'localhost' } };
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
const roadmap = await server.ssrLoadModule('/src/features/learning/useRoadmapProgress.ts');
const { API } = await server.ssrLoadModule('/src/utils/api.ts');
const roadmapConfig = await server.ssrLoadModule('/src/features/learning/roadmapConfig.ts');

test('legacy completed is passed; completed requires full mastery and gate', () => {
  const legacy = roadmap.parseProgress(JSON.stringify({ version: 1, steps: { 1: { status: 'completed', bestScore: 12 }, 3: { status: 'in_progress' } } }));
  assert.equal(legacy.steps['1'].status, 'passed');
  assert.equal(legacy.steps['3'].status, 'in_progress');

  const passed = { version: 1, steps: { 1: { status: 'passed', bestScore: 12 } } };
  const partial = roadmap.computeStepStates(passed, { 1: { total_words: 100, learning_count: 25, mastered_count: 50 } });
  assert.equal(partial[1], 'in_progress');
  assert.equal(partial[2], 'unlocked');

  const full = roadmap.computeStepStates(
    { version: 1, steps: { 1: { status: 'passed' } } },
    { 1: { total_words: 100, learning_count: 0, mastered_count: 100 } },
  );
  assert.equal(full[1], 'completed');
  assert.equal(roadmap.computeStepStates({ version: 1, steps: { 1: { status: 'passed' } } }, {})[1], 'in_progress');
});

test('migración v1->v2: el reto final pasa del paso 8 al 9 y el 8 queda para Idioms', () => {
  const legacyChallenge = roadmap.parseProgress(
    JSON.stringify({ version: 1, steps: { 8: { status: 'passed', bestScore: 13 } } }),
  );
  assert.equal(legacyChallenge.version, 2);
  assert.equal(legacyChallenge.steps['8'], undefined);
  assert.equal(legacyChallenge.steps['9'].status, 'passed');
  assert.equal(legacyChallenge.steps['9'].bestScore, 13);

  const modern = roadmap.parseProgress(
    JSON.stringify({ version: 2, steps: { 8: { status: 'in_progress' } } }),
  );
  assert.equal(modern.steps['8'].status, 'in_progress');
  assert.equal(modern.steps['9'], undefined);
});

test('Sayings e Idioms son pasos separados en el roadmap', () => {
  const steps = roadmapConfig.ROADMAP_STEPS;
  assert.equal(steps.length, 9);
  const sayings = steps.find((step) => step.id === 7);
  const idioms = steps.find((step) => step.id === 8);
  const challenge = steps.find((step) => step.id === 9);
  assert.equal(sayings.title, 'Sayings');
  assert.equal(sayings.module, 'sayings');
  assert.equal(idioms.title, 'Idioms');
  assert.equal(idioms.module, 'idioms');
  assert.equal(challenge.kind, 'challenge');
  assert.ok(!steps.some((step) => step.title.includes('&') && /saying|idiom/i.test(step.title)));
});

test('ningún paso queda bloqueado (incluida la phase 4); estados por progreso propio; 80% boundary', () => {
  const empty = { version: 2, steps: {} };
  const allNew = roadmap.computeStepStates(empty, {});
  for (const stepId of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
    assert.equal(allNew[stepId], 'unlocked', `step ${stepId} must be unlocked without progress`);
  }

  // Sayings e Idioms evalúan su propio módulo por separado
  const idiomsOnly = roadmap.computeStepStates(
    { version: 2, steps: { 8: { status: 'passed' } } },
    {
      7: { total_words: 88, learning_count: 20, mastered_count: 10 },
      8: { total_words: 265, learning_count: 0, mastered_count: 265 },
    },
  );
  assert.equal(idiomsOnly[7], 'in_progress');
  assert.equal(idiomsOnly[8], 'completed');

  const bothPassed = roadmap.computeStepStates(
    { version: 2, steps: { 7: { status: 'passed' }, 8: { status: 'passed' } } },
    {
      7: { total_words: 88, learning_count: 0, mastered_count: 88 },
      8: { total_words: 265, learning_count: 0, mastered_count: 265 },
    },
  );
  assert.equal(bothPassed[7], 'completed');
  assert.equal(bothPassed[8], 'completed');

  const base = { version: 1, steps: { 1: { status: 'passed' }, 2: { status: 'passed' }, 3: { status: 'passed' }, 4: { status: 'passed' } } };
  const none = roadmap.computeStepStates(base, {});
  assert.equal(none[5], 'unlocked');
  assert.equal(none[6], 'unlocked');

  const partial = roadmap.computeStepStates(base, {}, {
    totalTopics: 11, topicsCompleted: 1, totalLevels: 44, levelsCompleted: 5, topicLevels: {},
  });
  assert.equal(partial[5], 'in_progress');
  assert.equal(partial[6], 'unlocked');

  const done = roadmap.computeStepStates(base, {}, {
    totalTopics: 11, topicsCompleted: 11, totalLevels: 44, levelsCompleted: 44, topicLevels: {},
  });
  assert.equal(done[5], 'completed');
  assert.equal(done[6], 'unlocked');

  assert.equal(roadmap.isPassingScore(12, 15), true);
  assert.equal(roadmap.isPassingScore(11, 15), false);
});

test('API URLs carry verb_type and pool=studied', () => {
  assert.match(API.learning.progress('verbs', 'regular'), /\/api\/v1\/verbs\/progress\?verb_type=regular$/);
  assert.match(API.learning.progress('verbs', 'irregular'), /\/api\/v1\/verbs\/progress\?verb_type=irregular$/);
  assert.match(API.learning.session('vocabulary', 15, undefined, 'studied'), /\/api\/v1\/vocabulary\/session\?limit=15&pool=studied$/);
  assert.match(API.learning.session('verbs', 10, 'irregular', 'studied'), /\/api\/v1\/verbs\/session\?limit=10&verb_type=irregular&pool=studied$/);
});

await server.close();
