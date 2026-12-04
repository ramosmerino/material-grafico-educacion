import { useEffect, useRef, useState } from 'react';
import { ensureFonts } from '../../core/fonts';
import { KIND_LABELS } from '../defaults';
import { templateFontSpecs } from '../render/fontSpecs';
import { renderDiploma } from '../render/renderDiploma';
import type { Box, RenderValues, Template } from '../types';
import { useBitmap, useBitmapMap } from './useBitmap';
import s from './Diplomas.module.css';

export type Selection = string | 'logo' | null;
type Handle = 'move' | 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';
const HANDLES: Exclude<Handle, 'move'>[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
const MIN = 0.02;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

interface Props {
  template: Template;
  values: RenderValues;
  selected: Selection;
  onSelect: (s: Selection) => void;
  onBox: (id: string, box: Box) => void;
}

export function EditorCanvas({ template: t, values, selected, onSelect, onBox }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cssWidth, setCssWidth] = useState(0);
  const bg = useBitmap(t.background);
  const logo = useBitmap(t.logo);
  const images = useBitmapMap((t.decorations ?? []).map((x) => ({ id: x.id, blob: x.image })));
  const signatures = useBitmapMap((t.signatures ?? []).map((x) => ({ id: x.id, blob: x.image })));

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setCssWidth(el.clientWidth));
    ro.observe(el);
    setCssWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  // Vista previa: mismo motor que la exportación, a la resolución de pantalla.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !cssWidth) return;
    let cancelled = false;
    ensureFonts(templateFontSpecs(t)).then(() => {
      if (cancelled) return;
      const w = Math.round(cssWidth * (window.devicePixelRatio || 1));
      canvas.width = w;
      canvas.height = Math.round((w * t.height) / t.width);
      renderDiploma(canvas, t, { background: bg, logo, signatures, images }, values);
    });
    return () => { cancelled = true; };
  }, [t, values, bg, logo, signatures, images, cssWidth]);

  function startDrag(e: React.PointerEvent, id: string, box: Box, mode: Handle) {
    e.preventDefault();
    e.stopPropagation();
    onSelect(id);
    const rect = wrapRef.current!.getBoundingClientRect();
    const sx = e.clientX, sy = e.clientY;
    const move = (ev: PointerEvent) => {
      const dx = (ev.clientX - sx) / rect.width;
      const dy = (ev.clientY - sy) / rect.height;
      let { x, y, width, height } = box;
      if (mode === 'move') {
        x = clamp(box.x + dx, 0, 1 - width);
        y = clamp(box.y + dy, 0, 1 - height);
      } else {
        if (mode.includes('e')) width = clamp(box.width + dx, MIN, 1 - box.x);
        if (mode.includes('s')) height = clamp(box.height + dy, MIN, 1 - box.y);
        if (mode.includes('w')) {
          const nx = clamp(box.x + dx, 0, box.x + box.width - MIN);
          width = box.x + box.width - nx;
          x = nx;
        }
        if (mode.includes('n')) {
          const ny = clamp(box.y + dy, 0, box.y + box.height - MIN);
          height = box.y + box.height - ny;
          y = ny;
        }
      }
      onBox(id, { x, y, width, height });
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  // Los adornos van primero en el DOM para quedar debajo y no tapar los textos al hacer clic.
  const items: { id: string; box: Box; label: string; dim: boolean }[] = (t.decorations ?? []).map((d) => ({
    id: d.id, box: d, label: 'Adorno', dim: false,
  }));
  for (const f of t.fields) items.push({ id: f.id, box: f, label: f.kind === 'custom' ? f.text || 'Texto' : KIND_LABELS[f.kind], dim: !f.enabled });
  for (const g of t.signatures ?? []) items.push({ id: g.id, box: g, label: `Firma${g.label ? `: ${g.label}` : ''}`, dim: false });
  if (t.logo) items.push({ id: 'logo', box: t.logoBox, label: 'Insignia', dim: false });

  return (
    <div className={s.stageOuter}>
      <div
        ref={wrapRef}
        className={s.stage}
        style={{ ['--ar' as string]: t.width / t.height }}
        onPointerDown={() => onSelect(null)}
      >
        <canvas ref={canvasRef} className={s.stageCanvas} />
        {/* Controles de edición: viven en el DOM, nunca en el canvas exportado. */}
        {items.map(({ id, box, label, dim }) => (
          <div
            key={id}
            className={`${s.fieldBox} ${selected === id ? s.fieldSelected : ''} ${dim ? s.fieldDim : ''}`}
            style={{ left: `${box.x * 100}%`, top: `${box.y * 100}%`, width: `${box.width * 100}%`, height: `${box.height * 100}%` }}
            onPointerDown={(e) => startDrag(e, id, box, 'move')}
          >
            <span className={s.fieldTag}>{label}{dim ? ' (oculto)' : ''}</span>
            {selected === id && HANDLES.map((h) => (
              <span key={h} className={`${s.handle} ${s['h_' + h]}`} onPointerDown={(e) => startDrag(e, id, box, h)} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
