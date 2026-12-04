import { STICKERS } from '../defaults';
import { SHAPE_ICONS, SHAPE_LABELS, type ShapeKind } from '../render/shapes';
import type { Decoration } from '../types';
import { BoxInputs, ImagePicker } from './PanelParts';
import s from './Diplomas.module.css';

interface Props {
  decoration: Decoration;
  onChange: (p: Partial<Decoration>) => void;
  onRemove: () => void;
  onDuplicate: () => void;
  onOrder: (to: 'front' | 'back') => void;
}

export function DecorationPanel({ decoration: d, onChange, onRemove, onDuplicate, onOrder }: Props) {
  return (
    <aside className={s.panel} data-tour="properties">
      <h3>Adorno</h3>
      {d.kind === 'emoji' && (
        <div className="field" data-tour="decoration-look">
          <span>Dibujito</span>
          <div className={s.stickerGrid}>
            {STICKERS.map((e) => (
              <button key={e} className={`${s.sticker} ${d.emoji === e ? s.stickerOn : ''}`} onClick={() => onChange({ emoji: e })} aria-label={`Usar ${e}`}>{e}</button>
            ))}
          </div>
        </div>
      )}
      {d.kind === 'shape' && (
        <div data-tour="decoration-look">
          <div className="field">
            <span>Forma</span>
            <div className={s.row}>
              {(Object.keys(SHAPE_LABELS) as ShapeKind[]).map((k) => (
                <button key={k} className={`btn btn-small ${d.shape === k ? 'btn-on' : ''}`} title={SHAPE_LABELS[k]} onClick={() => onChange({ shape: k })}>{SHAPE_ICONS[k]}</button>
              ))}
            </div>
          </div>
          <label className="field"><span>Color</span>
            <input type="color" value={d.color} onChange={(e) => onChange({ color: e.target.value })} /></label>
        </div>
      )}
      {d.kind === 'image' && (
        <div data-tour="decoration-look">
          <ImagePicker label="Imagen" blob={d.image} onPick={(f) => onChange({ image: f })} onClear={() => onChange({ image: null })} />
          <p className="hint">Funciona mejor con imágenes PNG de fondo transparente.</p>
        </div>
      )}
      <BoxInputs box={d} onChange={onChange} />
      <p className="hint">También puedes arrastrarlo en el diploma y cambiar su tamaño con los puntos.</p>
      <div className={s.row} data-tour="decoration-order">
        <button className="btn btn-small" onClick={() => onOrder('front')} title="Ponerlo encima de lo demás">Traer al frente</button>
        <button className="btn btn-small" onClick={() => onOrder('back')} title="Ponerlo detrás de lo demás">Enviar atrás</button>
      </div>
      <div className={s.row} style={{ marginTop: 10 }}>
        <button className="btn btn-small" onClick={onDuplicate}>Copiar adorno</button>
        <button className="btn btn-danger btn-small" onClick={onRemove}>Eliminar adorno</button>
      </div>
    </aside>
  );
}
