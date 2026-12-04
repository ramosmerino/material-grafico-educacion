import { createField } from '../defaults';
import { drawShape } from './shapes';
import type { Box, Decoration, Field, RenderValues, Signature, Template } from '../types';

export interface RenderAssets {
  background: CanvasImageSource | null;
  logo: CanvasImageSource | null;
  /** Imágenes de firma, por id de firma. */
  signatures?: ReadonlyMap<string, CanvasImageSource>;
  /** Imágenes de adornos, por id de adorno. */
  images?: ReadonlyMap<string, CanvasImageSource>;
}

export type Canvas2D = HTMLCanvasElement | OffscreenCanvas;

const fontSpec = (f: Field, px: number) => `${f.italic ? 'italic ' : ''}${f.bold ? 700 : 400} ${px}px "${f.fontFamily}"`;

/** Reparto vertical de una firma dentro de su recuadro (valores relativos al recuadro). */
export const SIGNATURE_LAYOUT = { imageBottom: 0.6, lineY: 0.62, lineThickness: 0.012, labelTop: 0.66 };

export function signatureRects(box: Box, W: number, H: number) {
  const bx = box.x * W, by = box.y * H, bw = box.width * W, bh = box.height * H;
  const L = SIGNATURE_LAYOUT;
  return {
    image: { x: bx, y: by, width: bw, height: bh * L.imageBottom },
    line: { x: bx, y: by + bh * L.lineY, width: bw, height: Math.max(1, bh * L.lineThickness) },
    label: { x: bx, y: by + bh * L.labelTop, width: bw, height: bh * (1 - L.labelTop) },
  };
}

function drawSignature(
  ctx: CanvasRenderingContext2D, sig: Signature, img: CanvasImageSource | undefined, W: number, H: number, k: number,
): boolean {
  const r = signatureRects(sig, W, H);
  if (img) {
    const iw = (img as { width: number }).width, ih = (img as { height: number }).height;
    const s = Math.min(r.image.width / iw, r.image.height / ih);
    ctx.save();
    // «multiply» hace transparente el blanco de una foto de firma sobre papel.
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(img, r.image.x + (r.image.width - iw * s) / 2, r.image.y + (r.image.height - ih * s), iw * s, ih * s);
    ctx.restore();
  }
  if (sig.showLine) {
    ctx.fillStyle = sig.color;
    ctx.fillRect(r.line.x, r.line.y, r.line.width, r.line.height);
  }
  const label = sig.label.trim();
  if (!label) return true;
  const f = createField('custom', 0, {
    text: label, fontFamily: sig.fontFamily, fontSize: sig.fontSize, maxFontSize: sig.fontSize,
    minFontSize: Math.round(sig.fontSize * 0.4), color: sig.color, bold: false,
  });
  const { size, fits } = fitFontSize(ctx, f, label, r.label.width, r.label.height, k);
  ctx.font = fontSpec(f, size * k);
  ctx.fillStyle = sig.color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, r.label.x + r.label.width / 2, r.label.y + r.label.height / 2);
  return fits;
}

export const SCALE_MIN = 0.5;
export const SCALE_MAX = 1.5;

/** Sube o baja el tamaño de letra en pasos de 10 %, entre 50 % y 150 %. */
export function stepScale(scale: number, dir: 1 | -1): number {
  const next = Math.round((scale + dir * 0.1) * 10) / 10;
  return Math.min(SCALE_MAX, Math.max(SCALE_MIN, next));
}

/** Copia del campo con el tamaño de letra multiplicado por k. */
export function scaleField(f: Field, k: number): Field {
  if (k === 1) return f;
  return { ...f, fontSize: f.fontSize * k, minFontSize: f.minFontSize * k, maxFontSize: f.maxFontSize * k };
}

export interface RenderOptions {
  /** Multiplica el tamaño de letra del nombre del alumno (edición individual). */
  studentScale?: number;
}

export const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

function drawDecoration(ctx: CanvasRenderingContext2D, d: Decoration, img: CanvasImageSource | undefined, W: number, H: number) {
  const x = d.x * W, y = d.y * H, w = d.width * W, h = d.height * H;
  if (d.kind === 'shape') {
    drawShape(ctx, d.shape, x, y, w, h, d.color);
  } else if (d.kind === 'emoji') {
    ctx.font = `${Math.min(w, h) * 0.85}px ${EMOJI_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(d.emoji, x + w / 2, y + h / 2);
  } else if (img) {
    const iw = (img as { width: number }).width, ih = (img as { height: number }).height;
    const s = Math.min(w / iw, h / ih);
    ctx.drawImage(img, x + (w - iw * s) / 2, y + (h - ih * s) / 2, iw * s, ih * s);
  }
}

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
  opts: RenderOptions = {},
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

  for (const d of t.decorations ?? []) drawDecoration(ctx, d, assets.images?.get(d.id), W, H);

  if (assets.logo) {
    const lw = (assets.logo as { width: number }).width;
    const lh = (assets.logo as { height: number }).height;
    const bx = t.logoBox.x * W, by = t.logoBox.y * H, bw = t.logoBox.width * W, bh = t.logoBox.height * H;
    const s = Math.min(bw / lw, bh / lh); // 'contain'
    ctx.drawImage(assets.logo, bx + (bw - lw * s) / 2, by + (bh - lh * s) / 2, lw * s, lh * s);
  }

  let overflow = false;
  ctx.textBaseline = 'middle';
  for (const f0 of t.fields) {
    if (!f0.enabled) continue;
    const f = f0.kind === 'student' ? scaleField(f0, opts.studentScale ?? 1) : f0;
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
  for (const sig of t.signatures ?? []) {
    if (!drawSignature(ctx, sig, assets.signatures?.get(sig.id), W, H, k)) overflow = true;
  }
  return { overflow };
}
