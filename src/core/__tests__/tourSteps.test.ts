import { describe, expect, it } from 'vitest';
import { resolveSteps, type TourStep } from '../tourSteps';

const steps: TourStep[] = [
  { target: 'a', title: 'A', text: 'a' },
  { target: 'b', title: 'B', text: 'b' },
  { target: 'c', title: 'C', text: 'c' },
];

describe('resolveSteps', () => {
  it('omite pasos sin elemento o con elemento oculto, y conserva el orden', () => {
    const dom: Record<string, { hidden: boolean }> = { a: { hidden: false }, c: { hidden: true } };
    const r = resolveSteps(steps, (t) => dom[t] ?? null, (e) => !e.hidden);
    expect(r.map((x) => x.step.target)).toEqual(['a']);
  });
  it('devuelve todos si todos están visibles', () => {
    const r = resolveSteps(steps, (t) => ({ t }), () => true);
    expect(r).toHaveLength(3);
  });
});
