import { useRef } from 'react';
import { PRESETS, type Preset } from '../presets';
import type { Template } from '../types';
import { PresetThumb } from './PresetThumb';
import s from './Diplomas.module.css';

interface Props {
  saved: Template[];
  currentId?: string;
  onScratch: () => void;
  onImage: (file: File) => void;
  onPreset: (p: Preset) => void;
  onOpen: (t: Template) => void;
  onDuplicate: (t: Template) => void;
  onDelete: (t: Template) => void;
}

export function TemplateStart({ saved, currentId, onScratch, onImage, onPreset, onOpen, onDuplicate, onDelete }: Props) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div>
      <div className={s.cards} data-tour="start-cards">
        <button className={s.card} onClick={onScratch}>
          <span className={s.cardIcon}>✏️</span>
          <strong>Crear diploma desde cero</strong>
          <small>Diseña el diploma con fondo, insignia y textos.</small>
        </button>
        <button className={s.card} onClick={() => input.current?.click()}>
          <span className={s.cardIcon}>🖼️</span>
          <strong>Usar una imagen PNG como plantilla</strong>
          <small>Sube tu diploma ya diseñado y marca dónde van los datos.</small>
        </button>
        <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" hidden
          onChange={(e) => { const f = e.target.files?.[0]; if (f) onImage(f); e.target.value = ''; }} />
      </div>

      <div data-tour="saved-templates">
      <h3 className={s.subTitle}>Diseños listos para usar</h3>
      <p className="hint">Elige uno y cámbiale lo que quieras: textos, colores y letras.</p>
      <div className={s.presets} data-tour="presets">
        {PRESETS.map((p) => (
          <button key={p.id} className={s.preset} onClick={() => onPreset(p)}>
            <PresetThumb build={p.build} />
            <strong>{p.name}</strong>
            <small>{p.description}</small>
          </button>
        ))}
      </div>

      <h3 className={s.subTitle}>Mis plantillas guardadas</h3>
      {saved.length === 0 ? (
        <p className="hint">Aún no hay plantillas guardadas en este dispositivo.</p>
      ) : (
        <ul className={s.templateList}>
          {saved.map((t) => (
            <li key={t.id} className={t.id === currentId ? s.current : ''}>
              <div>
                <strong>{t.name}</strong>
                <small>{t.mode === 'scratch' ? 'Desde cero' : 'Imagen PNG'} · año {t.generation.year} · {new Date(t.updatedAt).toLocaleDateString('es-CL')}</small>
              </div>
              <div className={s.row}>
                <button className="btn btn-small btn-primary" onClick={() => onOpen(t)}>Abrir</button>
                <button className="btn btn-small" onClick={() => onDuplicate(t)}>Duplicar</button>
                <button className="btn btn-small btn-danger" onClick={() => onDelete(t)}>Eliminar</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      </div>
    </div>
  );
}
