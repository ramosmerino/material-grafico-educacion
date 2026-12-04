import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useHistory, useUndoShortcuts } from '../../core/useHistory';
import { createImageTemplate, createScratchTemplate, newId } from '../defaults';
import type { Preset } from '../presets';
import { deleteTemplate, listTemplates, saveTemplate } from '../storage/db';
import type { GeneratedDiploma, GenerationConfig, Template } from '../types';
import { Editor } from './Editor';
import { Gallery } from './Gallery';
import { GenerateSection } from './GenerateSection';
import { GenerationData } from './GenerationData';
import { TemplateStart } from './TemplateStart';
import { TourButton } from '../../core/TourButton';
import { DIPLOMA_TOUR_STEPS, diplomasClosing } from '../tour';
import s from './Diplomas.module.css';

function Step({ n, title, tour, children }: { n: number; title: string; tour: string; children: ReactNode }) {
  return (
    <section className={s.step} data-tour={tour}>
      <h2><span className={s.stepNum}>{n}</span>{title}</h2>
      {children}
    </section>
  );
}

export function DiplomasTool() {
  const [dirty, setDirty] = useState(false);
  const markDirty = useCallback(() => setDirty(true), []);
  const hist = useHistory<Template | null>(null, markDirty);
  const draft = hist.value;
  const setDraft = hist.reset; // abrir o cerrar una plantilla empieza un historial nuevo
  useUndoShortcuts(!!draft, hist.undo, hist.redo);
  const [saved, setSaved] = useState<Template[]>([]);
  const [studentsText, setStudentsText] = useState('');
  const [results, setResultsState] = useState<GeneratedDiploma[]>([]);
  const [message, setMessage] = useState('');
  const [snapshot, setSnapshot] = useState<Template | null>(null);

  const refresh = useCallback(() => listTemplates().then(setSaved).catch(() => setMessage('No se pudo leer el almacenamiento local del navegador.')), []);
  useEffect(() => { refresh(); }, [refresh]);

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const setResults = (r: GeneratedDiploma[]) =>
    setResultsState((old) => { old.forEach((d) => URL.revokeObjectURL(d.thumbUrl)); return r; });

  /** Actualiza los resultados sin liberar miniaturas que siguen en uso (las libera quien las reemplaza). */
  const setResultsKeepUrls = (r: GeneratedDiploma[]) => setResultsState(r);

  const confirmDiscard = () => !dirty || confirm('Tienes cambios sin guardar en la plantilla actual. ¿Descartarlos?');

  const openTemplate = (t: Template, isDirty = false) => {
    setDraft(t); setDirty(isDirty); setResults([]); setMessage('');
  };

  const update = (fn: (t: Template) => Template) => { hist.push((d) => (d ? fn(d) : d)); setDirty(true); };

  async function fromImage(file: File) {
    if (!confirmDiscard()) return;
    try {
      const bmp = await createImageBitmap(file);
      const name = file.name.replace(/\.[^.]+$/, '');
      openTemplate(createImageTemplate(bmp.width, bmp.height, file, name), true);
      bmp.close();
    } catch {
      setMessage('No se pudo leer la imagen. Prueba con otro archivo PNG.');
    }
  }

  const fromPreset = (p: Preset) => { if (confirmDiscard()) openTemplate(p.build(), true); };

  async function persist(t: Template) {
    const toSave = { ...t, updatedAt: Date.now() };
    await saveTemplate(toSave);
    hist.replace(toSave); setDirty(false);
    await refresh();
    setMessage(`Plantilla «${toSave.name}» guardada.`);
  }

  async function save() {
    if (!draft) return;
    if (!draft.name.trim()) { setMessage('Escribe un nombre para la plantilla antes de guardarla.'); return; }
    await persist(draft);
  }

  async function copy(t: Template) {
    const c: Template = { ...t, id: newId(), name: `${t.name} (copia)`, createdAt: Date.now() };
    await saveTemplate({ ...c, updatedAt: Date.now() });
    await refresh();
    if (draft && t.id === draft.id) openTemplate(c);
    setMessage(`Copia creada: «${c.name}».`);
  }

  async function remove(t: Template) {
    if (!confirm(`¿Eliminar la plantilla «${t.name}»? Esta acción no se puede deshacer.`)) return;
    await deleteTemplate(t.id);
    await refresh();
    if (draft?.id === t.id) setDirty(true); // sigue abierta, pero ya no está guardada
  }

  const patchConfig = (p: Partial<GenerationConfig>) => update((t) => ({ ...t, generation: { ...t.generation, ...p } }));
  const isSaved = !!draft && saved.some((x) => x.id === draft.id);

  return (
    <div>
      <div className={s.tourBar}>
        <TourButton steps={DIPLOMA_TOUR_STEPS} closing={diplomasClosing} />
      </div>
      {message && <div className="notice notice-info" role="status">{message} <button className="link" onClick={() => setMessage('')}>Cerrar</button></div>}

      <Step n={1} title="Diseño del diploma" tour="design">
        {draft && (
          <div className={s.toolbar}>
            <input data-tour="template-name" className={s.nameInput} value={draft.name} onChange={(e) => update((t) => ({ ...t, name: e.target.value }))} aria-label="Nombre de la plantilla" placeholder="Nombre de la plantilla" />
            <button data-tour="save" className="btn btn-primary" onClick={save} disabled={isSaved && !dirty}>{isSaved ? 'Guardar cambios' : 'Guardar plantilla'}</button>
            <button data-tour="save-copy" className="btn" onClick={() => copy(draft)}>Guardar como copia</button>
            <button data-tour="close-template" className="btn btn-ghost" onClick={() => { if (confirmDiscard()) { setDraft(null); setDirty(false); setResults([]); } }}>Cerrar plantilla</button>
            <span className={s.row} data-tour="undo-redo">
              <button className="btn" onClick={hist.undo} disabled={!hist.canUndo} title="Deshacer el último cambio (Ctrl+Z)">↶ Deshacer</button>
              <button className="btn" onClick={hist.redo} disabled={!hist.canRedo} title="Volver a hacer el cambio (Ctrl+Y)">↷ Rehacer</button>
            </span>
            {dirty && <span className={s.dirty}>● Cambios sin guardar</span>}
          </div>
        )}
        {draft ? (
          <>
            <Editor template={draft} studentsText={studentsText} onChange={update} />
            <details className={s.details}>
              <summary>Mis plantillas guardadas</summary>
              <TemplateStart saved={saved} currentId={draft.id}
                onScratch={() => { if (confirmDiscard()) openTemplate(createScratchTemplate(), true); }}
                onImage={fromImage} onPreset={fromPreset}
                onOpen={(t) => { if (confirmDiscard()) openTemplate(t); }}
                onDuplicate={copy} onDelete={remove} />
            </details>
          </>
        ) : (
          <TemplateStart saved={saved}
            onScratch={() => openTemplate(createScratchTemplate(), true)}
            onImage={fromImage} onPreset={fromPreset} onOpen={(t) => openTemplate(t)} onDuplicate={copy} onDelete={remove} />
        )}
      </Step>

      {draft && (
        <>
          <Step n={2} title="Datos de la generación" tour="data">
            <GenerationData config={draft.generation} onConfig={patchConfig} studentsText={studentsText} onStudents={setStudentsText} />
            <p className="hint">El año se guarda con la plantilla únicamente cuando pulsas «Guardar».</p>
          </Step>
          <Step n={3} title="Generar diplomas" tour="generate">
            <GenerateSection template={draft} studentsText={studentsText} onResults={(r) => { setResults(r); setSnapshot(draft); }} />
          </Step>
          <Step n={4} title="Resultados" tour="results">
            <Gallery results={results} template={draft} snapshot={snapshot} onChange={setResultsKeepUrls} />
          </Step>
        </>
      )}
    </div>
  );
}
