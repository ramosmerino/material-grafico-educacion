import { useEffect } from 'react';
import { HELP_TOPICS } from './topics';
import s from './faq.module.css';

/** Página de preguntas frecuentes. El tema pedido se muestra abierto y destacado. */
export function Faq({ topic }: { topic: string | null }) {
  useEffect(() => {
    if (!topic) { window.scrollTo(0, 0); return; }
    document.getElementById(`ayuda-${topic}`)?.scrollIntoView({ block: 'start' });
  }, [topic]);

  return (
    <div className={s.faq}>
      <a className={s.back} href="#/">← Volver a las herramientas</a>
      <h2>Preguntas frecuentes</h2>
      <p className={s.intro}>Aquí explicamos con palabras simples lo que puedes ver mientras usas la aplicación. No necesitas saber de computación.</p>
      <nav className={s.index} aria-label="Índice de preguntas">
        {HELP_TOPICS.map((t) => <a key={t.id} href={`#/ayuda/${t.id}`}>{t.title}</a>)}
      </nav>
      {HELP_TOPICS.map((t) => (
        <section key={t.id} id={`ayuda-${t.id}`} className={`${s.topic} ${t.id === topic ? s.current : ''}`}>
          <h3>{t.title}</h3>
          {t.answer.map((p, i) => <p key={i}>{p}</p>)}
          {t.tip && <p className={s.tip}>💡 {t.tip}</p>}
        </section>
      ))}
      <a className={s.back} href="#/">← Volver a las herramientas</a>
    </div>
  );
}
