import { useCallback, useEffect, useMemo, useState } from 'react';
import { Choice } from '../core/Choice';
import { ExportBar } from '../core/ExportBar';
import { PAGE_SIZES } from '../core/pdf';
import { Step } from '../core/Step';
import { TourButton } from '../core/TourButton';
import { useHistory, useUndoShortcuts } from '../core/useHistory';
import s from '../core/core.module.css';
import { createField, filterByPurpose, newId } from '../diplomas/defaults';
import { Editor } from '../diplomas/components/Editor';
import { PresetThumb } from '../diplomas/components/PresetThumb';
import d from '../diplomas/components/Diplomas.module.css';
import { deleteTemplate, listTemplates, saveTemplate } from '../diplomas/storage/db';
import type { Template } from '../diplomas/types';
import { buildCard, CARD_PRESETS, type Orientation } from './presets';
import { buildCardSheet } from './sheet';
import { CARDS_TOUR_STEPS } from './tour';

export function CardsTool() {
  const [orientation, setOrientation] = useState<Orientation>('landscape');
  const [dirty, setDirty] = useState(false);
  const markDirty = useCallback(() => setDirty(true), []);
  const hist = useHistory<Template | null>(null, markDirty);
  const draft = hist.value;
  const [saved, setSaved] = useState<Template[]>([]);
  const [message, setMessage] = useState('');
  useUndoShortcuts(!!draft, hist.undo, hist.redo);

  const refresh = useCallback(
    () => listTemplates().then((l) => setSaved(filterByPurpose(l, 'card'))).catch(() => setMessage('No se pudo leer el almacenamiento del navegador.')),
    [],
  );
  useEffect(() => { refresh(); }, [refresh]);

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const confirmDiscard = () => !dirty || confirm('Tienes cambios sin guardar en esta tarjeta. ¿Descartarlos?');
  const open = (t: Template, isDirty: boolean) => { hist.reset(t); setDirty(isDirty); setMessage(''); };
  const update = (fn: (t: Template) => Template) => { hist.push((x) => (x ? fn(x) : x)); setDirty(true); };

  async function save() {
    if (!draft) return;
    if (!draft.name.trim()) { setMessage('Escribe un nombre para la tarjeta antes de guardarla.'); return; }
    const toSave = { ...draft, updatedAt: Date.now() };
    await saveTemplate(toSave);
    hist.replace(toSave);
    setDirty(false);
    await refresh();
    setMessage(`Tarjeta «${toSave.name}» guardada.`);
  }

  async function remove(t: Template) {
    if (!confirm(`¿Eliminar la tarjeta «${t.name}»? Esta acción no se puede deshacer.`)) return;
    await deleteTemplate(t.id);
    await refresh();
    if (draft?.id === t.id) setDirty(true);
  }

  async function duplicate(t: Template) {
    await saveTemplate({ ...t, id: newId(), name: `${t.name} (copia)`, createdAt: Date.now(), updatedAt: Date.now() });
    await refresh();
  }

  const builders = useMemo(() => CARD_PRESETS.map((p) => ({ p, build: () => buildCard(p, orientation) })), [orientation]);
  const sheet = useMemo(() => (draft ? buildCardSheet(draft) : null), [draft]);
  const texts = draft?.fields.filter((f) => f.kind === 'custom') ?? [];

  const addText = () => update((t) => {
    const last = t.fields[t.fields.length - 1];
    const y = last ? Math.min(0.85, last.y + last.height + 0.02) : 0.4;
    return { ...t, fields: [...t.fields, createField('custom', t.height, { text: 'Nuevo texto', y, height: 0.08, fontSize: Math.round(t.height * 0.05), maxFontSize: Math.round(t.height * 0.05), minFontSize: Math.round(t.height * 0.02) })] };
  });
  const setText = (id: string, text: string) => update((t) => ({ ...t, fields: t.fields.map((f) => (f.id === id ? { ...f, text } : f)) }));
  const removeText = (id: string) => update((t) => ({ ...t, fields: t.fields.filter((f) => f.id !== id) }));

  return (
    <div>
      <div className={s.toolHead}><TourButton steps={CARDS_TOUR_STEPS} /></div>
      {message && <div className="notice notice-info" role="status">{message} <button className="link" onClick={() => setMessage('')}>Cerrar</button></div>}

      {!draft ? (
        <Step n={1} title="Elige cómo será tu tarjeta" hint="Puedes cambiar todos los textos y colores después.">
          <p className="hint">Forma de la tarjeta</p>
          <Choice tour="card-orientation" value={orientation} onChange={setOrientation} options={[
            { value: 'landscape', label: 'Horizontal', hint: 'Más ancha que alta' },
            { value: 'portrait', label: 'Vertical', hint: 'Más alta que ancha' },
          ]} />
          <h3 className={d.subTitle}>Diseños listos para usar</h3>
          <div className={d.presets} data-tour="card-presets">
            {builders.map(({ p, build }) => (
              <button key={p.id} className={d.preset} onClick={() => open(build(), true)}>
                <PresetThumb build={build} />
                <strong>{p.name}</strong>
                <small>{p.description}</small>
              </button>
            ))}
          </div>
          <h3 className={d.subTitle}>Mis tarjetas guardadas</h3>
          <div data-tour="card-saved">
            {saved.length === 0 ? <p className="hint">Aún no hay tarjetas guardadas en este dispositivo.</p> : (
              <ul className={d.templateList}>
                {saved.map((t) => (
                  <li key={t.id}>
                    <div><strong>{t.name}</strong><small>{t.width > t.height ? 'Horizontal' : 'Vertical'} · {new Date(t.updatedAt).toLocaleDateString('es-CL')}</small></div>
                    <div className={d.row}>
                      <button className="btn btn-small btn-primary" onClick={() => open(t, false)}>Abrir</button>
                      <button className="btn btn-small" onClick={() => duplicate(t)}>Duplicar</button>
                      <button className="btn btn-small btn-danger" onClick={() => remove(t)}>Eliminar</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Step>
      ) : (
        <>
          <div className={d.toolbar}>
            <input data-tour="card-name" className={d.nameInput} value={draft.name} aria-label="Nombre de la tarjeta" placeholder="Nombre de la tarjeta"
              onChange={(e) => update((t) => ({ ...t, name: e.target.value }))} />
            <button data-tour="card-save" className="btn btn-primary" onClick={save} disabled={!dirty && saved.some((x) => x.id === draft.id)}>Guardar tarjeta</button>
            <span className={d.row} data-tour="undo-redo">
              <button className="btn" onClick={hist.undo} disabled={!hist.canUndo} title="Deshacer el último cambio (Ctrl+Z)">↶ Deshacer</button>
              <button className="btn" onClick={hist.redo} disabled={!hist.canRedo} title="Volver a hacer el cambio (Ctrl+Y)">↷ Rehacer</button>
            </span>
            <button data-tour="card-close" className="btn btn-ghost" onClick={() => { if (confirmDiscard()) { hist.reset(null); setDirty(false); } }}>Cerrar tarjeta</button>
            {dirty && <span className={d.dirty}>● Cambios sin guardar</span>}
          </div>

          <Step n={1} title="Escribe los textos" hint="Cambia cada casilla por lo que quieras que diga tu tarjeta.">
            <div data-tour="card-texts">
              {texts.map((f) => (
                <div key={f.id} className={d.row} style={{ marginBottom: 8, flexWrap: 'nowrap' }}>
                  <input style={{ flex: 1, padding: '9px 11px', border: '1.5px solid var(--line)', borderRadius: 9 }} value={f.text} aria-label="Texto de la tarjeta" onChange={(e) => setText(f.id, e.target.value)} />
                  <button className="btn btn-small btn-ghost" onClick={() => removeText(f.id)}>Quitar</button>
                </div>
              ))}
            </div>
            <button className="btn btn-small" data-tour="card-add-text" onClick={addText}>+ Agregar otro texto</button>
          </Step>

          <Step n={2} title="Decora y acomoda (opcional)" hint="Haz clic en lo que quieras cambiar. Arrastra para mover y usa los puntos para agrandar o achicar.">
            <Editor template={draft} studentsText="" onChange={update} kinds={['custom']} kindLabels={{ custom: 'Texto' }} />
          </Step>

          <Step n={3} title="Descarga tu tarjeta">
            {sheet && <ExportBar sheet={sheet} fileBase={draft.name.trim() ? draft.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tarjeta' : 'tarjeta'} paper={PAGE_SIZES.A5} />}
            <p className="hint">El PDF sale en tamaño {PAGE_SIZES.A5.label}. Al imprimir, elige «tamaño real» o «100 %».</p>
          </Step>
        </>
      )}
    </div>
  );
}
