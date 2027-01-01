// Utilidades PWA: service worker, modo instalado (standalone) y prompt de
// instalación del navegador (beforeinstallprompt).

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

type InstallListener = () => void;

let deferredPrompt: BeforeInstallPromptEvent | null = null;
const installListeners = new Set<InstallListener>();

const notifyInstallChange = (): void => {
  for (const listener of installListeners) {
    listener();
  }
};

export const isStandalone = (): boolean => {
  if (typeof window === 'undefined') return false;
  const mediaMatches =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(display-mode: standalone)').matches
      : false;
  const navigatorWithStandalone = window.navigator as Navigator & { standalone?: boolean };
  return mediaMatches || navigatorWithStandalone.standalone === true;
};

export const canPromptInstall = (): boolean => deferredPrompt !== null;

export const subscribeInstallState = (listener: InstallListener): (() => void) => {
  installListeners.add(listener);
  return () => {
    installListeners.delete(listener);
  };
};

// Registra los listeners del prompt de instalación una sola vez al arrancar.
export const registerInstallPromptListener = (): (() => void) => {
  if (typeof window === 'undefined') return () => {};

  const handleBeforeInstallPrompt = (event: Event): void => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    notifyInstallChange();
  };

  const handleInstalled = (): void => {
    deferredPrompt = null;
    notifyInstallChange();
  };

  window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  window.addEventListener('appinstalled', handleInstalled);

  return () => {
    window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.removeEventListener('appinstalled', handleInstalled);
  };
};

export const promptInstall = async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
  if (!deferredPrompt) return 'unavailable';
  const promptEvent = deferredPrompt;
  deferredPrompt = null;
  notifyInstallChange();
  try {
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    return choice.outcome === 'accepted' ? 'accepted' : 'dismissed';
  } catch {
    return 'unavailable';
  }
};

export const registerServiceWorker = (): void => {
  if (typeof window === 'undefined') return;
  if (!('serviceWorker' in navigator)) return;
  if (!import.meta.env.PROD) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.error('Service worker registration failed:', error);
    });
  });
};
