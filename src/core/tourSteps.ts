export interface TourStep {
  /** Valor del atributo data-tour del elemento a destacar. */
  target: string;
  title: string;
  text: string;
  side?: 'top' | 'bottom' | 'left' | 'right';
}

/** Deja solo los pasos cuyo elemento existe y está visible en la pantalla actual. */
export function resolveSteps<E>(
  steps: TourStep[],
  find: (target: string) => E | null,
  isVisible: (el: E) => boolean,
): { step: TourStep; el: E }[] {
  const out: { step: TourStep; el: E }[] = [];
  for (const step of steps) {
    const el = find(step.target);
    if (el && isVisible(el)) out.push({ step, el });
  }
  return out;
}
