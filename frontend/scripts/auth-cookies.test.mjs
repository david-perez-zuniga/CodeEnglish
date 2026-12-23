import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const storage = new Map();
const assigned = [];

globalThis.window = {
  localStorage: {
    getItem: (key) => (storage.has(key) ? storage.get(key) : null),
    setItem: (key, value) => storage.set(key, value),
    removeItem: (key) => storage.delete(key),
  },
  location: {
    hostname: 'localhost',
    pathname: '/dashboard',
    assign: (url) => assigned.push(url),
  },
};

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
const auth = await server.ssrLoadModule('/src/utils/auth.ts');

const user = {
  id: 7,
  name: 'Ana',
  lastname: 'Perez',
  birth_date: '2000-01-01',
  email: 'ana@example.com',
  username: 'tester01',
};

test('la sesión guarda solo el usuario público y nunca tokens', () => {
  auth.saveSession({ user });
  const raw = storage.get('codeenglish_auth');
  assert.ok(raw.includes('tester01'));
  assert.equal(raw.includes('token'), false);
  assert.equal(auth.getUserScope(), 'tester01');
  assert.deepEqual(auth.getCurrentUser(), user);
  assert.equal(auth.isAuthenticated(), true);
});

test('authorizedFetch usa cookies (credentials include) sin header Authorization', async () => {
  const calls = [];
  globalThis.fetch = async (input, init) => {
    calls.push({ input, init });
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  };
  const response = await auth.authorizedFetch('/api/v1/profile');
  assert.equal(response.status, 200);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].init.credentials, 'include');
  assert.equal(calls[0].init.headers.get('Authorization'), null);
});

test('un 401 renueva con /auth/refresh y reintenta la petición original una vez', async () => {
  const calls = [];
  globalThis.fetch = async (input, init) => {
    calls.push({ input, init });
    if (String(input).endsWith('/api/v1/auth/refresh')) {
      return new Response(JSON.stringify({ expires_in: 900, user }), { status: 200 });
    }
    const attempts = calls.filter((call) => call.input === '/api/v1/profile').length;
    if (attempts === 1) return new Response('{}', { status: 401 });
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  };

  const response = await auth.authorizedFetch('/api/v1/profile');
  assert.equal(response.status, 200);
  assert.deepEqual(
    calls.map((call) => call.input),
    ['/api/v1/profile', '/api/v1/auth/refresh', '/api/v1/profile'],
  );
  assert.ok(calls.every((call) => call.init.credentials === 'include'));
  assert.equal(auth.isAuthenticated(), true);
});

test('varios 401 simultáneos comparten una sola petición de refresh', async () => {
  const calls = [];
  globalThis.fetch = async (input, init) => {
    calls.push({ input, init });
    if (String(input).endsWith('/api/v1/auth/refresh')) {
      return new Response(JSON.stringify({ expires_in: 900, user }), { status: 200 });
    }
    const firstTry = calls.filter((call) => call.input === input).length;
    if (firstTry === 1) return new Response('{}', { status: 401 });
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  };

  const [a, b] = await Promise.all([
    auth.authorizedFetch('/api/v1/one'),
    auth.authorizedFetch('/api/v1/two'),
  ]);
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.equal(calls.filter((call) => call.input === '/api/v1/auth/refresh').length, 1);
});

test('si el refresh falla se limpia la sesión y redirige a /login', async () => {
  auth.saveSession({ user });
  assigned.length = 0;
  globalThis.fetch = async (input) => {
    if (String(input).endsWith('/api/v1/auth/refresh')) return new Response('{}', { status: 401 });
    return new Response('{}', { status: 401 });
  };

  const response = await auth.authorizedFetch('/api/v1/profile');
  assert.equal(response.status, 401);
  assert.equal(auth.isAuthenticated(), false);
  assert.deepEqual(assigned, ['/login']);
});

test('logout llama al endpoint con cookies y limpia la sesión local', async () => {
  auth.saveSession({ user });
  const calls = [];
  globalThis.fetch = async (input, init) => {
    calls.push({ input, init });
    return new Response(null, { status: 204 });
  };

  await auth.logout();
  assert.equal(calls[0].input, '/api/v1/auth/logout');
  assert.equal(calls[0].init.method, 'POST');
  assert.equal(calls[0].init.credentials, 'include');
  assert.equal(auth.isAuthenticated(), false);
});

await server.close();
