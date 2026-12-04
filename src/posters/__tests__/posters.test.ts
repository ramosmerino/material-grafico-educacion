import { describe, expect, it } from 'vitest';
import { centerGlyph, fitGlyphPx, fitTextBlock, GRID_PRESETS, MAX_LETTER_PAGES, PAGES, splitLetters, tileLayout, TILE_MARGIN } from '../layout';
import { drawPoster, letterSheet, tileGeometry, tileSheet, type LetterOptions, type PosterContent, type TileOptions } from '../sheets';

describe('splitLetters', () => {
  it('una hoja por letra, sin espacios', () => {
    expect(splitLetters('Hola mundo', false)).toEqual(['H', 'o', 'l', 'a', 'm', 'u', 'n', 'd', 'o']);
  });
  it('pasa a mayúsculas respetando Ñ y tildes', () => {
    expect(splitLetters('año él', true)).toEqual(['A', 'Ñ', 'O', 'É', 'L']);
  });
  it('conserva signos como ¡ y !', () => {
    expect(splitLetters('¡Hola!', true)).toHaveLength(6);
  });
  it('hay un tope razonable de hojas', () => {
    expect(MAX_LETTER_PAGES).toBeGreaterThanOrEqual(20);
  });
});

describe('tileLayout', () => {
  it('reparte en cols × rows hojas, en orden de lectura', () => {
    const l = tileLayout(3, 2, PAGES.portrait);
    expect(l.tiles).toHaveLength(6);
    expect(l.tiles.map((t) => [t.row, t.col])).toEqual([[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]]);
    expect(l.tiles.map((t) => t.index)).toEqual([0, 1, 2, 3, 4, 5]);
  });
  it('el cartel es la unión de las zonas interiores y deja borde blanco', () => {
    const l = tileLayout(2, 2, PAGES.landscape);
    expect(l.innerW).toBe(PAGES.landscape.width - TILE_MARGIN * 2);
    expect(l.posterW).toBe(l.innerW * 2);
    expect(l.posterH).toBe(l.innerH * 2);
    for (const t of l.tiles) {
      expect(t.inner.x).toBe(TILE_MARGIN);
      expect(t.inner.x + t.inner.w).toBe(PAGES.landscape.width - TILE_MARGIN);
    }
  });
  it('todas las presets existentes tienen al menos una hoja', () => {
    for (const { cols, rows } of Object.values(GRID_PRESETS)) expect(tileLayout(cols, rows, PAGES.portrait).tiles.length).toBe(cols * rows);
  });
});

describe('fitGlyphPx / centerGlyph', () => {
  const m = { actualBoundingBoxLeft: 10, actualBoundingBoxRight: 590, actualBoundingBoxAscent: 700, actualBoundingBoxDescent: 0 };
  it('escala hasta llenar el lado más justo', () => {
    // ancho 600, alto 700 a 1000px. Recuadro 1200×700: limita el alto (×1)
    expect(fitGlyphPx(m, 1000, 1200, 700)).toBeCloseTo(1000, 5);
    // recuadro 300×2000: limita el ancho (×0.5)
    expect(fitGlyphPx(m, 1000, 300, 2000)).toBeCloseTo(500, 5);
  });
  it('no divide por cero con signos sin tamaño', () => {
    expect(fitGlyphPx({ ...m, actualBoundingBoxRight: 0, actualBoundingBoxLeft: 0 }, 1000, 10, 10)).toBe(1000);
  });
  it('centra el signo en el punto pedido', () => {
    const p = centerGlyph(m, 500, 500);
    // el signo ocupa [x-10, x+590] y [y-700, y]: su centro es (x+290, y-350)
    expect(p.x + 290).toBeCloseTo(500, 5);
    expect(p.y - 350).toBeCloseTo(500, 5);
  });
});

describe('fitTextBlock', () => {
  const measure = (t: string, px: number) => t.length * px * 0.5;
  it('el bloque cabe en ancho y alto', () => {
    const lines = ['HOLA', 'MUNDO FELIZ'];
    const px = fitTextBlock(lines, measure, 1000, 600);
    expect(px * 1.2 * 2).toBeLessThanOrEqual(600 + 0.01);
    expect(11 * px * 0.5).toBeLessThanOrEqual(1000 + 0.01);
  });
  it('más líneas dan letras más chicas', () => {
    expect(fitTextBlock(['a', 'b', 'c', 'd'], measure, 1000, 600)).toBeLessThan(fitTextBlock(['a'], measure, 1000, 600));
  });
  it('una línea muy larga reduce la letra', () => {
    expect(fitTextBlock(['x'.repeat(100)], measure, 1000, 1000)).toBeLessThan(fitTextBlock(['x'], measure, 1000, 1000));
  });
});

