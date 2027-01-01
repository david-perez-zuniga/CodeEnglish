import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { LearningModuleName, ModuleProgress } from '../../types/learning';
import { API } from '../../utils/api';
import { authorizedFetch, getSession, subscribeSession } from '../../utils/auth';
import {
  getGrammarSummary,
  readGrammarProgress,
  subscribeGrammarProgress,
  type GrammarSummary,
} from '../grammar/progress';
import {
  PASS_RATIO,
  ROADMAP_STEPS,
  getRoadmapStorageKey,
  type RoadmapVerbType,
} from './roadmapConfig';

export type RoadmapStepState = 'locked' | 'unlocked' | 'in_progress' | 'completed';
// 'passed' significa "aprobó al menos un lote de 15 palabras" (la compuerta).
export type PersistedStepStatus = 'in_progress' | 'passed';

export interface RoadmapStepProgress {
  status: PersistedStepStatus;
  bestScore?: number;
}

export interface RoadmapProgressData {
  // v2: Sayings (7) e Idioms (8) son pasos separados y el reto final pasó a 9.
  version: 2;
  steps: Record<string, RoadmapStepProgress>;
}

export type RoadmapStepStates = Record<number, RoadmapStepState>;
export type RoadmapModuleProgress = Record<number, ModuleProgress | undefined>;

interface ModuleStepTarget {
  id: number;
  module: LearningModuleName;
  verbType?: RoadmapVerbType;
}

const MODULE_STEP_TARGETS: ModuleStepTarget[] = ROADMAP_STEPS.flatMap((step) =>
  step.kind === 'module' && step.module
    ? [{ id: step.id, module: step.module, verbType: step.verbType }]
    : [],
);

const emptyProgress = (): RoadmapProgressData => ({ version: 2, steps: {} });

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

// Valida el JSON guardado en localStorage; cualquier forma inválida cae a vacío.
export const parseProgress = (raw: string | null): RoadmapProgressData => {
  if (!raw) return emptyProgress();
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return emptyProgress();
  }
  if (!isRecord(parsed) || !isRecord(parsed.steps)) return emptyProgress();

  const isLegacyVersion = parsed.version !== 2;
  const knownIds = new Set(ROADMAP_STEPS.map((step) => String(step.id)));
  const steps: Record<string, RoadmapStepProgress> = {};
  for (const [id, value] of Object.entries(parsed.steps)) {
    if (!knownIds.has(id) || !isRecord(value)) continue;
    const status = value.status;
    // 'completed' es el formato anterior: se lee como 'passed' y se migra al
    // siguiente guardado.
    let normalizedStatus: PersistedStepStatus | null = null;
    if (status === 'in_progress') normalizedStatus = 'in_progress';
    else if (status === 'passed' || status === 'completed') normalizedStatus = 'passed';
    if (!normalizedStatus) continue;
    const bestScore =
      typeof value.bestScore === 'number' && Number.isFinite(value.bestScore)
        ? value.bestScore
        : undefined;
    steps[id] =
      bestScore === undefined
        ? { status: normalizedStatus }
        : { status: normalizedStatus, bestScore };
  }

  // Migración v1 -> v2: el paso 8 era el reto final de la phase 4; ahora el
  // reto es el paso 9 y el 8 es el nuevo módulo de Idioms.
  if (isLegacyVersion && steps['8'] !== undefined && steps['9'] === undefined) {
    steps['9'] = steps['8'];
    delete steps['8'];
  }

  return { version: 2, steps };
};

const readProgress = (): RoadmapProgressData => {
  if (typeof window === 'undefined') return emptyProgress();
  try {
    return parseProgress(window.localStorage.getItem(getRoadmapStorageKey()));
  } catch (error) {
    console.error('Error reading roadmap progress:', error);
    return emptyProgress();
  }
};

const writeProgress = (data: RoadmapProgressData): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getRoadmapStorageKey(), JSON.stringify(data));
  } catch (error) {
    console.error('Error saving roadmap progress:', error);
  }
};

// Todos los pasos están siempre desbloqueados: ningún módulo exige haber
// completado los anteriores, así cualquier usuario puede probar lo que quiera.
// El estado refleja sólo el progreso propio de cada paso: 'completed' cuando
// cumple su meta, 'in_progress' cuando hay avance (o se aprobó la compuerta sin
// dominar todo el módulo) y 'unlocked' (Ready) cuando todavía no hay progreso.
export const computeStepStates = (
  data: RoadmapProgressData,
  moduleProgress: RoadmapModuleProgress = {},
  grammarSummary?: GrammarSummary,
): RoadmapStepStates => {
  const states: RoadmapStepStates = {};

  for (const step of ROADMAP_STEPS) {
    if (step.kind === 'comingSoon') {
      states[step.id] = 'locked';
      continue;
    }
    const saved = data.steps[String(step.id)];
    const gatePassed = saved?.status === 'passed';

    if (step.kind === 'challenge') {
      if (gatePassed) {
        states[step.id] = 'completed';
      } else if (saved?.status === 'in_progress') {
        states[step.id] = 'in_progress';
      } else {
        states[step.id] = 'unlocked';
      }
      continue;
    }

    if (step.kind === 'grammar') {
      const fullyDone =
        grammarSummary !== undefined &&
        grammarSummary.totalTopics > 0 &&
        grammarSummary.topicsCompleted >= grammarSummary.totalTopics;
      const hasSome = grammarSummary !== undefined && grammarSummary.levelsCompleted > 0;
      if (fullyDone) {
        states[step.id] = 'completed';
      } else if (saved?.status === 'in_progress' || hasSome) {
        states[step.id] = 'in_progress';
      } else {
        states[step.id] = 'unlocked';
      }
      continue;
    }

    const progress = moduleProgress[step.id];
    const fullyMastered =
      progress !== undefined &&
      progress.total_words > 0 &&
      progress.mastered_count === progress.total_words;
    const hasPartialProgress =
      progress !== undefined && progress.learning_count + progress.mastered_count > 0;

    if (gatePassed && fullyMastered) {
      states[step.id] = 'completed';
    } else if (gatePassed || saved?.status === 'in_progress' || hasPartialProgress) {
      states[step.id] = 'in_progress';
    } else {
      states[step.id] = 'unlocked';
    }
  }

  return states;
};

