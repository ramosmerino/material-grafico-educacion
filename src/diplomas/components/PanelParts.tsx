import type { Box } from '../types';
import s from './Diplomas.module.css';

export function Num({ label, value, onChange, step = 1, min = 0, max, suffix }: {
  label: string; value: number; onChange: (v: number) => void; step?: number; min?: number; max?: number; suffix?: string;
}) {
  return (
    <label className="field">
      <span>{label}{suffix ? ` (${suffix})` : ''}</span>
      <input type="number" value={Number.isFinite(value) ? value : ''} step={step} min={min} max={max}
        onChange={(e) => { const v = parseFloat(e.target.value); if (!Number.isNaN(v)) onChange(v); }} />
    </label>
  );
}

export const pct = (v: number) => Math.round(v * 1000) / 10;

export function BoxInputs({ box, onChange }: { box: Box; onChange: (b: Partial<Box>) => void }) {
  const set = (k: keyof Box, max: number) => (v: number) => onChange({ [k]: Math.min(max, Math.max(0, v)) / 100 });
  return (
    <div className={s.grid2}>
      <Num label="Posición X" suffix="%" value={pct(box.x)} step={0.5} max={100} onChange={set('x', 100)} />
      <Num label="Posición Y" suffix="%" value={pct(box.y)} step={0.5} max={100} onChange={set('y', 100)} />
      <Num label="Ancho" suffix="%" value={pct(box.width)} step={0.5} max={100} onChange={set('width', 100)} />
      <Num label="Alto" suffix="%" value={pct(box.height)} step={0.5} max={100} onChange={set('height', 100)} />
    </div>
  );
}

export function ImagePicker({ label, blob, onPick, onClear }: { label: string; blob: Blob | null; onPick: (f: File) => void; onClear: () => void }) {
  return (
    <div className="field">
      <span>{label}</span>
      <div className={s.row}>
        <label className="btn btn-small">
          {blob ? 'Cambiar imagen' : 'Subir imagen'}
          <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) onPick(f); e.target.value = ''; }} />
        </label>
        {blob && <button className="btn btn-small btn-ghost" onClick={onClear}>Quitar</button>}
      </div>
    </div>
  );
}
