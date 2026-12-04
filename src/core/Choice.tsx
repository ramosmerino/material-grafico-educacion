import s from './core.module.css';

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
  hint?: string;
}

/** Grupo de botones grandes para elegir una opción (más claro que un menú desplegable). */
export function Choice<T extends string>({ value, options, onChange, tour }: { value: T; options: ChoiceOption<T>[]; onChange: (v: T) => void; tour?: string }) {
  return (
    <div className={s.choices} role="radiogroup" data-tour={tour}>
      {options.map((o) => (
        <button key={o.value} role="radio" aria-checked={o.value === value} className={`${s.choice} ${o.value === value ? s.choiceOn : ''}`} onClick={() => onChange(o.value)}>
          <strong>{o.label}</strong>
          {o.hint && <small>{o.hint}</small>}
        </button>
      ))}
    </div>
  );
}
