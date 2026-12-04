import { describe, expect, it } from 'vitest';
import { createField } from '../defaults';
import { fieldText, fitFontSize, renderDiploma } from '../render/renderDiploma';
import { createScratchTemplate } from '../defaults';

/** Contexto simulado: cada carácter mide 0,5 × el tamaño de letra. */
function fakeCtx() {
  const calls: string[] = [];
  const ctx: any = {
    font: '',
    measureText(t: string) {
      const px = parseFloat(/(\d+(?:\.\d+)?)px/.exec(this.font)![1]);
      return { width: t.length * px * 0.5 };
    },
    clearRect() {}, fillRect() {}, strokeRect() {}, drawImage() {},
    fillText(t: string) { calls.push(t); },
  };
  return { ctx, calls };
}

describe('fitFontSize', () => {
  const base = createField('student', 1000, { fontSize: 100, minFontSize: 20, maxFontSize: 100 });
  it('mantiene el tamaño si el texto cabe', () => {
    const { ctx } = fakeCtx();
    expect(fitFontSize(ctx, base, 'Ana', 1000, 500, 1)).toEqual({ size: 100, fits: true });
  });
  it('reduce el tamaño cuando el texto es largo', () => {
    const { ctx } = fakeCtx();
    const r = fitFontSize(ctx, base, 'x'.repeat(40), 1000, 500, 1); // a 100px mediría 2000
    expect(r.fits).toBe(true);
    expect(r.size).toBeLessThan(100);
    expect(r.size).toBeGreaterThanOrEqual(20);
    expect(40 * r.size * 0.5).toBeLessThanOrEqual(1000.5);
  });
  it('avisa cuando no cabe ni con el mínimo', () => {
    const { ctx } = fakeCtx();
    expect(fitFontSize(ctx, base, 'x'.repeat(500), 1000, 500, 1)).toEqual({ size: 20, fits: false });
  });
  it('sin ajuste automático usa el tamaño fijo', () => {
    const { ctx } = fakeCtx();
    const f = { ...base, autoFit: false, fontSize: 80 };
    expect(fitFontSize(ctx, f, 'x'.repeat(500), 1000, 500, 1)).toEqual({ size: 80, fits: false });
  });
  it('considera el alto disponible', () => {
    const { ctx } = fakeCtx();
    const r = fitFontSize(ctx, base, 'Ana', 1000, 50, 1); // alto 50 → máx ≈ 43px
    expect(r.size).toBeLessThan(50);
  });
});

describe('fieldText', () => {
  const v = { educator: 'E', technician: 'T', student: 'S', year: '2026' };
  it('elige el valor según el tipo de campo', () => {
    expect(fieldText(createField('student', 100), v)).toBe('S');
    expect(fieldText(createField('educator', 100), v)).toBe('E');
    expect(fieldText(createField('technician', 100), v)).toBe('T');
    expect(fieldText(createField('year', 100), v)).toBe('2026');
    expect(fieldText(createField('custom', 100, { text: 'Hola' }), v)).toBe('Hola');
  });
});

describe('renderDiploma', () => {
  const values = { educator: 'Edu', technician: '', student: 'Ana Pérez', year: '2026' };
  it('omite campos desactivados y textos vacíos', () => {
    const t = createScratchTemplate();
    t.fields.find((f) => f.kind === 'year')!.enabled = false;
    const { ctx, calls } = fakeCtx();
    const canvas: any = { width: t.width, height: t.height, getContext: () => ctx };
    const r = renderDiploma(canvas, t, { background: null, logo: null }, values);
    expect(r.overflow).toBe(false);
    expect(calls).toContain('Ana Pérez');
    expect(calls).toContain('Edu');
    expect(calls).not.toContain('2026');
    expect(calls).not.toContain('');
  });
  it('marca overflow si un nombre no cabe', () => {
    const t = createScratchTemplate();
    const { ctx } = fakeCtx();
    const canvas: any = { width: t.width, height: t.height, getContext: () => ctx };
    const r = renderDiploma(canvas, t, { background: null, logo: null }, { ...values, student: 'x'.repeat(2000) });
    expect(r.overflow).toBe(true);
  });
});
