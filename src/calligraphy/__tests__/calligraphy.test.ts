import { describe, expect, it } from 'vitest';
import { applyLetterCase, buildCalligraphySheet, cleanWords, drawPage, layoutRows, PAGE, type CalligraphyOptions } from '../sheet';

const base: CalligraphyOptions = { words: ['Sofía'], style: 'dotted', font: 'Quicksand', letterCase: 'asis', size: 'medium', showGuides: true, nameLine: true };

function fakeCtx() {
  const log: string[] = [];
  const ctx: any = {
    font: '', log,
    measureText(t: string) { return { width: t.length * 100 }; },
    setTransform() {}, fillRect() { log.push('fillRect'); }, beginPath() {}, moveTo() {}, lineTo() {}, stroke() { log.push('stroke'); },
    setLineDash(d: number[]) { log.push(`dash:${d.length}`); },
    fillText(t: string) { log.push(`fill:${t}`); }, strokeText(t: string) { log.push(`strokeText:${t}`); },
  };
  return ctx;
}
const draw = (o: CalligraphyOptions, word = 'Sofía') => {
  const ctx = fakeCtx();
  drawPage({ width: PAGE.width, height: PAGE.height, getContext: () => ctx } as any, o, word);
  return ctx.log as string[];
};

describe('layoutRows', () => {
  it('primera fila modelo, al final vacías, en medio para repasar', () => {
    const L = layoutRows('medium', true);
    expect(L.rows[0].kind).toBe('model');
    expect(L.rows.at(-1)!.kind).toBe('empty');
    expect(L.rows.at(-2)!.kind).toBe('empty');
    expect(L.rows.slice(1, -2).every((r) => r.kind === 'trace')).toBe(true);
  });
  it('todos los renglones caben dentro de la hoja', () => {
    for (const size of ['small', 'medium', 'large'] as const) {
      const L = layoutRows(size, true);
      expect(L.rows.at(-1)!.top + L.rowH).toBeLessThanOrEqual(PAGE.height);
    }
  });
  it('letras más grandes significan menos renglones', () => {
    expect(layoutRows('small', false).rows.length).toBeGreaterThan(layoutRows('large', false).rows.length);
  });
  it('sin línea de nombre hay más espacio', () => {
    expect(layoutRows('medium', false).rows.length).toBeGreaterThanOrEqual(layoutRows('medium', true).rows.length);
    expect(layoutRows('medium', false).headerY).toBeNull();
  });
});

describe('texto', () => {
  it('applyLetterCase', () => {
    expect(applyLetterCase('Niño', 'upper')).toBe('NIÑO');
    expect(applyLetterCase('NIÑO', 'lower')).toBe('niño');
    expect(applyLetterCase('Niño', 'asis')).toBe('Niño');
  });
  it('cleanWords quita líneas vacías', () => {
    expect(cleanWords([' a ', '', '  ', 'b'])).toEqual(['a', 'b']);
  });
});

describe('buildCalligraphySheet', () => {
  it('sin palabras no hay hoja', () => {
    expect(buildCalligraphySheet({ ...base, words: ['', '  '] })).toBeNull();
  });
  it('una hoja por palabra, tamaño A4 a 300 dpi', () => {
    const s = buildCalligraphySheet({ ...base, words: ['uno', 'dos', 'tres'] })!;
    expect(s.count).toBe(3);
    expect([s.width, s.height]).toEqual([2480, 3508]);
  });
});

describe('drawPage', () => {
  it('estilo punteado: el modelo va relleno y los renglones de repaso con trazo punteado', () => {
    const log = draw(base);
    expect(log.filter((l) => l === 'fill:Sofía')).toHaveLength(1);
    const n = layoutRows('medium', true).rows;
    expect(log.filter((l) => l === 'strokeText:Sofía')).toHaveLength(n.filter((r) => r.kind === 'trace').length);
  });
  it('estilo gris: todo con relleno, sin trazo de texto', () => {
    const log = draw({ ...base, style: 'gray' });
    expect(log.some((l) => l.startsWith('strokeText'))).toBe(false);
    const n = layoutRows('medium', true).rows.filter((r) => r.kind !== 'empty').length;
    expect(log.filter((l) => l === 'fill:Sofía')).toHaveLength(n);
  });
  it('los renglones guía se pueden quitar', () => {
    expect(draw(base).includes('stroke')).toBe(true);
    expect(draw({ ...base, showGuides: false }).includes('stroke')).toBe(false);
  });
  it('aplica mayúsculas', () => {
    expect(draw({ ...base, letterCase: 'upper' })).toContain('fill:SOFÍA');
  });
  it('la línea de nombre agrega el rótulo', () => {
    expect(draw(base)).toContain('fill:Nombre:');
    expect(draw({ ...base, nameLine: false })).not.toContain('fill:Nombre:');
  });
});
