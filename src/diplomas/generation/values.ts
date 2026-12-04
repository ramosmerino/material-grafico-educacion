import type { RenderValues, Template } from '../types';
import { applyNameCase } from './students';

/** Datos comunes a todos los diplomas (todo menos el alumno), con el formato de nombres elegido. */
export function commonValues(t: Template): Omit<RenderValues, 'student'> {
  const g = t.generation;
  const nc = g.nameCase ?? 'proper';
  const yearOn = t.fields.some((f) => f.kind === 'year' && f.enabled);
  return {
    educator: applyNameCase(g.educator.trim(), nc),
    technician: applyNameCase(g.technician.trim(), nc),
    year: yearOn ? String(g.year) : '',
  };
}
