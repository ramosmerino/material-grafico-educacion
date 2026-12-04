import type { Sheet } from '../core/sheet';

export type TraceStyle = 'dotted' | 'gray';
export type LetterCase = 'asis' | 'upper' | 'lower';
export type SizeId = 'small' | 'medium' | 'large';
export type CalligraphyFont = 'Quicksand' | 'Nunito' | 'Dancing Script';

export interface CalligraphyOptions {
  words: string[];
  style: TraceStyle;
  font: CalligraphyFont;
  letterCase: LetterCase;
  size: SizeId;
  showGuides: boolean;
  nameLine: boolean;
}

/** Hoja A4 vertical a 300 dpi. Todo se dibuja en estas unidades y luego se escala. */
export const PAGE = { width: 2480, height: 3508 };
export const SIZE_FACTOR: Record<SizeId, number> = { small: 0.05, medium: 0.07, large: 0.095 };

export type RowKind = 'model' | 'trace' | 'empty';
export interface Row { kind: RowKind; top: number }
export interface Layout { fontPx: number; rowH: number; margin: number; headerY: number | null; rows: Row[] }

export function applyLetterCase(text: string, mode: LetterCase): string {
  if (mode === 'upper') return text.toLocaleUpperCase('es');
  if (mode === 'lower') return text.toLocaleLowerCase('es');
  return text;
}

/** Reparte los renglones de una hoja: uno de modelo, varios para repasar y algunos vacíos para escribir. */
export function layoutRows(size: SizeId, nameLine: boolean, W = PAGE.width, H = PAGE.height): Layout {
  const fontPx = H * SIZE_FACTOR[size];
  const rowH = fontPx * 1.9;
  const margin = W * 0.08;
  const headerY = nameLine ? H * 0.06 : null;
  const start = nameLine ? H * 0.11 : H * 0.06;
  const n = Math.max(1, Math.floor((H - start - H * 0.06) / rowH));
  const empty = n >= 6 ? 2 : n >= 3 ? 1 : 0;
  const rows: Row[] = Array.from({ length: n }, (_, i) => ({
    kind: i === 0 ? 'model' : i >= n - empty ? 'empty' : 'trace',
    top: start + i * rowH,
  }));
  return { fontPx, rowH, margin, headerY, rows };
}

export function cleanWords(words: string[]): string[] {
  return words.map((w) => w.trim()).filter(Boolean);
}

export function drawPage(canvas: HTMLCanvasElement, o: CalligraphyOptions, word: string) {
  const ctx = canvas.getContext('2d')!;
  const k = canvas.width / PAGE.width;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, PAGE.width, PAGE.height);

  const L = layoutRows(o.size, o.nameLine);
  const usable = PAGE.width - L.margin * 2;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  if (L.headerY !== null) {
    ctx.font = `700 ${PAGE.height * 0.022}px "Nunito"`;
    ctx.fillStyle = '#2b3a4a';
    ctx.fillText('Nombre:', L.margin, L.headerY);
    ctx.fillRect(L.margin + PAGE.height * 0.13, L.headerY + 6, usable - PAGE.height * 0.13, 4);
  }

  const text = applyLetterCase(word, o.letterCase);
  const weight = 700;
  ctx.font = `${weight} ${L.fontPx}px "${o.font}"`;
  const width = ctx.measureText(text).width;
  const px = width > usable ? (L.fontPx * usable) / width : L.fontPx;
  const font = `${weight} ${px}px "${o.font}"`;

  for (const row of L.rows) {
    const baseline = row.top + L.fontPx * 1.3;
    if (o.showGuides) {
      const cap = baseline - L.fontPx * 0.75;
      const mid = baseline - L.fontPx * 0.38;
      ctx.lineWidth = 3;
      ctx.setLineDash([]);
      ctx.strokeStyle = '#c9d3dc';
      line(ctx, L.margin, cap, PAGE.width - L.margin, cap);
      ctx.setLineDash([18, 16]);
      line(ctx, L.margin, mid, PAGE.width - L.margin, mid);
      ctx.setLineDash([]);
      ctx.strokeStyle = '#7f8e9c';
      ctx.lineWidth = 4;
      line(ctx, L.margin, baseline, PAGE.width - L.margin, baseline);
    }
    if (row.kind === 'empty') continue;
    ctx.font = font;
    if (row.kind === 'model') {
      ctx.fillStyle = '#2b3a4a';
      ctx.fillText(text, L.margin, baseline);
    } else if (o.style === 'gray') {
      ctx.fillStyle = '#c4ced8';
      ctx.fillText(text, L.margin, baseline);
    } else {
      ctx.strokeStyle = '#6b7a8a';
      ctx.lineWidth = Math.max(3, px * 0.022);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash([px * 0.001, px * 0.045]);
      ctx.strokeText(text, L.margin, baseline);
      ctx.setLineDash([]);
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

function line(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/** Una hoja por palabra. Devuelve null si no hay palabras. */
export function buildCalligraphySheet(o: CalligraphyOptions): Sheet | null {
  const words = cleanWords(o.words);
  if (words.length === 0) return null;
  return {
    count: words.length,
    width: PAGE.width,
    height: PAGE.height,
    fonts: [
      { fontFamily: o.font, bold: true, italic: false },
      { fontFamily: 'Nunito', bold: true, italic: false },
    ],
    render: (canvas, i) => drawPage(canvas, { ...o, words }, words[i]),
  };
}

