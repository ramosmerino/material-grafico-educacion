import { useEffect, useState } from 'react';
import { tools } from './core/tools';
import { Faq } from './help/Faq';
import { parseHelpHash } from './help/route';
import s from './App.module.css';

export default function App() {
  const [active, setActive] = useState(tools[0].id);
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const h = () => setHash(window.location.hash);
    window.addEventListener('hashchange', h);
    return () => window.removeEventListener('hashchange', h);
  }, []);
  const help = parseHelpHash(hash);
  const pick = (id: string) => { setActive(id); if (help.open) window.location.hash = '#/'; };
  return (
    <div className={s.app}>
      <header className={s.header}>
        <div className={s.brand}>
          <span className={s.logo}>★</span>
          <div>
            <h1>Material gráfico infantil</h1>
            <p>Crea diplomas, tarjetas, fichas y carteles para tu curso en pocos minutos. Todo ocurre en tu dispositivo.</p>
          </div>
        </div>
        <nav className={s.tabs} aria-label="Herramientas">
          {tools.map((t) => (
            <button key={t.id} className={`${s.tab} ${t.id === active ? s.tabActive : ''}`} onClick={() => pick(t.id)}>
              <span aria-hidden>{t.icon}</span> {t.label}
            </button>
          ))}
        </nav>
      </header>
      <main className={s.main}>
        {help.open && <Faq topic={help.topic} />}
        {/* Todas las herramientas quedan montadas: al cambiar de pestaña no se pierde el trabajo. */}
        {tools.map((t) => (
          <div key={t.id} hidden={help.open || t.id !== active}><t.component /></div>
        ))}
      </main>
      <footer className={s.footer}>Tus imágenes y nombres nunca salen de este navegador. · <a href="#/ayuda" target="_blank" rel="noopener">Preguntas frecuentes</a></footer>
    </div>
  );
}
