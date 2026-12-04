import { describe, expect, it } from 'vitest';
import { A4_LANDSCAPE, createField, createImageTemplate, createScratchTemplate } from '../defaults';

describe('createField', () => {
  it('el tamaño de letra es proporcional al alto y el mínimo es menor que el máximo', () => {
    const f = createField('student', 2000);
    expect(f.fontSize).toBe(150);
    expect(f.maxFontSize).toBe(150);
    expect(f.minFontSize).toBeLessThan(f.maxFontSize);
  });
  it('solo el texto fijo trae texto inicial', () => {
    expect(createField('custom', 1000).text).toBe('Texto');
    expect(createField('year', 1000).text).toBe('');
  });
  it('permite sobreescribir propiedades y genera ids únicos', () => {
    const a = createField('custom', 1000, { text: 'Hola' });
    const b = createField('custom', 1000);
    expect(a.text).toBe('Hola');
    expect(a.id).not.toBe(b.id);
  });
});

describe('plantillas nuevas', () => {
  it('desde cero: A4 apaisado, con marco y los campos esperados', () => {
    const t = createScratchTemplate();
    expect(t.width).toBe(A4_LANDSCAPE.width);
    expect(t.height).toBe(A4_LANDSCAPE.height);
    expect(t.frame.enabled).toBe(true);
    const kinds = t.fields.map((f) => f.kind);
    expect(kinds).toEqual(expect.arrayContaining(['student', 'educator', 'technician', 'year']));
  });
  it('el año sugerido es el actual', () => {
    expect(createScratchTemplate().generation.year).toBe(new Date().getFullYear());
  });
  it('desde imagen: conserva tamaño y fondo, sin marco, solo con campo de alumno', () => {
    const bg = new Blob(['x']);
    const t = createImageTemplate(1000, 700, bg, '');
    expect(t.mode).toBe('image');
    expect(t.background).toBe(bg);
    expect(t.frame.enabled).toBe(false);
    expect(t.name).toBe('Plantilla nueva');
    expect(t.fields.map((f) => f.kind)).toEqual(['student']);
  });
});