function fakeCtx() {
  const log: string[] = [];
  const ctx: any = {
    font: '', log,
    measureText: (t: string) => ({ width: t.length * 10, actualBoundingBoxLeft: 0, actualBoundingBoxRight: 600, actualBoundingBoxAscent: 700, actualBoundingBoxDescent: 0 }),
    setTransform() {}, fillRect(...a: number[]) { log.push(`fillRect:${a.join(',')}`); }, beginPath() {}, moveTo() {}, lineTo() {}, stroke() { log.push('stroke'); },
    rect() {}, clip() { log.push('clip'); }, save() {}, restore() {}, translate(x: number, y: number) { log.push(`translate:${x},${y}`); },
    drawImage() { log.push('drawImage'); },
    fillText(t: string) { log.push(`fill:${t}`); }, strokeText(t: string) { log.push(`strokeText:${t}`); },
  };
  return ctx;
}
const cv = (ctx: unknown, w: number, h: number) => ({ width: w, height: h, getContext: () => ctx }) as any;

describe('letterSheet', () => {
  const base: LetterOptions = { text: 'Sol', upper: true, style: 'fill', font: 'Nunito', color: '#ef8d7d', orientation: 'portrait' };
  it('sin letras no hay hoja', () => {
    expect(letterSheet({ ...base, text: '   ' })).toBeNull();
  });
  it('una hoja por letra con el tamaño de la orientación', () => {
    const s = letterSheet(base)!;
    expect(s.count).toBe(3);
    expect([s.width, s.height]).toEqual([PAGES.portrait.width, PAGES.portrait.height]);
    expect(letterSheet({ ...base, orientation: 'landscape' })!.width).toBe(PAGES.landscape.width);
  });
  it('relleno usa fillText y contorno usa strokeText', () => {
    const a = fakeCtx(); letterSheet(base)!.render(cv(a, PAGES.portrait.width, PAGES.portrait.height), 0);
    expect(a.log).toContain('fill:S');
    const b = fakeCtx(); letterSheet({ ...base, style: 'outline' })!.render(cv(b, PAGES.portrait.width, PAGES.portrait.height), 1);
    expect(b.log).toContain('strokeText:O');
    expect(b.log.some((l: string) => l.startsWith('fill:'))).toBe(false);
  });
});

describe('tileSheet', () => {
  const content: PosterContent = { kind: 'text', text: 'FIESTA', font: 'Pacifico', textColor: '#000', background: '#fff8e8', image: null, fit: 'cover' };
  const base: TileOptions = { grid: '3x2', orientation: 'portrait', content };
  it('cantidad de hojas = columnas × filas', () => {
    expect(tileSheet(base).count).toBe(6);
    expect(tileSheet({ ...base, grid: '2x1' }).count).toBe(2);
  });
  it('cada hoja se corta y desplaza a su parte del cartel y lleva su número', () => {
    const g = tileGeometry(base);
    const ctx = fakeCtx();
    tileSheet(base).render(cv(ctx, g.page.width, g.page.height), 4); // fila 1, columna 1
    expect(ctx.log).toContain('clip');
    expect(ctx.log).toContain(`translate:${TILE_MARGIN - g.innerW},${TILE_MARGIN - g.innerH}`);
    expect(ctx.log).toContain('fill:Hoja 5 de 6 · fila 2, columna 2');
  });
  it('dibuja el texto del cartel', () => {
    const ctx = fakeCtx();
    drawPoster(ctx, 1000, 500, content);
    expect(ctx.log).toContain('fill:FIESTA');
  });
  it('con imagen la dibuja; sin imagen cargada no falla', () => {
    const img = { width: 100, height: 50 } as unknown as ImageBitmap;
    const a = fakeCtx(); drawPoster(a, 1000, 500, { ...content, kind: 'image', image: img });
    expect(a.log).toContain('drawImage');
    const b = fakeCtx(); expect(() => drawPoster(b, 1000, 500, { ...content, kind: 'image', image: null })).not.toThrow();
  });
});
