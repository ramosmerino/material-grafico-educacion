import type { ReactNode } from 'react';
import s from './core.module.css';

/** Sección numerada de una herramienta («1 · Escribe las palabras»). */
export function Step({ n, title, hint, tour, children }: { n: number; title: string; hint?: string; tour?: string; children: ReactNode }) {
  return (
    <section className={s.step} data-tour={tour}>
      <h2><span className={s.stepNum}>{n}</span>{title}</h2>
      {hint && <p className="hint">{hint}</p>}
      <div className={s.stepBody}>{children}</div>
    </section>
  );
}
