import { describe, expect, it } from 'vitest';
import { createField, createScratchTemplate, createSignature } from '../defaults';
import { applyEdit } from '../generation/results';
import { commonValues } from '../generation/values';
import { templateFontSpecs } from '../render/fontSpecs';
import { renderDiploma, scaleField, SCALE_MAX, SCALE_MIN, stepScale } from '../render/renderDiploma';
import type { GeneratedDiploma } from '../types';

const mk = (id: string, student: string, filename: string): GeneratedDiploma => ({ id, student, filename, blob: new Blob([id]), thumbUrl: '', overflow: false });

describe('stepScale', () => {
  it('sube y baja en pasos de 10 % sin errores de redondeo', () => {
    let v = 1;
    for (let i = 0; i < 3; i++) v = stepScale(v, 1);
    expect(v).toBe(1.3);
    expect(stepScale(1.3, -1)).toBe(1.2);
  });
  it('respeta los límites', () => {
    expect(stepScale(SCALE_MAX, 1)).toBe(SCALE_MAX);
    expect(stepScale(SCALE_MIN, -1)).toBe(SCALE_MIN);
  });
});

describe('scaleField', () => {
  it('multiplica los tres tamaños', () => {
    const f = createField('student', 1000, { fontSize: 100, minFontSize: 40, maxFontSize: 100 });
    const g = scaleField(f, 1.5);
    expect([g.fontSize, g.minFontSize, g.maxFontSize]).toEqual([150, 60, 150]);
    expect(scaleField(f, 1)).toBe(f);
  });
});

describe('renderDiploma con studentScale', () => {
  it('solo cambia el tamaño del nombre del alumno', () => {
    const fonts: Record<string, string[]> = {};
    const mkCtx = () => {
      const ctx: any = {
        font: '', measureText() { return { width: 1 }; }, clearRect() {}, fillRect() {}, strokeRect() {}, save() {}, restore() {}, drawImage() {},
        fillText(t: string) { (fonts[t] ??= []).push(ctx.font); },
      };
      return ctx;
    };
    const t = createScratchTemplate();
    const values = { educator: 'Edu', technician: '', student: 'Ana', year: '2026' };
    const run = (scale: number) => {
      const ctx = mkCtx();
      renderDiploma({ width: t.width, height: t.height, getContext: () => ctx } as any, t, { background: null, logo: null }, values, { studentScale: scale });
    };
    run(1); run(0.5);
    const px = (s: string) => parseFloat(/(\d+(?:\.\d+)?)px/.exec(s)![1]);
    expect(px(fonts['Ana'][1])).toBeCloseTo(px(fonts['Ana'][0]) * 0.5, 3);
    expect(px(fonts['Edu'][1])).toBeCloseTo(px(fonts['Edu'][0]), 3);
  });
});

describe('applyEdit', () => {
  it('reemplaza un diploma y recalcula los nombres de archivo', () => {
    const list = [mk('1', 'Ana', 'diploma-ana.png'), mk('2', 'Luis', 'diploma-luis.png')];
    const r = applyEdit(list, '2', { student: 'Ana' });
    expect(r.map((x) => x.filename)).toEqual(['diploma-ana.png', 'diploma-ana-2.png']);
    expect(r[1].student).toBe('Ana');
  });
  it('no toca a los demás diplomas', () => {
    const list = [mk('1', 'Ana', 'diploma-ana.png'), mk('2', 'Luis', 'diploma-luis.png')];
    const r = applyEdit(list, '2', { overflow: true });
    expect(r[0]).toBe(list[0]);
    expect(r[1].overflow).toBe(true);
  });
});

describe('commonValues', () => {
  it('aplica el formato de nombres y oculta el año si el campo está desactivado', () => {
    const t = createScratchTemplate();
    t.generation = { educator: ' MARÍA DE LOS ÁNGELES ', technician: '', year: 2026, nameCase: 'proper' };
    expect(commonValues(t)).toEqual({ educator: 'María de los Ángeles', technician: '', year: '2026' });
    t.fields.find((f) => f.kind === 'year')!.enabled = false;
    expect(commonValues(t).year).toBe('');
  });
});

describe('templateFontSpecs', () => {
  it('incluye las tipografías de las firmas', () => {
    const t = createScratchTemplate();
    t.signatures = [createSignature(t.height, { fontFamily: 'Lora' })];
    expect(templateFontSpecs(t).map((s) => s.fontFamily)).toContain('Lora');
  });
});
