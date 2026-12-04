import type { Sheet } from '../core/sheet';
import { centerGlyph, fitGlyphPx, fitTextBlock, PAGES, splitLetters, tileLayout, TILE_MARGIN, type GlyphMetrics, type GridId, GRID_PRESETS } from './layout';

export type PosterFont = 'Nunito' | 'Pacifico' | 'Playfair Display' | 'Dancing Script';
export const POSTER_FONT_BOLD: Record<PosterFont, boolean> = { Nunito: true, Pacifico: false, 'Playfair Display': true, 'Dancing Script': true };
const fontSpec = (f: PosterFont, px: number) => `${POSTER_FONT_BOLD[f] ? 700 : 400} ${px}px "${f}"`;
const fontsFor = (f: PosterFont) => [{ fontFamily: f, bold: POSTER_FONT_BOLD[f], italic: false }, { fontFamily: 'Nunito', bold: false, italic: false }];

export type Orientation = 'portrait' | 'landscape';

// ---------- Una letra por hoja ----------

export type LetterStyle = 'fill' | 'outline';

export interface LetterOptions {
  text: string;
  upper: boolean;
  style: LetterStyle;
  font: PosterFont;
  color: string;
  orientation: Orientation;
}

const REF_PX = 1000;

function drawLetter(canvas: HTMLCanvasElement, o: LetterOptions, ch: string) {
  const page = PAGES[o.orientation];
  const ctx = canvas.getContext('2d')!;
  const k = canvas.width / page.width;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, page.width, page.height);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = fontSpec(o.font, REF_PX);
  const px = fitGlyphPx(ctx.measureText(ch) as GlyphMetrics, REF_PX, page.width * 0.86, page.height * 0.8);
  ctx.font = fontSpec(o.font, px);
  const pos = centerGlyph(ctx.measureText(ch) as GlyphMetrics, page.width / 2, page.height / 2);
  if (o.style === 'fill') {
    ctx.fillStyle = o.color;
    ctx.fillText(ch, pos.x, pos.y);
  } else {
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(6, px * 0.025);
    ctx.strokeStyle = o.color;
    ctx.strokeText(ch, pos.x, pos.y);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

/** Una hoja por letra. Devuelve null si no hay letras. */
export function letterSheet(o: LetterOptions): Sheet | null {
  const letters = splitLetters(o.text, o.upper);
  if (letters.length === 0) return null;
  const page = PAGES[o.orientation];
  return { count: letters.length, width: page.width, height: page.height, fonts: fontsFor(o.font), render: (canvas, i) => drawLetter(canvas, o, letters[i]) };
}

// ---------- Cartel en varias hojas ----------

export interface PosterContent {
  kind: 'text' | 'image';
  text: string;
  font: PosterFont;
  textColor: string;
  background: string;
  image: ImageBitmap | null;
  /** cover: llena todo el cartel (puede recortar). contain: se ve completa. */
  fit: 'cover' | 'contain';
}

type Ctx = CanvasRenderingContext2D;

/** Dibuja el cartel completo en un lienzo lógico de W × H. */
export function drawPoster(ctx: Ctx, W: number, H: number, c: PosterContent) {
  ctx.fillStyle = c.background;
  ctx.fillRect(0, 0, W, H);
  if (c.kind === 'image') {
    const img = c.image;
    if (!img) return;
    const s = (c.fit === 'cover' ? Math.max : Math.min)(W / img.width, H / img.height);
    ctx.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
    return;
  }
  const lines = c.text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) return;
  const measure = (t: string, px: number) => { ctx.font = fontSpec(c.font, px); return ctx.measureText(t).width; };
  const px = fitTextBlock(lines, measure, W * 0.9, H * 0.9);
  ctx.font = fontSpec(c.font, px);
  ctx.fillStyle = c.textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lh = px * 1.2;
  const top = H / 2 - (lines.length * lh) / 2 + lh / 2;
  lines.forEach((l, i) => ctx.fillText(l, W / 2, top + i * lh));
}

export interface TileOptions {
  grid: GridId;
  orientation: Orientation;
  content: PosterContent;
}

export function tileGeometry(o: Pick<TileOptions, 'grid' | 'orientation'>) {
  const { cols, rows } = GRID_PRESETS[o.grid];
  return { cols, rows, page: PAGES[o.orientation], ...tileLayout(cols, rows, PAGES[o.orientation]) };
}

function drawTile(canvas: HTMLCanvasElement, o: TileOptions, index: number) {
  const g = tileGeometry(o);
  const tile = g.tiles[index];
  const ctx = canvas.getContext('2d')!;
  const k = canvas.width / g.page.width;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, g.page.width, g.page.height);
  ctx.save();
  ctx.beginPath();
  ctx.rect(tile.inner.x, tile.inner.y, tile.inner.w, tile.inner.h);
  ctx.clip();
  ctx.translate(tile.inner.x - tile.col * g.innerW, tile.inner.y - tile.row * g.innerH);
  drawPoster(ctx, g.posterW, g.posterH, o.content);
  ctx.restore();

  // Marcas de corte en las esquinas y número de hoja en el borde blanco.
  const { x, y, w, h } = tile.inner;
  ctx.strokeStyle = '#8a97a4';
  ctx.lineWidth = 3;
  const m = TILE_MARGIN * 0.7;
  const mark = (x1: number, y1: number, x2: number, y2: number) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
  for (const [cx, cy, sx, sy] of [[x, y, -1, -1], [x + w, y, 1, -1], [x, y + h, -1, 1], [x + w, y + h, 1, 1]] as const) {
    mark(cx, cy + sy * 4, cx, cy + sy * m);
    mark(cx + sx * 4, cy, cx + sx * m, cy);
  }
  ctx.fillStyle = '#6b7a8a';
  ctx.font = '400 26px "Nunito"';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Hoja ${index + 1} de ${g.tiles.length} · fila ${tile.row + 1}, columna ${tile.col + 1}`, g.page.width / 2, g.page.height - TILE_MARGIN / 2);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

export function tileSheet(o: TileOptions): Sheet {
  const g = tileGeometry(o);
  return { count: g.tiles.length, width: g.page.width, height: g.page.height, fonts: fontsFor(o.content.font), render: (canvas, i) => drawTile(canvas, o, i) };
}
