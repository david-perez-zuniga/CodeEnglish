import { getUserScope } from '../../utils/auth';
import { GRAMMAR_TOPIC_IDS, GRAMMAR_TOPICS } from './data';

export const GRAMMAR_STORAGE_KEY = 'codeenglish_grammar_progress';
export const GRAMMAR_MAX_LEVEL = 4;

export interface GrammarProgressData {
  version: 1;
  // topicId -> cantidad de niveles completados en secuencia (0..4)
  topics: Record<string, number>;
}

export interface GrammarSummary {
  totalTopics: number;
  topicsCompleted: number;
  totalLevels: number;
  levelsCompleted: number;
  topicLevels: Record<string, number>;
}

export const getGrammarStorageKey = (): string =>
  `${GRAMMAR_STORAGE_KEY}:${getUserScope()}`;

const emptyProgress = (): GrammarProgressData => ({ version: 1, topics: {} });

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const knownIds = new Set(GRAMMAR_TOPIC_IDS);

// Valida el JSON guardado; niveles fuera de rango o temas desconocidos se ignoran.
export const parseGrammarProgress = (raw: string | null): GrammarProgressData => {
  if (!raw) return emptyProgress();
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return emptyProgress();
  }
  if (!isRecord(parsed) || !isRecord(parsed.topics)) return emptyProgress();

  const topics: Record<string, number> = {};
  for (const [topicId, value] of Object.entries(parsed.topics)) {
    if (!knownIds.has(topicId)) continue;
    if (typeof value !== 'number' || !Number.isInteger(value)) continue;
    if (value < 1 || value > GRAMMAR_MAX_LEVEL) continue;
    topics[topicId] = value;
  }
  return { version: 1, topics };
};

export const readGrammarProgress = (): GrammarProgressData => {
  if (typeof window === 'undefined') return emptyProgress();
  try {
    return parseGrammarProgress(window.localStorage.getItem(getGrammarStorageKey()));
  } catch (error) {
    console.error('Error reading grammar progress:', error);
    return emptyProgress();
  }
};

type GrammarListener = () => void;

const grammarListeners = new Set<GrammarListener>();

const notifyGrammarChange = (): void => {
  for (const listener of grammarListeners) {
    listener();
  }
};

export const subscribeGrammarProgress = (listener: GrammarListener): (() => void) => {
  grammarListeners.add(listener);
  return () => {
    grammarListeners.delete(listener);
  };
};

export const writeGrammarProgress = (data: GrammarProgressData): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getGrammarStorageKey(), JSON.stringify(data));
  } catch (error) {
    console.error('Error saving grammar progress:', error);
  }
  notifyGrammarChange();
};

// Los niveles son obligatorios en secuencia: sólo se completa el nivel N si
// los niveles 1..N-1 ya están completos.
export const completeGrammarLevel = (
  topicId: string,
  level: number,
  data?: GrammarProgressData,
): GrammarProgressData => {
  const current = data ?? readGrammarProgress();
  if (!knownIds.has(topicId)) return current;
  if (!Number.isInteger(level) || level < 1 || level > GRAMMAR_MAX_LEVEL) return current;
  const completed = current.topics[topicId] ?? 0;
  if (completed < level - 1) return current;
  if (completed >= level) return current;
  const next: GrammarProgressData = {
    ...current,
    topics: { ...current.topics, [topicId]: level },
  };
  writeGrammarProgress(next);
  return next;
};

export const getGrammarLevel = (
  data: GrammarProgressData,
  topicId: string,
): number => data.topics[topicId] ?? 0;

export const getGrammarSummary = (data?: GrammarProgressData): GrammarSummary => {
  const progress = data ?? readGrammarProgress();
  const topicLevels: Record<string, number> = {};
  let topicsCompleted = 0;
  let levelsCompleted = 0;
  for (const topicId of GRAMMAR_TOPIC_IDS) {
    const level = getGrammarLevel(progress, topicId);
    topicLevels[topicId] = level;
    levelsCompleted += level;
    if (level >= GRAMMAR_MAX_LEVEL) topicsCompleted += 1;
  }
  return {
    totalTopics: GRAMMAR_TOPICS.length,
    topicsCompleted,
    totalLevels: GRAMMAR_TOPICS.length * GRAMMAR_MAX_LEVEL,
    levelsCompleted,
    topicLevels,
  };
};

export const isGrammarComplete = (summary: GrammarSummary): boolean =>
  summary.totalTopics > 0 && summary.topicsCompleted >= summary.totalTopics;
