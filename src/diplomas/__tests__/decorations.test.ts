import { describe, expect, it } from 'vitest';
import { createDecoration, createScratchTemplate, duplicateDecoration, reorderDecoration, STICKERS } from '../defaults';
import { renderDiploma } from '../render/renderDiploma';
import { drawShape, SHAPE_LABELS, starPoints, type ShapeKind } from '../render/shapes';
import { PRESETS } from '../presets';

function fakeCtx() {
  const calls: string[] = [];
  const rec = (n: string) => () => { calls.push(n); };
  const ctx: any = {
    font: '', calls,
    measureText(t: string) { const px = parseFloat(/(\d+(?:\.\d+)?)px/.exec(this.font)?.[1] ?? '10'); return { width: t.length * px * 0.5 }; },
    clearRect: rec('clearRect'), strokeRect: rec('strokeRect'), save: rec('save'), restore: rec('restore'),
    fillRect: rec('fillRect'), beginPath: rec('beginPath'), moveTo: rec('moveTo'), lineTo: rec('lineTo'),
    bezierCurveTo: rec('bezier'), closePath: rec('closePath'), fill: rec('fill'), ellipse: rec('ellipse'),
    drawImage: rec('drawImage'),
    fillText(t: string) { calls.push(`text:${t}`); },
  };
  return ctx;
}
const values = { educator: '', technician: '', student: 'Ana', year: '2026' };

describe('starPoints', () => {
  it('genera 10 puntos y la primera punta apunta hacia arriba', () => {
    const p = starPoints(50, 50, 40, 40);
    expect(p).toHaveLength(10);
    expect(p[0][0]).toBeCloseTo(50, 5);
    expect(p[0][1]).toBeCloseTo(10, 5);
    for (const [x, y] of p) { expect(x).toBeGreaterThanOrEqual(10 - 1e-9); expect(x).toBeLessThanOrEqual(90 + 1e-9); expect(y).toBeGreaterThanOrEqual(10 - 1e-9); expect(y).toBeLessThanOrEqual(90 + 1e-9); }
  });
});

describe('drawShape', () => {
  it.each(Object.keys(SHAPE_LABELS) as ShapeKind[])('%s se dibuja sin errores', (k) => {
    const ctx = fakeCtx();
    drawShape(ctx, k, 0, 0, 100, 100, '#f00');
    expect(ctx.fillStyle).toBe('#f00');
    expect(ctx.calls.some((c: string) => c === 'fill' || c === 'fillRect')).toBe(true);
  });
});

describe('adornos', () => {
  it('createDecoration crea un adorno cuadrado en píxeles', () => {
    const d = createDecoration(3508, 2480, { kind: 'emoji', emoji: '🌈' });
    expect(d.kind).toBe('emoji');
    expect(d.width * 3508).toBeCloseTo(d.height * 2480, 3);
    expect(d.x + d.width).toBeLessThanOrEqual(1);
    expect(d.y + d.height).toBeLessThanOrEqual(1);
  });
  it('la línea es ancha y delgada', () => {
    const d = createDecoration(3508, 2480, { kind: 'shape', shape: 'line' });
    expect(d.width).toBeGreaterThan(d.height * 3);
  });
  it('reorderDecoration lleva al frente o al fondo', () => {
    const a = createDecoration(100, 100, { kind: 'shape', shape: 'star' });
    const b = createDecoration(100, 100, { kind: 'shape', shape: 'heart' });
    const c = createDecoration(100, 100, { kind: 'shape', shape: 'circle' });
    expect(reorderDecoration([a, b, c], a.id, 'front').map((x) => x.id)).toEqual([b.id, c.id, a.id]);
    expect(reorderDecoration([a, b, c], c.id, 'back').map((x) => x.id)).toEqual([c.id, a.id, b.id]);
    const same = [a, b];
    expect(reorderDecoration(same, 'nope', 'front')).toBe(same);
  });
  it('duplicateDecoration copia con id nuevo y sin salirse del diploma', () => {
    const a = createDecoration(100, 100, { kind: 'shape', shape: 'star' }, { x: 0.95, y: 0.95, width: 0.05, height: 0.05 });
    const c = duplicateDecoration(a);
    expect(c.id).not.toBe(a.id);
    expect(c.x + c.width).toBeLessThanOrEqual(1 + 1e-9);
    expect(c.y + c.height).toBeLessThanOrEqual(1 + 1e-9);
  });
  it('hay dibujitos para elegir, sin repetidos', () => {
    expect(STICKERS.length).toBeGreaterThan(10);
    expect(new Set(STICKERS).size).toBe(STICKERS.length);
  });
});

describe('renderDiploma con adornos', () => {
  const run = (t: ReturnType<typeof createScratchTemplate>, images?: Map<string, CanvasImageSource>) => {
    const ctx = fakeCtx();
    renderDiploma({ width: t.width, height: t.height, getContext: () => ctx } as any, t, { background: null, logo: null, images }, values);
    return ctx.calls as string[];
  };
  it('dibuja emoji, forma e imagen', () => {
    const t = createScratchTemplate();
    t.fields = [];
    const img = createDecoration(t.width, t.height, { kind: 'image', image: new Blob(['x']) });
    t.decorations = [
      createDecoration(t.width, t.height, { kind: 'emoji', emoji: '🌈' }),
      createDecoration(t.width, t.height, { kind: 'shape', shape: 'circle' }),
      img,
    ];
    const calls = run(t, new Map([[img.id, { width: 10, height: 10 } as unknown as CanvasImageSource]]));
    expect(calls).toContain('text:🌈');
    expect(calls).toContain('ellipse');
    expect(calls).toContain('drawImage');
  });
  it('una imagen sin cargar no rompe el dibujo', () => {
    const t = createScratchTemplate();
    t.decorations = [createDecoration(t.width, t.height, { kind: 'image', image: new Blob(['x']) })];
    expect(() => run(t)).not.toThrow();
  });
  it('plantillas sin adornos siguen funcionando', () => {
    const t = createScratchTemplate();
    delete t.decorations;
    expect(() => run(t)).not.toThrow();
  });
});

describe('presets con adornos', () => {
  it('todos traen dos adornos dentro del diploma', () => {
    for (const p of PRESETS) {
      const t = p.build();
      expect(t.decorations).toHaveLength(2);
      for (const d of t.decorations!) { expect(d.x + d.width).toBeLessThanOrEqual(1); expect(d.y + d.height).toBeLessThanOrEqual(1); }
    }
  });
});
