import { describe, expect, it } from 'vitest';
import { FONT_OPTIONS } from '../../core/fontList';
import { filterByPurpose, templatePurpose } from '../../diplomas/defaults';
import { buildCard, CARD_PRESETS, CARD_SIZE, type Orientation } from '../presets';
import { buildCardSheet } from '../sheet';

const ORIENTATIONS: Orientation[] = ['landscape', 'portrait'];

describe('CARD_PRESETS', () => {
  it('ids únicos', () => {
    expect(new Set(CARD_PRESETS.map((p) => p.id)).size).toBe(CARD_PRESETS.length);
  });
  for (const o of ORIENTATIONS) {
    it.each(CARD_PRESETS.map((p) => [p.id, p] as const))(`%s (${o}) es una tarjeta válida`, (_id, p) => {
      const t = buildCard(p, o);
      expect(t.purpose).toBe('card');
      expect([t.width, t.height]).toEqual([CARD_SIZE[o].width, CARD_SIZE[o].height]);
      expect(t.fields.length).toBeGreaterThan(0);
      for (const f of t.fields) {
        expect(f.kind).toBe('custom');
        expect(f.text.length).toBeGreaterThan(0);
        expect(FONT_OPTIONS).toContain(f.fontFamily);
        expect(f.y + f.height).toBeLessThanOrEqual(1);
        expect(f.minFontSize).toBeLessThan(f.maxFontSize);
      }
      for (const d of t.decorations ?? []) {
        expect(d.x).toBeGreaterThanOrEqual(0);
        expect(d.x + d.width).toBeLessThanOrEqual(1 + 1e-9);
        expect(d.y).toBeGreaterThanOrEqual(0);
        expect(d.y + d.height).toBeLessThanOrEqual(1 + 1e-9);
      }
    });
  }
  it('la tarjeta en blanco no trae dibujitos', () => {
    expect(buildCard(CARD_PRESETS.find((p) => p.id === 'blanco')!, 'landscape').decorations).toEqual([]);
  });
  it('cada llamada crea una plantilla con ids nuevos', () => {
    expect(buildCard(CARD_PRESETS[0], 'landscape').id).not.toBe(buildCard(CARD_PRESETS[0], 'landscape').id);
  });
});

describe('filterByPurpose', () => {
  it('separa diplomas y tarjetas; sin marca cuenta como diploma', () => {
    const card = buildCard(CARD_PRESETS[0], 'landscape');
    const old = { ...buildCard(CARD_PRESETS[1], 'landscape'), purpose: undefined };
    expect(templatePurpose(old)).toBe('diploma');
    expect(filterByPurpose([card, old], 'card')).toEqual([card]);
    expect(filterByPurpose([card, old], 'diploma')).toEqual([old]);
  });
});

describe('buildCardSheet', () => {
  it('es una sola hoja del tamaño de la tarjeta y carga sus tipografías', () => {
    const t = buildCard(CARD_PRESETS[0], 'portrait');
    const sheet = buildCardSheet(t);
    expect(sheet.count).toBe(1);
    expect([sheet.width, sheet.height]).toEqual([t.width, t.height]);
    expect(sheet.fonts!.map((f) => f.fontFamily)).toContain('Pacifico');
  });
  it('dibuja los textos de la tarjeta', async () => {
    const t = buildCard(CARD_PRESETS[0], 'landscape');
    const texts: string[] = [];
    const ctx: any = {
      font: '', measureText: () => ({ width: 1 }), clearRect() {}, fillRect() {}, strokeRect() {}, save() {}, restore() {}, drawImage() {},
      fillText(x: string) { texts.push(x); },
    };
    await buildCardSheet(t).render({ width: t.width, height: t.height, getContext: () => ctx } as any, 0);
    expect(texts).toContain('¡Estás invitado!');
    expect(texts).toContain('🎈');
  });
});
