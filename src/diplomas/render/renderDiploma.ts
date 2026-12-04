import type { Field, RenderValues, Template } from '../types';

export interface RenderAssets {
  background: CanvasImageSource | null;
  logo: CanvasImageSource | null;
}

export type Canvas2D = HTMLCanvasElement | OffscreenCanvas;

const fontSpec = (f: Field, px: number) => `${f.italic ? 'italic ' : ''}${f.bold ? 700 : 400} ${px}px "${f.fontFamily}"`;

export function fieldText(f: Field, v: RenderValues): string {
  switch (f.kind) {
    case 'educator': return v.educator;
    case 'technician': return v.technician;
    case 'student': return v.student;
    case 'year': return v.year;
    default: return f.text;
  }
}

/**
 * Busca el mayor tamaño (≤ preferido, ≥ mínimo) con el que el texto cabe en el área.
 * Solo cambia el tamaño: nunca se deforma el texto.
 */
export function fitFontSize(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  f: Field,
  text: string,
  boxW: number,
  boxH: number,
  k: number,
): { size: number; fits: boolean } {
  const fitsAt = (size: number) => {
    ctx.font = fontSpec(f, size * k);
    return ctx.measureText(text).width <= boxW && size * k * 1.15 <= boxH;
  };
  if (!f.autoFit) return { size: f.fontSize, fits: fitsAt(f.fontSize) };
  const min = Math.min(f.minFontSize, f.maxFontSize);
  const max = Math.max(f.minFontSize, f.maxFontSize);
  const start = Math.min(max, Math.max(min, f.fontSize));
  if (fitsAt(start)) return { size: start, fits: true };
  if (!fitsAt(min)) return { size: min, fits: false };
  let lo = min;
  let hi = start;
  for (let i = 0; i < 14; i++) {
    const mid = (lo + hi) / 2;
    if (fitsAt(mid)) lo = mid;
    else hi = mid;
  }
  return { size: lo, fits: true };
}

/**
 * Dibuja el diploma completo. `outWidth` define la resolución de salida;
 * la geometría se deriva siempre de coordenadas relativas.
 * Devuelve true si algún texto no cupo ni con el tamaño mínimo.
 */
export function renderDiploma(
  canvas: Canvas2D,
  t: Template,
  assets: RenderAssets,
  values: RenderValues,
): { overflow: boolean } {
  const W = canvas.width;
  const H = canvas.height;
  const k = W / t.width;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = t.backgroundColor;
  ctx.fillRect(0, 0, W, H);

  if (assets.background) {
    const bw = (assets.background as { width: number }).width;
    const bh = (assets.background as { height: number }).height;
    // 'cover' para que el fondo llene el diploma sin deformarse.
    const s = Math.max(W / bw, H / bh);
    ctx.drawImage(assets.background, (W - bw * s) / 2, (H - bh * s) / 2, bw * s, bh * s);
  }

  if (t.frame.enabled) {
    const inset = 60 * k;
    ctx.strokeStyle = t.frame.color;
    ctx.lineWidth = 18 * k;
    ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
    ctx.lineWidth = 5 * k;
    ctx.strokeRect(inset + 36 * k, inset + 36 * k, W - (inset + 36 * k) * 2, H - (inset + 36 * k) * 2);
  }

  if (assets.logo) {
    const lw = (assets.logo as { width: number }).width;
    const lh = (assets.logo as { height: number }).height;
    const bx = t.logoBox.x * W, by = t.logoBox.y * H, bw = t.logoBox.width * W, bh = t.logoBox.height * H;
    const s = Math.min(bw / lw, bh / lh); // 'contain'
    ctx.drawImage(assets.logo, bx + (bw - lw * s) / 2, by + (bh - lh * s) / 2, lw * s, lh * s);
  }

  let overflow = false;
  ctx.textBaseline = 'middle';
  for (const f of t.fields) {
    if (!f.enabled) continue;
    const text = fieldText(f, values).trim();
    if (!text) continue;
    const bx = f.x * W, by = f.y * H, bw = f.width * W, bh = f.height * H;
    const { size, fits } = fitFontSize(ctx, f, text, bw, bh, k);
    if (!fits) overflow = true;
    ctx.font = fontSpec(f, size * k);
    ctx.fillStyle = f.color;
    ctx.textAlign = f.align;
    const tx = f.align === 'left' ? bx : f.align === 'right' ? bx + bw : bx + bw / 2;
    ctx.fillText(text, tx, by + bh / 2);
  }
  return { overflow };
}
