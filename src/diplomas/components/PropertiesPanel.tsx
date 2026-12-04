import { FONT_OPTIONS } from '../../core/fonts';
import { KIND_LABELS } from '../defaults';
import type { Align, Box, Field, Template } from '../types';
import type { Selection } from './EditorCanvas';
import s from './Diplomas.module.css';

interface Props {
  template: Template;
  selected: Selection;
  onField: (id: string, patch: Partial<Field>) => void;
  onTemplate: (patch: Partial<Template>) => void;
  onRemoveField: (id: string) => void;
}

function Num({ label, value, onChange, step = 1, min = 0, max, suffix }: {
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

const pct = (v: number) => Math.round(v * 1000) / 10;

function BoxInputs({ box, onChange }: { box: Box; onChange: (b: Partial<Box>) => void }) {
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

function ImagePicker({ label, blob, onPick, onClear }: { label: string; blob: Blob | null; onPick: (f: File) => void; onClear: () => void }) {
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

export function PropertiesPanel({ template: t, selected, onField, onTemplate, onRemoveField }: Props) {
  if (selected === 'logo') {
    return (
      <aside className={s.panel} data-tour="properties">
        <h3>Insignia del establecimiento</h3>
        <BoxInputs box={t.logoBox} onChange={(b) => onTemplate({ logoBox: { ...t.logoBox, ...b } })} />
        <ImagePicker label="Imagen (PNG)" blob={t.logo} onPick={(f) => onTemplate({ logo: f })} onClear={() => onTemplate({ logo: null })} />
        <p className="hint">La insignia se ajusta dentro del recuadro sin deformarse.</p>
      </aside>
    );
  }

  const f = t.fields.find((x) => x.id === selected);
  if (f) {
    const set = (p: Partial<Field>) => onField(f.id, p);
    return (
      <aside className={s.panel} data-tour="properties">
        <h3>{KIND_LABELS[f.kind]}</h3>
        <label className={s.check} data-tour="field-enabled">
          <input type="checkbox" checked={f.enabled} onChange={(e) => set({ enabled: e.target.checked })} />
          Mostrar en el diploma
        </label>
        {f.kind === 'custom' && (
          <label className="field"><span>Texto</span>
            <input value={f.text} onChange={(e) => set({ text: e.target.value })} /></label>
        )}
        <div data-tour="field-box"><BoxInputs box={f} onChange={set} /></div>
        <label className="field" data-tour="field-font"><span>Tipografía</span>
          <select value={f.fontFamily} onChange={(e) => set({ fontFamily: e.target.value })}>
            {FONT_OPTIONS.map((o) => <option key={o} value={o} style={{ fontFamily: o }}>{o}</option>)}
          </select></label>
        <div className={s.grid2}>
          <Num label="Tamaño" suffix="px" value={f.fontSize} min={4} onChange={(v) => set({ fontSize: v })} />
          <label className="field"><span>Color</span>
            <input type="color" value={f.color} onChange={(e) => set({ color: e.target.value })} /></label>
        </div>
        <div className={s.row} data-tour="field-style">
          {(['left', 'center', 'right'] as Align[]).map((a) => (
            <button key={a} className={`btn btn-small ${f.align === a ? 'btn-on' : ''}`} onClick={() => set({ align: a })}
              title={{ left: 'Izquierda', center: 'Centro', right: 'Derecha' }[a]}>
              {{ left: '⇤', center: '↔', right: '⇥' }[a]}
            </button>
          ))}
          <button className={`btn btn-small ${f.bold ? 'btn-on' : ''}`} onClick={() => set({ bold: !f.bold })}><b>N</b></button>
          <button className={`btn btn-small ${f.italic ? 'btn-on' : ''}`} onClick={() => set({ italic: !f.italic })}><i>K</i></button>
        </div>
        <label className={s.check} data-tour="field-autofit">
          <input type="checkbox" checked={f.autoFit} onChange={(e) => set({ autoFit: e.target.checked })} />
          Ajustar texto automáticamente
        </label>
        {f.autoFit && (
          <div className={s.grid2}>
            <Num label="Mínimo" suffix="px" value={f.minFontSize} min={4} onChange={(v) => set({ minFontSize: v })} />
            <Num label="Máximo" suffix="px" value={f.maxFontSize} min={4} onChange={(v) => set({ maxFontSize: v })} />
          </div>
        )}
        <p className="hint">Los tamaños están en píxeles de la imagen original ({t.width}×{t.height}).</p>
        <button className="btn btn-danger btn-small" onClick={() => onRemoveField(f.id)}>Eliminar campo</button>
      </aside>
    );
  }

  return (
    <aside className={s.panel} data-tour="properties">
      <h3>{t.mode === 'scratch' ? 'Diseño del diploma' : 'Plantilla'}</h3>
      {t.mode === 'scratch' ? (
        <>
          <label className="field"><span>Color de fondo</span>
            <input type="color" value={t.backgroundColor} onChange={(e) => onTemplate({ backgroundColor: e.target.value })} /></label>
          <ImagePicker label="Imagen de fondo (opcional)" blob={t.background} onPick={(f) => onTemplate({ background: f })} onClear={() => onTemplate({ background: null })} />
          <label className={s.check}>
            <input type="checkbox" checked={t.frame.enabled} onChange={(e) => onTemplate({ frame: { ...t.frame, enabled: e.target.checked } })} />
            Marco decorativo
          </label>
          {t.frame.enabled && (
            <label className="field"><span>Color del marco</span>
              <input type="color" value={t.frame.color} onChange={(e) => onTemplate({ frame: { ...t.frame, color: e.target.value } })} /></label>
          )}
          <ImagePicker label="Insignia del establecimiento (PNG)" blob={t.logo} onPick={(f) => onTemplate({ logo: f })} onClear={() => onTemplate({ logo: null })} />
        </>
      ) : (
        <p className="hint">Tu imagen ya contiene el diseño. Agrega los campos variables y arrástralos al lugar correcto.</p>
      )}
      <p className="hint">Haz clic en un campo del diploma para editarlo. Arrástralo para moverlo y usa los puntos para cambiar su tamaño.</p>
      <p className="hint">Tamaño de exportación: {t.width}×{t.height} px.</p>
    </aside>
  );
}
