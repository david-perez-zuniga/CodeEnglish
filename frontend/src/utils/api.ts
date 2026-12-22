const BASE = import.meta.env.VITE_URL_BACKEND || 'http://localhost:8000';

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
  learning: {
    progress: (module: string) => `${BASE}/api/v1/${module}/progress`,
    session: (module: string, limit = 15) => `${BASE}/api/v1/${module}/session?limit=${limit}`,
    answer: (module: string, wordId: number) => `${BASE}/api/v1/${module}/words/${wordId}/answer`,
  },
};
