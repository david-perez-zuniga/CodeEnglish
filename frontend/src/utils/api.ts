// Base de las llamadas a la API.
// - Con backend local (o sin VITE_URL_BACKEND) se usan URLs relativas /api/*
//   que Vite proxya al backend (ver vite.config.ts): así la sesión por cookies
//   es siempre first-party en localhost, 127.0.0.1 y el túnel de Cloudflare,
//   sin CORS ni segundo túnel.
// - Si VITE_URL_BACKEND es una URL pública, se usa tal cual.
const ENV_BASE = (import.meta.env.VITE_URL_BACKEND ?? '').replace(/\/$/, '');
const ENV_IS_LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(ENV_BASE);

const BASE = ENV_IS_LOCAL ? '' : ENV_BASE;

export const API = {
  vocabulary: {
    byPage: (id: number) => `${BASE}/api/rt_vocabularies/vocabulary/${id}`,
  },
  pages: {
    byModule: (type: string) => `${BASE}/api/rt_pages/pages/${type}`,
  },
  idioms: {
    byPage: (id: number) => `${BASE}/api/rt_idioms/idiom/${id}`,
  },
  verbs: {
    byPage: (id: number) => `${BASE}/api/rt_verbs/verbs/${id}`,
  },
  synonyms: {
    byPage: (id: number) => `${BASE}/api/rt_synonyms/synonyms/${id}`,
  },
  sayings: {
    byPage: (id: number) => `${BASE}/api/rt_sayings/saying/${id}`,
  },
  countries: {
    byPage: (id: number) => `${BASE}/api/rt_countries/country/${id}`,
  },
  exam: {
    detail: `${BASE}/api/v1/exam`,
  },
  audio: {
    speech: (text: string) => `${BASE}/api/v1/audio/speech?text=${encodeURIComponent(text)}`,
  },
  learning: {
    progress: (module: string, verbType?: 'regular' | 'irregular') =>
      `${BASE}/api/v1/${module}/progress${verbType ? `?verb_type=${verbType}` : ''}`,
    session: (
      module: string,
      limit = 15,
      verbType?: 'regular' | 'irregular',
      pool?: 'studied',
    ) =>
      `${BASE}/api/v1/${module}/session?limit=${limit}` +
      `${verbType ? `&verb_type=${verbType}` : ''}${pool ? `&pool=${pool}` : ''}`,
    answer: (module: string, wordId: number) => `${BASE}/api/v1/${module}/words/${wordId}/answer`,
  },
  auth: {
    register: `${BASE}/api/v1/auth/register`,
    login: `${BASE}/api/v1/auth/login`,
    refresh: `${BASE}/api/v1/auth/refresh`,
    logout: `${BASE}/api/v1/auth/logout`,
    me: `${BASE}/api/v1/auth/me`,
  },
  profile: {
    detail: `${BASE}/api/v1/profile`,
    username: `${BASE}/api/v1/profile/username`,
    password: `${BASE}/api/v1/profile/password`,
  },
};
