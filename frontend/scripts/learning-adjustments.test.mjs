import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

globalThis.window = { location: { hostname: 'localhost' } };
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
const roadmap = await server.ssrLoadModule('/src/features/learning/useRoadmapProgress.ts');
const { API } = await server.ssrLoadModule('/src/utils/api.ts');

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

test('comingSoon never blocks; passed gate unlocks next step; 80% boundary', () => {
  const states = roadmap.computeStepStates(
    { version: 1, steps: { 1: { status: 'passed' }, 2: { status: 'passed' }, 3: { status: 'passed' }, 4: { status: 'passed' } } },
    {},
  );
  assert.equal(states[5], 'locked');
  assert.equal(states[6], 'unlocked');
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