// Regla del 80%: con 15 palabras exige 12 aciertos.
export const isPassingScore = (correct: number, total: number): boolean =>
  total > 0 && correct / total >= PASS_RATIO;

export const useRoadmapProgress = () => {
  const [data, setData] = useState<RoadmapProgressData>(() => readProgress());
  const [moduleProgress, setModuleProgress] = useState<RoadmapModuleProgress>({});
  const [grammarSummary, setGrammarSummary] = useState<GrammarSummary>(() =>
    getGrammarSummary(readGrammarProgress()),
  );
  const dataRef = useRef<RoadmapProgressData>(data);
  const progressControllerRef = useRef<AbortController | null>(null);

  const refetchProgress = useCallback(() => {
    progressControllerRef.current?.abort();
    const controller = new AbortController();
    progressControllerRef.current = controller;

    const load = async () => {
      const results = await Promise.allSettled(
        MODULE_STEP_TARGETS.map(async (target) => {
          const response = await authorizedFetch(
            API.learning.progress(target.module, target.verbType),
            { signal: controller.signal },
          );
          if (!response.ok) {
            throw new Error(`Progress request failed with status ${response.status}`);
          }
          const progress = (await response.json()) as ModuleProgress;
          return { id: target.id, progress };
        }),
      );
      if (controller.signal.aborted) return;
      const updates: RoadmapModuleProgress = {};
      for (const result of results) {
        if (result.status === 'fulfilled') {
          updates[result.value.id] = result.value.progress;
        }
      }
      setModuleProgress((prev) => ({ ...prev, ...updates }));
    };

    void load();
  }, []);

  useEffect(() => {
    refetchProgress();
    return () => {
      progressControllerRef.current?.abort();
      progressControllerRef.current = null;
    };
  }, [refetchProgress]);

  useEffect(() => {
    return subscribeSession(() => {
      const next = readProgress();
      dataRef.current = next;
      setData(next);
      setGrammarSummary(getGrammarSummary(readGrammarProgress()));
      if (getSession() !== null) {
        refetchProgress();
      } else {
        progressControllerRef.current?.abort();
        progressControllerRef.current = null;
        setModuleProgress({});
      }
    });
  }, [refetchProgress]);

  useEffect(
    () =>
      subscribeGrammarProgress(() => {
        setGrammarSummary(getGrammarSummary(readGrammarProgress()));
      }),
    [],
  );

  // La escritura es síncrona: el paso 8 navega fuera de la página justo al
  // completarse, así que un efecto de persistencia podría no alcanzar a correr.
  const commit = useCallback((next: RoadmapProgressData) => {
    dataRef.current = next;
    writeProgress(next);
    setData(next);
  }, []);

  const stepStates = useMemo(
    () => computeStepStates(data, moduleProgress, grammarSummary),
    [data, moduleProgress, grammarSummary],
  );

  const markInProgress = useCallback(
    (stepId: number) => {
      const prev = dataRef.current;
      const key = String(stepId);
      const current = prev.steps[key];
      if (current?.status === 'passed' || current?.status === 'in_progress') return;
      const nextStep: RoadmapStepProgress = current
        ? { ...current, status: 'in_progress' }
        : { status: 'in_progress' };
      commit({ ...prev, steps: { ...prev.steps, [key]: nextStep } });
    },
    [commit],
  );

  // Marca la compuerta como aprobada (al menos un lote de 15 palabras).
  const markCompleted = useCallback(
    (stepId: number, score?: number) => {
      const prev = dataRef.current;
      const key = String(stepId);
      const current = prev.steps[key];
      const bestScore =
        score === undefined ? current?.bestScore : Math.max(score, current?.bestScore ?? 0);
      const nextStep: RoadmapStepProgress =
        bestScore === undefined
          ? { status: 'passed' }
          : { status: 'passed', bestScore };
      commit({ ...prev, steps: { ...prev.steps, [key]: nextStep } });
    },
    [commit],
  );

  return {
    data,
    stepStates,
    moduleProgress,
    grammarSummary,
    refetchProgress,
    markInProgress,
    markCompleted,
  };
};
