import { useMemo, useState } from 'react';
import { createField, createSignature, KIND_LABELS } from '../defaults';
import { applyNameCase, parseStudents } from '../generation/students';
import type { Box, Field, FieldKind, RenderValues, Signature, Template } from '../types';
import { EditorCanvas, type Selection } from './EditorCanvas';
import { PropertiesPanel } from './PropertiesPanel';
import s from './Diplomas.module.css';

interface Props {
  template: Template;
  studentsText: string;
  onChange: (fn: (t: Template) => Template) => void;
}

const ADDABLE: FieldKind[] = ['student', 'educator', 'technician', 'year', 'custom'];

export function Editor({ template: t, studentsText, onChange }: Props) {
  const [selected, setSelected] = useState<Selection>(null);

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

  const onBox = (id: string, box: Box) => {
    if (id === 'logo') onChange((tt) => ({ ...tt, logoBox: box }));
    else if ((t.signatures ?? []).some((g) => g.id === id)) patchSignature(id, box);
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
        {ADDABLE.map((k) => (
          <button key={k} className="btn btn-small" disabled={k !== 'custom' && t.fields.some((f) => f.kind === k)} onClick={() => add(k)}>
            + {KIND_LABELS[k]}
          </button>
        ))}
        <button className="btn btn-small" data-tour="add-signature" onClick={addSignature}>+ Firma</button>
      </div>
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
        />
      </div>
    </div>
  );
}
