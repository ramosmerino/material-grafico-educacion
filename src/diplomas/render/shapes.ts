export type ShapeKind = 'star' | 'heart' | 'circle' | 'rect' | 'triangle' | 'line';

export const SHAPE_LABELS: Record<ShapeKind, string> = {
  star: 'Estrella',
  heart: 'Corazón',
  circle: 'Círculo',
  rect: 'Rectángulo',
  triangle: 'Triángulo',
  line: 'Línea',
};
export const SHAPE_ICONS: Record<ShapeKind, string> = { star: '★', heart: '♥', circle: '●', rect: '■', triangle: '▲', line: '━' };

/** Puntos de una estrella de n puntas inscrita en una elipse; la primera punta mira hacia arriba. */
export function starPoints(cx: number, cy: number, rx: number, ry: number, n = 5, inner = 0.45): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? 1 : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    pts.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]);
  }
  return pts;
}

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** Dibuja una forma rellena dentro del recuadro (x, y, w, h). */
export function drawShape(ctx: Ctx, shape: ShapeKind, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  switch (shape) {
    case 'rect':
      ctx.fillRect(x, y, w, h);
      return;
    case 'line': {
      const t = Math.max(2, Math.min(w, h) * 0.12);
      ctx.fillRect(x, y + (h - t) / 2, w, t);
      return;
    }
    case 'circle':
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    case 'triangle':
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      ctx.fill();
      return;
    case 'star': {
      const pts = starPoints(x + w / 2, y + h / 2, w / 2, h / 2);
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.closePath();
      ctx.fill();
      return;
    }
    case 'heart': {
      const X = (v: number) => x + v * w;
      const Y = (v: number) => y + v * h;
      ctx.beginPath();
      ctx.moveTo(X(0.5), Y(0.95));
      ctx.bezierCurveTo(X(0.1), Y(0.65), X(-0.05), Y(0.3), X(0.2), Y(0.12));
      ctx.bezierCurveTo(X(0.35), Y(0), X(0.5), Y(0.1), X(0.5), Y(0.25));
      ctx.bezierCurveTo(X(0.5), Y(0.1), X(0.65), Y(0), X(0.8), Y(0.12));
      ctx.bezierCurveTo(X(1.05), Y(0.3), X(0.9), Y(0.65), X(0.5), Y(0.95));
      ctx.closePath();
      ctx.fill();
      return;
    }
  }
}
