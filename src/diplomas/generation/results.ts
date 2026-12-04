import { uniqueFilenames } from '../export/filenames';
import type { GeneratedDiploma } from '../types';

/** Reemplaza cambios en un diploma y recalcula los nombres de archivo (siguen siendo únicos). */
export function applyEdit(results: GeneratedDiploma[], id: string, patch: Partial<GeneratedDiploma>): GeneratedDiploma[] {
  const edited = results.map((r) => (r.id === id ? { ...r, ...patch } : r));
  const names = uniqueFilenames(edited.map((r) => r.student));
  return edited.map((r, i) => (r.filename === names[i] ? r : { ...r, filename: names[i] }));
}
