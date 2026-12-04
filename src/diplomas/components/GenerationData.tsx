import { parseStudents, removeDuplicateLines } from '../generation/students';
import type { GenerationConfig, NameCase } from '../types';
import s from './Diplomas.module.css';

interface Props {
  config: GenerationConfig;
  onConfig: (p: Partial<GenerationConfig>) => void;
  studentsText: string;
  onStudents: (t: string) => void;
}

export function GenerationData({ config, onConfig, studentsText, onStudents }: Props) {
  const parsed = parseStudents(studentsText);
  return (
    <div className={s.dataGrid}>
      <div>
        <label className="field" data-tour="educator"><span>Educadora de párvulos (opcional)</span>
          <input value={config.educator} onChange={(e) => onConfig({ educator: e.target.value })} placeholder="Déjalo vacío si no corresponde" /></label>
        <label className="field" data-tour="technician"><span>Técnico de párvulos (opcional)</span>
          <input value={config.technician} onChange={(e) => onConfig({ technician: e.target.value })} placeholder="Déjalo vacío si no corresponde" /></label>
        <label className="field" data-tour="year"><span>Año de graduación</span>
          <input type="number" min={1900} max={2200} value={config.year || ''} style={{ maxWidth: 140 }}
            onChange={(e) => onConfig({ year: parseInt(e.target.value, 10) || 0 })} /></label>
        <label className="field" data-tour="name-case"><span>Formato de los nombres</span>
          <select value={config.nameCase ?? 'proper'} onChange={(e) => onConfig({ nameCase: e.target.value as NameCase })} style={{ maxWidth: 260 }}>
            <option value="proper">Proper Case (María González)</option>
            <option value="upper">MAYÚSCULAS (MARÍA GONZÁLEZ)</option>
            <option value="lower">minúsculas (maría gonzález)</option>
          </select></label>
        <p className="hint">Se aplica a alumnos, educadora y técnico. Para ocultar la educadora, el técnico o el año, desactiva el campo en el editor (campo seleccionado → «Mostrar en el diploma»).</p>
      </div>
      <div>
        <label className="field" data-tour="students"><span>Alumnos (un nombre por línea)</span>
          <textarea rows={10} value={studentsText} onChange={(e) => onStudents(e.target.value)}
            placeholder={'Un nombre por línea'} spellCheck={false} /></label>
        <p className={s.counter}><strong>{parsed.all.length}</strong> {parsed.all.length === 1 ? 'alumno detectado' : 'alumnos detectados'}</p>
        {parsed.repeated.length > 0 && (
          <div className="notice notice-warn">
            Hay nombres repetidos: {parsed.repeated.join(', ')}.{' '}
            <button className="btn btn-small" onClick={() => onStudents(removeDuplicateLines(studentsText))}>Quitar repetidos</button>
          </div>
        )}
      </div>
    </div>
  );
}
