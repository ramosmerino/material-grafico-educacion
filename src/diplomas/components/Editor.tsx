import { useMemo, useState } from 'react';
import { createDecoration, createField, createSignature, duplicateDecoration, KIND_LABELS, reorderDecoration } from '../defaults';
import type { ShapeKind } from '../render/shapes';
import { DecorationTray } from './DecorationTray';
import { applyNameCase, parseStudents } from '../generation/students';
import type { Box, Decoration, Field, FieldKind, RenderValues, Signature, Template } from '../types';
import { EditorCanvas, type Selection } from './EditorCanvas';
import { PropertiesPanel } from './PropertiesPanel';
import s from './Diplomas.module.css';

interface Props {
  template: Template;
  studentsText: string;
  onChange: (fn: (t: Template) => Template) => void;
  /** Tipos de campo que se pueden agregar (por defecto, los de un diploma). */
  kinds?: FieldKind[];
  /** Nombres más claros para algunos botones de «agregar». */
  kindLabels?: Partial<Record<FieldKind, string>>;
}

const ADDABLE: FieldKind[] = ['student', 'educator', 'technician', 'year', 'custom'];

export function Editor({ template: t, studentsText, onChange, kinds = ADDABLE, kindLabels }: Props) {
  const [selected, setSelected] = useState<Selection>(null);
  const [trayOpen, setTrayOpen] = useState(false);

  // Datos de ejemplo SOLO para la vista previa del editor; no se guardan.
  const values: RenderValues = useMemo(() => {
    const nc = t.generation.nameCase ?? 'proper';
    const fmt = (n: string) => applyNameCase(n, nc);
    return {
      educator: fmt(t.generation.educator || 'Nombre de la educadora'),
      technician: fmt(t.generation.technician || 'Nombre del técnico'),
      student: fmt(parseStudents(studentsText).all[0] || 'Martina González Pérez'),
      year: String(t.generation.year),
    };
  }, [t.generation, studentsText]);

  const patchField = (id: string, p: Partial<Field>) =>
    onChange((tt) => ({ ...tt, fields: tt.fields.map((f) => (f.id === id ? { ...f, ...p } : f)) }));

  const patchSignature = (id: string, p: Partial<Signature>) =>
    onChange((tt) => ({ ...tt, signatures: (tt.signatures ?? []).map((g) => (g.id === id ? { ...g, ...p } : g)) }));

  const addSignature = () => {
    const g = createSignature(t.height);
    onChange((tt) => ({ ...tt, signatures: [...(tt.signatures ?? []), g] }));
    setSelected(g.id);
  };

  const removeSignature = (id: string) => {
    onChange((tt) => ({ ...tt, signatures: (tt.signatures ?? []).filter((g) => g.id !== id) }));
    setSelected(null);
  };

  const patchDecoration = (id: string, p: Partial<Decoration>) =>
    onChange((tt) => ({ ...tt, decorations: (tt.decorations ?? []).map((d) => (d.id === id ? { ...d, ...p } : d)) }));

  const addDecoration = (init: Parameters<typeof createDecoration>[2]) => {
    const d = createDecoration(t.width, t.height, init);
    onChange((tt) => ({ ...tt, decorations: [...(tt.decorations ?? []), d] }));
    setSelected(d.id);
    setTrayOpen(false);
  };

  const removeDecoration = (id: string) => {
    onChange((tt) => ({ ...tt, decorations: (tt.decorations ?? []).filter((d) => d.id !== id) }));
    setSelected(null);
  };

  const copyDecoration = (id: string) => {
    const src = (t.decorations ?? []).find((d) => d.id === id);
    if (!src) return;
    const c = duplicateDecoration(src);
    onChange((tt) => ({ ...tt, decorations: [...(tt.decorations ?? []), c] }));
    setSelected(c.id);
  };

  const onBox = (id: string, box: Box) => {
    if (id === 'logo') onChange((tt) => ({ ...tt, logoBox: box }));
    else if ((t.signatures ?? []).some((g) => g.id === id)) patchSignature(id, box);
    else if ((t.decorations ?? []).some((d) => d.id === id)) patchDecoration(id, box);
    else patchField(id, box);
  };

  const add = (kind: FieldKind) => {
    const f = createField(kind, t.height);
    onChange((tt) => ({ ...tt, fields: [...tt.fields, f] }));
    setSelected(f.id);
  };

  const remove = (id: string) => {
    onChange((tt) => ({ ...tt, fields: tt.fields.filter((f) => f.id !== id) }));
    setSelected(null);
  };

  return (
    <div>
      <div className={s.addBar} data-tour="add-field">
        <span className="hint">Agregar campo:</span>
        {kinds.map((k) => (
          <button key={k} className="btn btn-small" disabled={k !== 'custom' && t.fields.some((f) => f.kind === k)} onClick={() => add(k)}>
            + {kindLabels?.[k] ?? KIND_LABELS[k]}
          </button>
        ))}
        <button className="btn btn-small" data-tour="add-signature" onClick={addSignature}>+ Firma</button>
        <button className="btn btn-small" data-tour="add-decoration" onClick={() => setTrayOpen((o) => !o)}>✨ Adorno</button>
      </div>
      {trayOpen && (
        <DecorationTray
          onEmoji={(emoji) => addDecoration({ kind: 'emoji', emoji })}
          onShape={(shape: ShapeKind) => addDecoration({ kind: 'shape', shape })}
          onImage={(image) => addDecoration({ kind: 'image', image })}
          onClose={() => setTrayOpen(false)}
        />
      )}
      <div className={s.editor}>
        <div data-tour="canvas">
          <EditorCanvas template={t} values={values} selected={selected} onSelect={setSelected} onBox={onBox} />
          <p className="hint">Vista previa con datos de ejemplo.</p>
        </div>
        <PropertiesPanel
          template={t}
          selected={selected}
          onField={patchField}
          onTemplate={(p) => onChange((tt) => ({ ...tt, ...p }))}
          onRemoveField={remove}
          onSignature={patchSignature}
          onRemoveSignature={removeSignature}
          onDecoration={patchDecoration}
          onRemoveDecoration={removeDecoration}
          onDuplicateDecoration={copyDecoration}
          onOrderDecoration={(id, to) => onChange((tt) => ({ ...tt, decorations: reorderDecoration(tt.decorations ?? [], id, to) }))}
        />
      </div>
    </div>
  );
}
