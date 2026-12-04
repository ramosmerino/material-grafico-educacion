/** Historial para deshacer y rehacer. Funciones puras: fáciles de probar. */
export interface History<T> {
  past: T[];
  present: T;
  future: T[];
  /** Hora del último cambio, para agrupar ediciones seguidas en un solo paso. */
  lastChange: number;
}

export const HISTORY_LIMIT = 100;
/** Ediciones separadas por menos de este tiempo (ms) cuentan como un solo paso (arrastrar, escribir). */
export const COALESCE_MS = 700;

export const createHistory = <T>(present: T): History<T> => ({ past: [], present, future: [], lastChange: 0 });

export function pushState<T>(h: History<T>, next: T, now: number, coalesceMs = COALESCE_MS): History<T> {
  if (Object.is(next, h.present)) return h;
  if (h.past.length > 0 && now - h.lastChange <= coalesceMs) {
    return { ...h, present: next, future: [], lastChange: now };
  }
  return { past: [...h.past, h.present].slice(-HISTORY_LIMIT), present: next, future: [], lastChange: now };
}

/** Cambia el estado actual sin crear un paso (por ejemplo, al guardar). */
export const replacePresent = <T>(h: History<T>, next: T): History<T> => ({ ...h, present: next });

export function undo<T>(h: History<T>): History<T> {
  if (h.past.length === 0) return h;
  const past = h.past.slice(0, -1);
  return { past, present: h.past[h.past.length - 1], future: [h.present, ...h.future], lastChange: 0 };
}

export function redo<T>(h: History<T>): History<T> {
  if (h.future.length === 0) return h;
  const [next, ...future] = h.future;
  return { past: [...h.past, h.present], present: next, future, lastChange: 0 };
}

export const canUndo = (h: History<unknown>) => h.past.length > 0;
export const canRedo = (h: History<unknown>) => h.future.length > 0;

/** Atajos de teclado: Ctrl/Cmd+Z deshace; Ctrl/Cmd+Shift+Z o Ctrl+Y rehace. */
export function shortcutAction(e: { key: string; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean }): 'undo' | 'redo' | null {
  if (!(e.ctrlKey || e.metaKey)) return null;
  const k = e.key.toLowerCase();
  if (k === 'z') return e.shiftKey ? 'redo' : 'undo';
  if (k === 'y') return 'redo';
  return null;
}
