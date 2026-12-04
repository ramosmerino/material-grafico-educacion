import { describe, expect, it } from 'vitest';
import { CALLIGRAPHY_TOUR_STEPS } from '../../calligraphy/tour';
import { CARDS_TOUR_STEPS } from '../../cards/tour';
import { DIPLOMA_TOUR_STEPS, EDIT_TOUR_STEPS } from '../../diplomas/tour';
import { POSTERS_TOUR_STEPS } from '../../posters/tour';
import { PUZZLES_TOUR_STEPS } from '../../puzzles/tour';
import { helpHref, parseHelpHash } from '../route';
import { helpFor, STEP_HELP } from '../stepHelp';
import { getTopic, HELP_TOPICS } from '../topics';

const ALL_STEPS = [DIPLOMA_TOUR_STEPS, EDIT_TOUR_STEPS, CALLIGRAPHY_TOUR_STEPS, CARDS_TOUR_STEPS, PUZZLES_TOUR_STEPS, POSTERS_TOUR_STEPS].flat();

describe('temas de ayuda', () => {
  it('ids únicos y contenido completo', () => {
    expect(new Set(HELP_TOPICS.map((t) => t.id)).size).toBe(HELP_TOPICS.length);
    for (const t of HELP_TOPICS) {
      expect(t.title.trim()).not.toBe('');
      expect(t.ask.trim()).not.toBe('');
      expect(t.answer.length).toBeGreaterThan(0);
      expect(t.answer.every((p) => p.trim().length > 20)).toBe(true);
    }
  });
  it('explica formato, tamaño de hoja, PDF y PNG', () => {
    for (const id of ['formato', 'tamano-hoja', 'pdf', 'png']) expect(getTopic(id)).toBeDefined();
  });
  it('los ids sirven en una dirección web', () => {
    for (const t of HELP_TOPICS) expect(t.id).toMatch(/^[a-z0-9-]+$/);
  });
});

describe('ayuda en cada paso', () => {
  it('todos los pasos de todas las guías tienen un tema de ayuda específico', () => {
    const missing = ALL_STEPS.filter((s) => !STEP_HELP[s.target]).map((s) => s.target);
    expect([...new Set(missing)]).toEqual([]);
  });
  it('todos los temas referenciados existen', () => {
    for (const [target, id] of Object.entries(STEP_HELP)) expect(getTopic(id), `${target} → ${id}`).toBeDefined();
  });
  it('no hay temas asignados a pasos que no existen', () => {
    const targets = new Set(ALL_STEPS.map((s) => s.target));
    const extra = Object.keys(STEP_HELP).filter((t) => !targets.has(t));
    expect(extra).toEqual([]);
  });
  it('el pie usa el texto pedido para PNG', () => {
    const h = helpFor('gallery');
    expect(h.text).toBe('¿No entiendes qué es PNG? Haz click aquí');
    expect(h.href).toBe('#/ayuda/png');
  });
  it('sin tema, el pie lleva a las preguntas frecuentes en general', () => {
    const h = helpFor(null);
    expect(h.href).toBe('#/ayuda');
    expect(h.text).toContain('Haz click aquí');
    expect(helpFor('no-existe').href).toBe('#/ayuda');
  });
});

describe('ruta de ayuda', () => {
  it('helpHref y parseHelpHash son inversos', () => {
    expect(parseHelpHash(helpHref('pdf'))).toEqual({ open: true, topic: 'pdf' });
    expect(parseHelpHash(helpHref())).toEqual({ open: true, topic: null });
  });
  it('otras direcciones no abren la ayuda', () => {
    for (const h of ['', '#', '#/', '#/otra', '#/ayudante']) expect(parseHelpHash(h).open).toBe(false);
  });
  it('acepta barra final', () => {
    expect(parseHelpHash('#/ayuda/png/')).toEqual({ open: true, topic: 'png' });
  });
});
