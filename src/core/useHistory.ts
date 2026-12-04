import { useCallback, useEffect, useState } from 'react';
import { canRedo, canUndo, createHistory, pushState, redo, replacePresent, shortcutAction, undo, type History } from './history';

/** Estado con deshacer y rehacer. `reset` empieza un historial nuevo; `push` registra un cambio. */
export function useHistory<T>(initial: T, onTravel?: () => void) {
  const [h, setH] = useState<History<T>>(() => createHistory(initial));
  const reset = useCallback((v: T) => setH(createHistory(v)), []);
  const push = useCallback((fn: (v: T) => T) => setH((old) => pushState(old, fn(old.present), Date.now())), []);
  const replace = useCallback((v: T) => setH((old) => replacePresent(old, v)), []);
  const doUndo = useCallback(() => { setH(undo); onTravel?.(); }, [onTravel]);
  const doRedo = useCallback(() => { setH(redo); onTravel?.(); }, [onTravel]);
  return { value: h.present, reset, push, replace, undo: doUndo, redo: doRedo, canUndo: canUndo(h), canRedo: canRedo(h) };
}

/** Atajos Ctrl/Cmd+Z / Ctrl+Y, sin molestar mientras se escribe en un campo de texto. */
export function useUndoShortcuts(enabled: boolean, onUndo: () => void, onRedo: () => void) {
  useEffect(() => {
    if (!enabled) return;
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' && (t as HTMLInputElement).type !== 'checkbox' && (t as HTMLInputElement).type !== 'color' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      const a = shortcutAction(e);
      if (!a) return;
      e.preventDefault();
      if (a === 'undo') onUndo(); else onRedo();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [enabled, onUndo, onRedo]);
}
