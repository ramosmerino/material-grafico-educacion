export interface PageDims { width: number; height: number }

/** Hoja A4 a 300 dpi. */
export const PAGES: Record<'portrait' | 'landscape', PageDims> = {
  portrait: { width: 2480, height: 3508 },
  landscape: { width: 3508, height: 2480 },
};

/** Borde blanco (≈ 6 mm) donde van las marcas de corte y el número de hoja. */
export const TILE_MARGIN = 70;

export interface Rect { x: number; y: number; w: number; h: number }
export interface Tile { index: number; col: number; row: number; inner: Rect }
export interface TileLayout { tiles: Tile[]; innerW: number; innerH: number; posterW: number; posterH: number }

/** Reparte un cartel en cols × rows hojas. El cartel es la unión de las zonas interiores (sin el borde blanco). */
export function tileLayout(cols: number, rows: number, page: PageDims, margin = TILE_MARGIN): TileLayout {
  const innerW = page.width - margin * 2;
  const innerH = page.height - margin * 2;
  const tiles: Tile[] = [];
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    tiles.push({ index: row * cols + col, col, row, inner: { x: margin, y: margin, w: innerW, h: innerH } });
  }
  return { tiles, innerW, innerH, posterW: innerW * cols, posterH: innerH * rows };
}

export const GRID_PRESETS = {
  '2x1': { cols: 2, rows: 1 },
  '2x2': { cols: 2, rows: 2 },
  '3x2': { cols: 3, rows: 2 },
  '3x3': { cols: 3, rows: 3 },
  '4x3': { cols: 4, rows: 3 },
} as const;
export type GridId = keyof typeof GRID_PRESETS;

/** Una hoja por cada letra o signo (los espacios no cuentan). */
export function splitLetters(text: string, upper: boolean): string[] {
  const t = upper ? text.toLocaleUpperCase('es') : text;
  return [...t].filter((c) => c.trim() !== '');
}

export const MAX_LETTER_PAGES = 40;

export interface GlyphMetrics {
  actualBoundingBoxLeft: number;
  actualBoundingBoxRight: number;
  actualBoundingBoxAscent: number;
  actualBoundingBoxDescent: number;
}

/** Tamaño de letra que hace que un signo medido a `refPx` llene el recuadro sin pasarse. */
export function fitGlyphPx(m: GlyphMetrics, refPx: number, boxW: number, boxH: number): number {
  const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
  const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  if (w <= 0 || h <= 0) return refPx;
  return refPx * Math.min(boxW / w, boxH / h);
}

/** Punto (x, y de la línea base, con alineación izquierda) para centrar el signo en (cx, cy). */
export function centerGlyph(m: GlyphMetrics, cx: number, cy: number): { x: number; y: number } {
  return {
    x: cx - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2,
    y: cy - (m.actualBoundingBoxDescent - m.actualBoundingBoxAscent) / 2,
  };
}

/** Mayor tamaño de letra con que un bloque de líneas cabe en W × H. `measure(texto, px)` da el ancho. */
export function fitTextBlock(lines: string[], measure: (text: string, px: number) => number, W: number, H: number, lineHeight = 1.2): number {
  const fits = (px: number) => lines.length * px * lineHeight <= H && Math.max(...lines.map((l) => measure(l, px))) <= W;
  let lo = 4, hi = H;
  if (!fits(lo)) return lo;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (fits(mid)) lo = mid; else hi = mid;
  }
  return lo;
}
