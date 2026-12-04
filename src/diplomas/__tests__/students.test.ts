import { describe, expect, it } from 'vitest';
import { applyNameCase, parseStudents, removeDuplicateLines } from '../generation/students';

describe('applyNameCase', () => {
  it('proper case deja partículas en minúscula', () => {
    expect(applyNameCase('MARÍA DE LOS ÁNGELES gonzález')).toBe('María de los Ángeles González');
  });
  it('capitaliza nombres con guion y apóstrofe', () => {
    expect(applyNameCase('ana-sofía o\'higgins')).toBe("Ana-Sofía O'Higgins");
  });
  it('la partícula al inicio sí se capitaliza', () => {
    expect(applyNameCase('de la fuente')).toBe('De la Fuente');
  });
  it('upper y lower respetan tildes y ñ', () => {
    expect(applyNameCase('Muñoz Peña', 'upper')).toBe('MUÑOZ PEÑA');
    expect(applyNameCase('MUÑOZ PEÑA', 'lower')).toBe('muñoz peña');
  });
});

describe('parseStudents', () => {
  it('ignora líneas vacías y espacios', () => {
    const r = parseStudents('  Ana Pérez \r\n\n\nLuis Soto\n   \n');
    expect(r.all).toEqual(['Ana Pérez', 'Luis Soto']);
    expect(r.repeated).toEqual([]);
  });
  it('detecta repetidos sin distinguir mayúsculas ni espacios dobles', () => {
    const r = parseStudents('Ana Pérez\nana  pérez\nLuis');
    expect(r.all).toHaveLength(3);
    expect(r.unique).toEqual(['Ana Pérez', 'Luis']);
    expect(r.repeated).toEqual(['ana  pérez']);
  });
  it('trata igual tildes compuestas y descompuestas (NFC)', () => {
    const r = parseStudents('José\nJosé');
    expect(r.unique).toHaveLength(1);
  });
  it('texto vacío no produce alumnos', () => {
    expect(parseStudents('').all).toEqual([]);
  });
});

describe('removeDuplicateLines', () => {
  it('conserva la primera aparición y el orden', () => {
    expect(removeDuplicateLines('B\nA\nb\nC\nA')).toBe('B\nA\nC');
  });
});
