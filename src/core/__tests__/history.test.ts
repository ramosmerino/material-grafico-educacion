import { describe, expect, it } from 'vitest';
import { canRedo, canUndo, createHistory, HISTORY_LIMIT, pushState, redo, replacePresent, shortcutAction, undo } from '../history';

describe('historial', () => {
  it('deshace y rehace en orden', () => {
    let h = createHistory('a');
    h = pushState(h, 'b', 1000);
    h = pushState(h, 'c', 5000); // pausa larga: paso nuevo
    expect(h.present).toBe('c');
    h = undo(h); expect(h.present).toBe('b');
    h = undo(h); expect(h.present).toBe('a');
    expect(canUndo(h)).toBe(false);
    h = redo(h); expect(h.present).toBe('b');
    h = redo(h); expect(h.present).toBe('c');
    expect(canRedo(h)).toBe(false);
  });
  it('agrupa ediciones rápidas en un solo paso', () => {
    let h = createHistory(0);
    h = pushState(h, 1, 1000);
    h = pushState(h, 2, 1100);
    h = pushState(h, 3, 1200);
    expect(h.past).toEqual([0]);
    expect(undo(h).present).toBe(0);
  });
  it('un cambio nuevo borra lo rehacible', () => {
    let h = createHistory('a');
    h = pushState(h, 'b', 1000);
    h = undo(h);
    h = pushState(h, 'x', 9000);
    expect(canRedo(h)).toBe(false);
    expect(h.present).toBe('x');
  });
  it('después de deshacer, la siguiente edición es un paso nuevo aunque sea rápida', () => {
    let h = createHistory('a');
    h = pushState(h, 'b', 1000);
    h = pushState(h, 'c', 5000);
    h = undo(h);
    h = pushState(h, 'd', 5001);
    expect(undo(h).present).toBe('b');
  });
  it('ignora cambios sin efecto', () => {
    const h = createHistory({ n: 1 });
    expect(pushState(h, h.present, 1)).toBe(h);
  });
  it('limita la cantidad de pasos guardados', () => {
    let h = createHistory(0);
    for (let i = 1; i <= HISTORY_LIMIT + 20; i++) h = pushState(h, i, i * 10_000);
    expect(h.past).toHaveLength(HISTORY_LIMIT);
  });
  it('undo y redo sin pasos no hacen nada', () => {
    const h = createHistory(1);
    expect(undo(h)).toBe(h);
    expect(redo(h)).toBe(h);
  });
  it('replacePresent no agrega pasos', () => {
    let h = createHistory('a');
    h = pushState(h, 'b', 1000);
    h = replacePresent(h, 'b2');
    expect(h.past).toEqual(['a']);
    expect(h.present).toBe('b2');
  });
});

describe('shortcutAction', () => {
  const k = (key: string, o: object = {}) => shortcutAction({ key, ctrlKey: false, metaKey: false, shiftKey: false, ...o });
  it('reconoce los atajos', () => {
    expect(k('z', { ctrlKey: true })).toBe('undo');
    expect(k('Z', { metaKey: true })).toBe('undo');
    expect(k('z', { ctrlKey: true, shiftKey: true })).toBe('redo');
    expect(k('y', { ctrlKey: true })).toBe('redo');
  });
  it('sin Ctrl/Cmd no hace nada', () => {
    expect(k('z')).toBeNull();
    expect(k('y')).toBeNull();
  });
});
