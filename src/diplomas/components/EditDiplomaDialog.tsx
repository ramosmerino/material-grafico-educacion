import { useEffect, useMemo, useRef, useState } from 'react';
import { ensureFonts } from '../../core/fonts';
import { TourButton } from '../../core/TourButton';
import { closeAssets, makeCanvases, renderOne } from '../generation/generateBatch';
import { commonValues } from '../generation/values';
import { renderDiploma, SCALE_MAX, SCALE_MIN, stepScale } from '../render/renderDiploma';
import { templateFontSpecs } from '../render/fontSpecs';
import type { GeneratedDiploma, Template } from '../types';
import { useBitmap, useBitmapMap } from './useBitmap';
import { EDIT_TOUR_STEPS } from '../tour';
import s from './Diplomas.module.css';

interface Props {
  diploma: GeneratedDiploma;
  /** Plantilla con la que se generó el lote. */
  template: Template;
  onSave: (patch: Partial<GeneratedDiploma>) => void;
  onClose: () => void;
}

export function EditDiplomaDialog({ diploma, template: t, onSave, onClose }: Props) {
  const [name, setName] = useState(diploma.student);
  const [scale, setScale] = useState(diploma.scale ?? 1);
  const [fits, setFits] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bg = useBitmap(t.background);
  const logo = useBitmap(t.logo);
  const images = useBitmapMap((t.decorations ?? []).map((x) => ({ id: x.id, blob: x.image })));
  const signatures = useBitmapMap((t.signatures ?? []).map((x) => ({ id: x.id, blob: x.image })));
  const common = useMemo(() => commonValues(t), [t]);
  const trimmed = name.trim();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    ensureFonts(templateFontSpecs(t)).then(() => {
      if (cancelled) return;
      canvas.width = 1000;
      canvas.height = Math.round((1000 * t.height) / t.width);
      const r = renderDiploma(canvas, t, { background: bg, logo, signatures, images }, { ...common, student: trimmed || ' ' }, { studentScale: scale });
      setFits(!r.overflow);
    });
    return () => { cancelled = true; };
  }, [t, common, trimmed, scale, bg, logo, signatures, images]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  async function save() {
    if (!trimmed) return;
    setSaving(true);
    setError('');
    const assets = {
      background: t.background ? await createImageBitmap(t.background) : null,
      logo: t.logo ? await createImageBitmap(t.logo) : null,
      signatures: new Map(await Promise.all((t.signatures ?? []).filter((x) => x.image).map(async (x) => [x.id, await createImageBitmap(x.image!)] as const))),
      images: new Map(await Promise.all((t.decorations ?? []).filter((x) => x.image).map(async (x) => [x.id, await createImageBitmap(x.image!)] as const))),
    };
    try {
      await ensureFonts(templateFontSpecs(t));
      const { canvas, thumb } = makeCanvases(t);
      const r = await renderOne(canvas, thumb, t, assets, { ...common, student: trimmed }, scale);
      onSave({ student: trimmed, blob: r.blob, thumbUrl: URL.createObjectURL(r.thumbBlob), overflow: r.overflow, scale });
    } catch {
      setError('No se pudo guardar el cambio. Inténtalo de nuevo.');
      setSaving(false);
    } finally {
      closeAssets(assets);
    }
  }

  return (
    <div className={s.overlay} role="dialog" aria-modal="true" aria-label="Editar diploma">
      <div className={s.dialog}>
        <div className={s.dialogHead}>
          <h3>Editar este diploma</h3>
          <TourButton steps={EDIT_TOUR_STEPS} />
        </div>
        <p className="hint">Los cambios son solo para este diploma. Los demás no se modifican.</p>
        <div className={s.dialogBody}>
          <div data-tour="edit-preview">
            <canvas ref={canvasRef} className={s.dialogCanvas} />
            {!fits && <div className="notice notice-warn">El nombre no cabe en el espacio. Prueba con «Letra más pequeña» o un nombre más corto.</div>}
          </div>
          <div>
            <label className="field" data-tour="edit-name"><span>Nombre del alumno</span>
              <input value={name} onChange={(e) => setName(e.target.value)} autoFocus /></label>
            {!trimmed && <div className="notice notice-warn">Escribe un nombre.</div>}
            <div className="field" data-tour="edit-size">
              <span>Tamaño de la letra del nombre: {Math.round(scale * 100)} %</span>
              <div className={s.row}>
                <button className="btn" onClick={() => setScale((v) => stepScale(v, -1))} disabled={scale <= SCALE_MIN}>➖ Letra más pequeña</button>
                <button className="btn" onClick={() => setScale((v) => stepScale(v, 1))} disabled={scale >= SCALE_MAX}>➕ Letra más grande</button>
                <button className="btn btn-ghost" onClick={() => setScale(1)} disabled={scale === 1}>Volver al tamaño original</button>
              </div>
            </div>
          </div>
        </div>
        {error && <div className="notice notice-error">{error}</div>}
        <div className={s.row} style={{ justifyContent: 'flex-end', marginTop: 14 }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" data-tour="edit-save" onClick={save} disabled={!trimmed || saving}>{saving ? 'Guardando…' : 'Guardar cambios'}</button>
        </div>
      </div>
    </div>
  );
}
