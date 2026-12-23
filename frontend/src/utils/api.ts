// Base de las llamadas a la API.
// - En local usa http://localhost:8000 por defecto (o VITE_URL_BACKEND si está definido).
// - Si la página se abre desde un host público (ej. túnel de Cloudflare) y
//   VITE_URL_BACKEND apunta a localhost, se usan URLs relativas /api/* que Vite
//   proxya al backend local (ver vite.config.ts): así funciona por el túnel sin
//   CORS ni segundo túnel y sin tocar la configuración local.
// - Si VITE_URL_BACKEND es una URL pública, se usa tal cual.
const ENV_BASE = (import.meta.env.VITE_URL_BACKEND ?? '').replace(/\/$/, '');
const IS_LOCAL_PAGE =
  typeof window === 'undefined' ||
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1';
const ENV_IS_LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(ENV_BASE);

const BASE = ENV_BASE === ''
  ? (IS_LOCAL_PAGE ? 'http://localhost:8000' : '')
  : (ENV_IS_LOCAL && !IS_LOCAL_PAGE ? '' : ENV_BASE);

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
  },
  profile: {
    detail: `${BASE}/api/v1/profile`,
    username: `${BASE}/api/v1/profile/username`,
    password: `${BASE}/api/v1/profile/password`,
  },
};
