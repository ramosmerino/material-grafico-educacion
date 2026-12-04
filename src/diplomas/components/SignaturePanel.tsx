import { FONT_OPTIONS } from '../../core/fonts';
import type { Signature } from '../types';
import { BoxInputs, ImagePicker } from './PanelParts';
import s from './Diplomas.module.css';

interface Props {
  signature: Signature;
  onChange: (p: Partial<Signature>) => void;
  onRemove: () => void;
}

export function SignaturePanel({ signature: g, onChange, onRemove }: Props) {
  return (
    <aside className={s.panel} data-tour="properties">
      <h3>Firma</h3>
      <label className="field" data-tour="signature-label"><span>Texto bajo la firma</span>
        <input value={g.label} placeholder="Por ejemplo: Directora" onChange={(e) => onChange({ label: e.target.value })} /></label>
      <div data-tour="signature-image">
        <ImagePicker label="Imagen de la firma (opcional)" blob={g.image} onPick={(f) => onChange({ image: f })} onClear={() => onChange({ image: null })} />
        <p className="hint">Firma en papel blanco, escanéala o tómale una foto y súbela. El blanco del papel se vuelve transparente. Si no subes imagen, quedará el espacio para firmar a mano.</p>
      </div>
      <label className={s.check}>
        <input type="checkbox" checked={g.showLine} onChange={(e) => onChange({ showLine: e.target.checked })} />
        Mostrar línea de firma
      </label>
      <BoxInputs box={g} onChange={onChange} />
      <label className="field"><span>Tipografía</span>
        <select value={g.fontFamily} onChange={(e) => onChange({ fontFamily: e.target.value })}>
          {FONT_OPTIONS.map((o) => <option key={o} value={o} style={{ fontFamily: o }}>{o}</option>)}
        </select></label>
      <label className="field"><span>Color de la línea y el texto</span>
        <input type="color" value={g.color} onChange={(e) => onChange({ color: e.target.value })} /></label>
      <button className="btn btn-danger btn-small" onClick={onRemove}>Eliminar firma</button>
    </aside>
  );
}
