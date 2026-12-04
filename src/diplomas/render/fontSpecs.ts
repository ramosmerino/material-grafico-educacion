import type { Template } from '../types';

export interface FontSpec { fontFamily: string; bold: boolean; italic: boolean }

/** Todas las tipografías que usa una plantilla (campos y firmas), para cargarlas antes de dibujar. */
export function templateFontSpecs(t: Template): FontSpec[] {
  return [
    ...t.fields,
    ...(t.signatures ?? []).map((g) => ({ fontFamily: g.fontFamily, bold: false, italic: false })),
  ];
}
