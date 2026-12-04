import { useEffect, useRef } from 'react';
import { ensureFonts } from '../../core/fonts';
import { renderDiploma } from '../render/renderDiploma';
import type { Template } from '../types';

const SAMPLE = { educator: 'Nombre educadora', technician: 'Nombre técnico', student: 'Martina González', year: String(new Date().getFullYear()) };

/** Miniatura de un diseño, dibujada con el mismo motor que el diploma final. */
export function PresetThumb({ build }: { build: () => Template }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const t = build();
    let cancelled = false;
    ensureFonts(t.fields).then(() => {
      if (cancelled) return;
      canvas.width = 360;
      canvas.height = Math.round((360 * t.height) / t.width);
      renderDiploma(canvas, t, { background: null, logo: null }, SAMPLE);
    });
    return () => { cancelled = true; };
  }, [build]);
  return <canvas ref={ref} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 6, border: '1px solid #e6dfd3' }} aria-hidden />;
}
