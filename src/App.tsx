import { useState } from 'react';
import { tools } from './core/tools';
import s from './App.module.css';

export default function App() {
  const [active, setActive] = useState(tools[0].id);
  return (
    <div className={s.app}>
      <header className={s.header}>
        <div className={s.brand}>
          <span className={s.logo}>★</span>
          <div>
            <h1>Material gráfico infantil</h1>
            <p>Crea diplomas para tu curso en pocos minutos. Todo ocurre en tu dispositivo.</p>
          </div>
        </div>
        <nav className={s.tabs} aria-label="Herramientas">
          {tools.map((t) => (
            <button key={t.id} className={`${s.tab} ${t.id === active ? s.tabActive : ''}`} onClick={() => setActive(t.id)}>
              <span aria-hidden>{t.icon}</span> {t.label}
            </button>
          ))}
        </nav>
      </header>
      <main className={s.main}>
        {/* Todas las herramientas quedan montadas: al cambiar de pestaña no se pierde el trabajo. */}
        {tools.map((t) => (
          <div key={t.id} hidden={t.id !== active}><t.component /></div>
        ))}
      </main>
      <footer className={s.footer}>Tus imágenes y nombres nunca salen de este navegador.</footer>
    </div>
  );
}
