import { describe, expect, it } from 'vitest';
import { FONT_OPTIONS } from '../../core/fontList';
import { PRESETS } from '../presets';

describe('PRESETS', () => {
  it('tienen ids únicos', () => {
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
  });
  it.each(PRESETS.map((p) => [p.id, p] as const))('%s genera una plantilla válida', (_id, p) => {
    const t = p.build();
    expect(t.mode).toBe('scratch');
    expect(t.frame.enabled).toBe(true);
    expect(t.fields.some((f) => f.kind === 'student' && f.enabled)).toBe(true);
    for (const f of t.fields) {
      expect(FONT_OPTIONS).toContain(f.fontFamily);
      expect(f.x).toBeGreaterThanOrEqual(0);
      expect(f.y).toBeGreaterThanOrEqual(0);
      expect(f.x + f.width).toBeLessThanOrEqual(1);
      expect(f.y + f.height).toBeLessThanOrEqual(1);
    }
  });
  it('cada llamada crea una plantilla con ids nuevos', () => {
    const a = PRESETS[0].build();
    const b = PRESETS[0].build();
    expect(a.id).not.toBe(b.id);
    expect(a.fields[0].id).not.toBe(b.fields[0].id);
  });
  it('los estilos se diferencian entre sí', () => {
    const colors = PRESETS.map((p) => p.build().frame.color);
    expect(new Set(colors).size).toBe(PRESETS.length);
  });
});
