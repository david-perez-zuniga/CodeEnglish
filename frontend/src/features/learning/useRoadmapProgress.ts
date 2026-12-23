import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { subscribeSession } from '../../utils/auth';
import { PASS_RATIO, ROADMAP_STEPS, getRoadmapStorageKey } from './roadmapConfig';

export type RoadmapStepState = 'locked' | 'unlocked' | 'in_progress' | 'completed';
export type PersistedStepStatus = 'in_progress' | 'completed';

export interface RoadmapStepProgress {
  status: PersistedStepStatus;
  bestScore?: number;
}

export interface RoadmapProgressData {
  version: 1;
  steps: Record<string, RoadmapStepProgress>;
}

export type RoadmapStepStates = Record<number, RoadmapStepState>;

const emptyProgress = (): RoadmapProgressData => ({ version: 1, steps: {} });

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

  const knownIds = new Set(ROADMAP_STEPS.map((step) => String(step.id)));
  const steps: Record<string, RoadmapStepProgress> = {};
  for (const [id, value] of Object.entries(parsed.steps)) {
    if (!knownIds.has(id) || !isRecord(value)) continue;
    const status = value.status;
    if (status !== 'in_progress' && status !== 'completed') continue;
    const bestScore =
      typeof value.bestScore === 'number' && Number.isFinite(value.bestScore)
        ? value.bestScore
        : undefined;
    steps[id] = bestScore === undefined ? { status } : { status, bestScore };
  }
  return { version: 1, steps };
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

// El primer paso está siempre disponible; cada paso se desbloquea cuando el
// paso anterior "real" está completado. Los pasos comingSoon nunca bloquean.
export const computeStepStates = (data: RoadmapProgressData): RoadmapStepStates => {
  const states: RoadmapStepStates = {};
  let previousAvailableCompleted = true;

  for (const step of ROADMAP_STEPS) {
    if (step.kind === 'comingSoon') {
      states[step.id] = 'locked';
      continue;
    }
    const saved = data.steps[String(step.id)];
    if (saved?.status === 'completed') {
      states[step.id] = 'completed';
    } else if (!previousAvailableCompleted) {
      states[step.id] = 'locked';
    } else if (saved?.status === 'in_progress') {
      states[step.id] = 'in_progress';
    } else {
      states[step.id] = 'unlocked';
    }
    previousAvailableCompleted = states[step.id] === 'completed';
  }

  return states;
};

// Regla del 80%: con 15 palabras exige 12 aciertos.
export const isPassingScore = (correct: number, total: number): boolean =>
  total > 0 && correct / total >= PASS_RATIO;

export const useRoadmapProgress = () => {
  const [data, setData] = useState<RoadmapProgressData>(() => readProgress());
  const dataRef = useRef<RoadmapProgressData>(data);

  useEffect(() => {
    return subscribeSession(() => {
      const next = readProgress();
      dataRef.current = next;
      setData(next);
    });
  }, []);

  // La escritura es síncrona: el paso 8 navega fuera de la página justo al
  // completarse, así que un efecto de persistencia podría no alcanzar a correr.
  const commit = useCallback((next: RoadmapProgressData) => {
    dataRef.current = next;
    writeProgress(next);
    setData(next);
  }, []);

  const stepStates = useMemo(() => computeStepStates(data), [data]);

  const markInProgress = useCallback(
    (stepId: number) => {
      const prev = dataRef.current;
      const key = String(stepId);
      const current = prev.steps[key];
      if (current?.status === 'completed' || current?.status === 'in_progress') return;
      const nextStep: RoadmapStepProgress = current
        ? { ...current, status: 'in_progress' }
        : { status: 'in_progress' };
      commit({ ...prev, steps: { ...prev.steps, [key]: nextStep } });
    },
    [commit],
  );

  const markCompleted = useCallback(
    (stepId: number, score?: number) => {
      const prev = dataRef.current;
      const key = String(stepId);
      const current = prev.steps[key];
      const bestScore =
        score === undefined ? current?.bestScore : Math.max(score, current?.bestScore ?? 0);
      const nextStep: RoadmapStepProgress =
        bestScore === undefined
          ? { status: 'completed' }
          : { status: 'completed', bestScore };
      commit({ ...prev, steps: { ...prev.steps, [key]: nextStep } });
    },
    [commit],
  );

  return { data, stepStates, markInProgress, markCompleted };
};
