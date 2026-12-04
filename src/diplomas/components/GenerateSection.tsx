import { useRef, useState } from 'react';
import { generateBatch } from '../generation/generateBatch';
import { applyNameCase, parseStudents } from '../generation/students';
import type { GeneratedDiploma, Template } from '../types';
import s from './Diplomas.module.css';

interface Props {
  template: Template;
  studentsText: string;
  onResults: (r: GeneratedDiploma[]) => void;
}

export function GenerateSection({ template: t, studentsText, onResults }: Props) {
  const parsed = parseStudents(studentsText);
  const [includeRepeated, setIncludeRepeated] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState('');
  const abort = useRef<AbortController | null>(null);

  const g = t.generation;
  const on = (k: string) => t.fields.some((f) => f.kind === k && f.enabled);
  const nc = g.nameCase ?? 'proper';
  const students = (includeRepeated ? parsed.all : parsed.unique).map((n) => applyNameCase(n, nc));
  const skipped = parsed.all.length - students.length;

  const problems: string[] = [];
  if (!t.fields.some((f) => f.kind === 'student' && f.enabled)) problems.push('Agrega y activa el campo «Nombre del alumno» en el diseño.');
  if (on('year') && !/^\d{4}$/.test(String(g.year))) problems.push('El año debe tener cuatro dígitos.');
  if (students.length === 0) problems.push('Ingresa al menos un alumno.');

  async function run() {
    setError('');
    const ctrl = new AbortController();
    abort.current = ctrl;
    setProgress({ done: 0, total: students.length });
    try {
      const results = await generateBatch(
        t, students,
        { educator: applyNameCase(g.educator.trim(), nc), technician: applyNameCase(g.technician.trim(), nc), year: on('year') ? String(g.year) : '' },
        (done, total) => setProgress({ done, total }),
        ctrl.signal,
      );
      onResults(results);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ocurrió un error al generar los diplomas.');
    } finally {
      setProgress(null);
      abort.current = null;
    }
  }

  return (
    <div>
      <ul className={s.summary} data-tour="summary">
        <li><span>Plantilla</span><strong>{t.name}</strong></li>
        <li><span>Educadora</span><strong>{on('educator') ? applyNameCase(g.educator.trim(), nc) || 'sin nombre (campo vacío)' : 'oculta'}</strong></li>
        <li><span>Técnico</span><strong>{on('technician') ? applyNameCase(g.technician.trim(), nc) || 'sin nombre (campo vacío)' : 'oculto'}</strong></li>
        <li><span>Año</span><strong>{on('year') ? g.year : 'oculto'}</strong></li>
        <li><span>Diplomas a generar</span><strong>{students.length}</strong></li>
      </ul>
      {parsed.repeated.length > 0 && (
        <label className={s.check}>
          <input type="checkbox" checked={includeRepeated} onChange={(e) => setIncludeRepeated(e.target.checked)} />
          Generar también los nombres repetidos {skipped > 0 && `(se omitirán ${skipped} repetidos)`}
        </label>
      )}
      {problems.map((p) => <div key={p} className="notice notice-warn">{p}</div>)}
      {error && <div className="notice notice-error">{error}</div>}
      {progress ? (
        <div>
          <div className={s.bar}><div style={{ width: `${(progress.done / progress.total) * 100}%` }} /></div>
          <p className="hint">Generando {progress.done} de {progress.total}…</p>
          <button className="btn btn-small" onClick={() => abort.current?.abort()}>Cancelar</button>
        </div>
      ) : (
        <button data-tour="generate-btn" className="btn btn-primary btn-big" disabled={problems.length > 0} onClick={run}>
          Generar {students.length} {students.length === 1 ? 'diploma' : 'diplomas'}
        </button>
      )}
    </div>
  );
}
