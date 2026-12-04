import { describe, expect, it } from 'vitest';
import { slugify, uniqueFilenames } from '../export/filenames';

describe('slugify', () => {
  it('quita tildes y símbolos', () => {
    expect(slugify('María José Núñez!')).toBe('maria-jose-nunez');
  });
  it('devuelve vacío si no queda nada', () => {
    expect(slugify('***')).toBe('');
  });
});

describe('uniqueFilenames', () => {
  it('usa prefijo y extensión por defecto', () => {
    expect(uniqueFilenames(['Ana Pérez'])).toEqual(['diploma-ana-perez.png']);
  });
  it('numera los repetidos', () => {
    expect(uniqueFilenames(['Ana', 'Ana', 'ana'])).toEqual(['diploma-ana.png', 'diploma-ana-2.png', 'diploma-ana-3.png']);
  });
  it('usa «alumno» cuando el nombre no tiene letras', () => {
    expect(uniqueFilenames(['???'])).toEqual(['diploma-alumno.png']);
  });
  it('acepta prefijo y extensión personalizados', () => {
    expect(uniqueFilenames(['Luis'], 'tarjeta', 'pdf')).toEqual(['tarjeta-luis.pdf']);
  });
});
