import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
const forms = await server.ssrLoadModule('/src/features/learning/verbForms.ts');

test('normaliza formas verbales: mayúsculas, espacios, (to) y alternativas', () => {
  assert.equal(forms.normalizeVerbForm('  (to)   GO '), 'go');
  assert.equal(forms.normalizeVerbForm('(to)Accept'), 'accept');
  assert.equal(forms.normalizeVerbForm('was/were'), 'was / were');
  assert.equal(forms.normalizeVerbForm('WAS  /   WERE'), 'was / were');
  assert.equal(forms.normalizeVerbForm('Am,  is,are'), 'am, is, are');
});

test('acepta cualquiera de las alternativas o la cadena completa', () => {
  assert.equal(forms.isVerbFormCorrect('was', 'Was / were'), true);
  assert.equal(forms.isVerbFormCorrect('WERE', 'Was / were'), true);
  assert.equal(forms.isVerbFormCorrect('was / were', 'Was / were'), true);
  assert.equal(forms.isVerbFormCorrect(' was/were ', 'Was / were'), true);
  assert.equal(forms.isVerbFormCorrect('being', 'Being'), true);
  assert.equal(forms.isVerbFormCorrect('(to) go', 'Go'), true);
  assert.equal(forms.isVerbFormCorrect('go', '(to) Go'), true);

  assert.equal(forms.isVerbFormCorrect('am', 'Am, is, are'), true);
  assert.equal(forms.isVerbFormCorrect('is', 'Am, is, are'), true);
  assert.equal(forms.isVerbFormCorrect('are', 'Am, is, are'), true);
  assert.equal(forms.isVerbFormCorrect('am, is, are', 'Am, is, are'), true);

  assert.equal(forms.isVerbFormCorrect('were / was', 'Was / were'), false);
  assert.equal(forms.isVerbFormCorrect('am is are', 'Am, is, are'), false);
  assert.equal(forms.isVerbFormCorrect('went', 'Go'), false);
  assert.equal(forms.isVerbFormCorrect('', 'Go'), false);
  assert.equal(forms.isVerbFormCorrect('go', ''), false);
});

test('campos por tipo de verbo: regular 3, irregular con Present Participle si existe', () => {
  const regular = {
    id: 1,
    word: 'Accept',
    meaning: 'Aceptar',
    extra: { present: '', simple_past: 'Accepted', present_part: '', past_part: 'Accepted' },
  };
  const regularFields = forms.buildVerbFields(regular, 'regular');
  assert.deepEqual(regularFields.map((field) => field.key), ['base_form', 'simple_past', 'past_part']);
  assert.deepEqual(regularFields.map((field) => field.label), ['Base Form', 'Simple Past', 'Past Participle']);
  assert.equal(regularFields[0].expected, 'Accept');

  const irregular = {
    id: 2,
    word: 'Be',
    meaning: 'Ser o estar',
    extra: {
      present: 'Am, is, are',
      simple_past: 'Was / were',
      present_part: 'Being',
      past_part: 'Been',
    },
  };
  const irregularFields = forms.buildVerbFields(irregular, 'irregular');
  assert.deepEqual(irregularFields.map((field) => field.key), [
    'base_form',
    'simple_past',
    'past_part',
    'present_part',
  ]);
  assert.deepEqual(irregularFields.map((field) => field.label), [
    'Base Form',
    'Simple Past',
    'Past Participle',
    'Present Participle (-ing)',
  ]);
  const byKey = Object.fromEntries(irregularFields.map((field) => [field.key, field.expected]));
  assert.equal(byKey.base_form, 'Be');
  assert.equal(byKey.simple_past, 'Was / were');
  assert.equal(byKey.past_part, 'Been');
  assert.equal(byKey.present_part, 'Being');

  // Irregular sin Present Participle en los datos: no se pide ese campo
  const noParticiple = {
    ...irregular,
    extra: { ...irregular.extra, present_part: '' },
  };
  assert.deepEqual(
    forms.buildVerbFields(noParticiple, 'irregular').map((field) => field.key),
    ['base_form', 'simple_past', 'past_part'],
  );

  // Regular nunca pide Present Participle aunque el dato exista
  assert.deepEqual(
    forms.buildVerbFields(irregular, 'regular').map((field) => field.key),
    ['base_form', 'simple_past', 'past_part'],
  );

  // Si falta un tiempo en los datos, ese campo no se muestra
  const minimal = { id: 3, word: 'Go', meaning: 'Ir', extra: { simple_past: '', past_part: '' } };
  assert.deepEqual(forms.buildVerbFields(minimal, 'irregular').map((field) => field.key), ['base_form']);
});

await server.close();
