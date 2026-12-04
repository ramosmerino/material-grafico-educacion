import { STICKERS } from '../defaults';
import { SHAPE_ICONS, SHAPE_LABELS, type ShapeKind } from '../render/shapes';
import s from './Diplomas.module.css';

interface Props {
  onEmoji: (emoji: string) => void;
  onShape: (shape: ShapeKind) => void;
  onImage: (file: File) => void;
  onClose: () => void;
}

/** Bandeja para elegir un adorno: dibujitos, formas o una imagen propia. */
export function DecorationTray({ onEmoji, onShape, onImage, onClose }: Props) {
  return (
    <div className={s.tray} data-tour="decoration-tray">
      <div className={s.trayHead}>
        <strong>Elige un adorno</strong>
        <button className="btn btn-small btn-ghost" onClick={onClose}>Cerrar</button>
      </div>
      <p className="hint">Dibujitos</p>
      <div className={s.stickerGrid}>
        {STICKERS.map((e) => <button key={e} className={s.sticker} onClick={() => onEmoji(e)} aria-label={`Agregar ${e}`}>{e}</button>)}
      </div>
      <p className="hint">Formas de color</p>
      <div className={s.row}>
        {(Object.keys(SHAPE_LABELS) as ShapeKind[]).map((k) => (
          <button key={k} className="btn btn-small" onClick={() => onShape(k)}>{SHAPE_ICONS[k]} {SHAPE_LABELS[k]}</button>
        ))}
      </div>
      <p className="hint">Tu propia imagen</p>
      <label className="btn btn-small">
        Subir imagen
        <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) onImage(f); e.target.value = ''; }} />
      </label>
    </div>
  );
}
