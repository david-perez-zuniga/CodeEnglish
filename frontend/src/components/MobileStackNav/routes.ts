// Rutas y títulos de la navegación móvil por pilas. Los estilos viven en
// ./styles.ts para poder cambiar la variante visual sin tocar la lógica.

export interface MobileRootTab {
  path: string;
  label: string;
}

export const MOBILE_ROOT_TABS: MobileRootTab[] = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/dashboard/learning', label: 'Learning' },
  { path: '/dashboard/practice', label: 'Practice' },
  { path: '/dashboard/games', label: 'Games' },
];

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/dashboard/learning': 'Learning',
  '/dashboard/practice': 'Practice',
  '/dashboard/exam': 'Final Exam',
  '/dashboard/grammar': 'Grammar',
  '/dashboard/profile': 'Profile',
  '/dashboard/games': 'Games',
  '/dashboard/vocabulary': 'Vocabulary',
  '/dashboard/verbs': 'Verbs',
  '/dashboard/idioms': 'Idioms',
  '/dashboard/synonyms': 'Synonyms',
  '/dashboard/sayings': 'Sayings',
  '/dashboard/countries': 'Countries',
};

const normalizePath = (pathname: string): string => {
  if (pathname.length <= 1) return pathname;
  return pathname.replace(/\/+$/, '');
};

export const getMobileRouteTitle = (pathname: string): string =>
  ROUTE_TITLES[normalizePath(pathname)] ?? 'CodeEnglish';

// Las pestañas raíz no muestran botón atrás; el resto de pantallas se apilan
// con botón atrás (pop) y animación de empuje.
export const isRootTabRoute = (pathname: string): boolean => {
  const path = normalizePath(pathname);
  return MOBILE_ROOT_TABS.some((tab) => tab.path === path);
};
