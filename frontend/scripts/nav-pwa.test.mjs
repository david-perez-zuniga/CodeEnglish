import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createServer } from 'vite';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
const routes = await server.ssrLoadModule('/src/components/MobileStackNav/routes.ts');
const pwa = await server.ssrLoadModule('/src/utils/pwa.ts');

test('navegación por pilas: pestañas raíz, títulos y rutas apiladas', () => {
  assert.deepEqual(
    routes.MOBILE_ROOT_TABS.map((tab) => tab.path),
    ['/dashboard', '/dashboard/learning', '/dashboard/practice', '/dashboard/games'],
  );
  assert.equal(routes.isRootTabRoute('/dashboard'), true);
  assert.equal(routes.isRootTabRoute('/dashboard/learning/'), true);
  assert.equal(routes.isRootTabRoute('/dashboard/exam'), false);
  assert.equal(routes.isRootTabRoute('/dashboard/grammar'), false);
  assert.equal(routes.isRootTabRoute('/dashboard/profile'), false);

  assert.equal(routes.getMobileRouteTitle('/dashboard/exam'), 'Final Exam');
  assert.equal(routes.getMobileRouteTitle('/dashboard/grammar/'), 'Grammar');
  assert.equal(routes.getMobileRouteTitle('/dashboard/profile'), 'Profile');
  assert.equal(routes.getMobileRouteTitle('/dashboard/verbs'), 'Verbs');
  assert.equal(routes.getMobileRouteTitle('/unknown'), 'CodeEnglish');
});

test('PWA: prompt de instalación, modo standalone y eventos', async () => {
  const listeners = new Map();
  const eventState = { prevented: 0 };
  const media = { matches: false };
  globalThis.window = {
    navigator: { standalone: false },
    matchMedia: () => media,
    addEventListener: (type, handler) => listeners.set(type, handler),
    removeEventListener: (type) => listeners.delete(type),
  };

  assert.equal(pwa.isStandalone(), false);
  media.matches = true;
  assert.equal(pwa.isStandalone(), true);
  media.matches = false;
  globalThis.window.navigator.standalone = true;
  assert.equal(pwa.isStandalone(), true);
  globalThis.window.navigator.standalone = false;

  const cleanup = pwa.registerInstallPromptListener();
  assert.ok(listeners.has('beforeinstallprompt'));
  assert.equal(pwa.canPromptInstall(), false);

  let notified = 0;
  const unsubscribe = pwa.subscribeInstallState(() => {
    notified += 1;
  });
  const event = {
    preventDefault: () => {
      eventState.prevented += 1;
    },
    prompt: async () => {},
    userChoice: Promise.resolve({ outcome: 'accepted', platform: 'web' }),
  };
  listeners.get('beforeinstallprompt')(event);
  assert.equal(eventState.prevented, 1);
  assert.equal(pwa.canPromptInstall(), true);
  assert.equal(notified, 1);

  assert.equal(await pwa.promptInstall(), 'accepted');
  assert.equal(pwa.canPromptInstall(), false);
  assert.equal(await pwa.promptInstall(), 'unavailable');

  listeners.get('appinstalled')();
  assert.equal(pwa.canPromptInstall(), false);
  unsubscribe();
  cleanup();
  assert.equal(listeners.has('beforeinstallprompt'), false);
});

test('PWA: manifest, íconos, service worker y botón Descargar app', () => {
  const manifest = JSON.parse(readFileSync(path.join(rootDir, 'public/manifest.webmanifest'), 'utf8'));
  assert.equal(manifest.name, 'CodeEnglish');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, '/dashboard');
  const sizes = manifest.icons.map((icon) => icon.sizes);
  assert.ok(sizes.includes('192x192'));
  assert.ok(sizes.includes('512x512'));
  assert.ok(manifest.icons.some((icon) => icon.purpose === 'maskable'));
  for (const icon of manifest.icons) {
    assert.ok(existsSync(path.join(rootDir, 'public', icon.src)), icon.src);
  }
  assert.ok(existsSync(path.join(rootDir, 'public/icons/apple-touch-icon.png')));

  const sw = readFileSync(path.join(rootDir, 'public/sw.js'), 'utf8');
  assert.ok(sw.includes('/index.html'));
  assert.ok(sw.includes("url.pathname.startsWith('/api/')"));
  assert.ok(sw.includes("self.addEventListener('fetch'"));

  const html = readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  assert.ok(html.includes('rel="manifest"'));
  assert.ok(html.includes('name="theme-color"'));
  assert.ok(html.includes('apple-touch-icon'));

  const installButton = readFileSync(
    path.join(rootDir, 'src/components/InstallAppButton/index.tsx'),
    'utf8',
  );
  assert.ok(installButton.includes('Descargar app'));
});

await server.close();
