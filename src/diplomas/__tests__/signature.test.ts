import { describe, expect, it } from 'vitest';
import { createScratchTemplate, createSignature } from '../defaults';
import { renderDiploma, signatureRects } from '../render/renderDiploma';

function fakeCtx() {
  const log = { text: [] as string[], rects: [] as number[][], images: [] as { composite: string }[] };
  const ctx: any = {
    font: '', globalCompositeOperation: 'source-over',
    measureText(t: string) { const px = parseFloat(/(\d+(?:\.\d+)?)px/.exec(this.font)![1]); return { width: t.length * px * 0.5 }; },
    clearRect() {}, strokeRect() {}, save() {}, restore() {},
    fillRect(...a: number[]) { log.rects.push(a); },
    drawImage() { log.images.push({ composite: this.globalCompositeOperation }); },
    fillText(t: string) { log.text.push(t); },
  };
  return { ctx, log };
}
const values = { educator: '', technician: '', student: 'Ana', year: '2026' };

describe('signatureRects', () => {
  it('reparte imagen, línea y texto de arriba hacia abajo sin solaparse', () => {
    const r = signatureRects({ x: 0.1, y: 0.2, width: 0.3, height: 0.2 }, 1000, 500);
    expect(r.image.y).toBe(100);
    expect(r.image.y + r.image.height).toBeLessThanOrEqual(r.line.y);
    expect(r.line.y + r.line.height).toBeLessThanOrEqual(r.label.y);
    expect(r.label.y + r.label.height).toBeCloseTo(200, 5);
    expect(r.line.width).toBe(300);
  });
});

describe('renderDiploma con firmas', () => {
  it('dibuja línea y texto', () => {
    const t = createScratchTemplate();
    t.signatures = [createSignature(t.height, { label: 'Directora' })];
    const { ctx, log } = fakeCtx();
    renderDiploma({ width: t.width, height: t.height, getContext: () => ctx } as any, t, { background: null, logo: null }, values);
    expect(log.text).toContain('Directora');
    expect(log.rects.length).toBeGreaterThan(1); // fondo + línea
  });
  it('no dibuja línea ni texto si están desactivados o vacíos', () => {
    const t = createScratchTemplate();
    t.signatures = [createSignature(t.height, { label: '  ', showLine: false })];
    const { ctx, log } = fakeCtx();
    renderDiploma({ width: t.width, height: t.height, getContext: () => ctx } as any, t, { background: null, logo: null }, values);
    expect(log.text).not.toContain('  ');
    expect(log.rects).toHaveLength(1); // solo el fondo
  });
  it('usa mezcla multiply para la imagen de la firma', () => {
    const t = createScratchTemplate();
    const g = createSignature(t.height);
    t.signatures = [g];
    const { ctx, log } = fakeCtx();
    const img = { width: 200, height: 100 } as unknown as CanvasImageSource;
    renderDiploma({ width: t.width, height: t.height, getContext: () => ctx } as any, t, { background: null, logo: null, signatures: new Map([[g.id, img]]) }, values);
    expect(log.images.map((i) => i.composite)).toEqual(['multiply']);
  });
  it('plantillas antiguas sin firmas siguen funcionando', () => {
    const t = createScratchTemplate();
    delete t.signatures;
    const { ctx } = fakeCtx();
    expect(() => renderDiploma({ width: t.width, height: t.height, getContext: () => ctx } as any, t, { background: null, logo: null }, values)).not.toThrow();
  });
});
