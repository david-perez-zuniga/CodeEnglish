export interface QuizOption {
  id: string;
  label: string;
}

// Mezcla aleatoria (Fisher-Yates) sin mutar el arreglo original
export function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Arma las opciones del modo flashcards: la correcta más (size - 1) señuelos
// distintos tomados del resto de los ítems de la sesión.
export function buildQuizOptions(
  correct: QuizOption,
  pool: QuizOption[],
  size = 3,
): { options: QuizOption[]; correctId: string } {
  const usedLabels = new Set([correct.label.trim().toLowerCase()]);
  const distractors: QuizOption[] = [];

  for (const candidate of shuffle(pool)) {
    const label = candidate.label.trim().toLowerCase();
    if (label.length === 0 || usedLabels.has(label)) continue;
    usedLabels.add(label);
    distractors.push(candidate);
    if (distractors.length === size - 1) break;
  }

  return { options: shuffle([correct, ...distractors]), correctId: correct.id };
}
