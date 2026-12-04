import type { NameCase } from '../types';

const PARTICLES = new Set(['de', 'del', 'la', 'las', 'los', 'y', 'e']);

/** Aplica el formato elegido. Proper Case deja en minúscula partículas como «de», «del», «los». */
export function applyNameCase(name: string, mode: NameCase = 'proper'): string {
  if (mode === 'upper') return name.toLocaleUpperCase('es');
  const lower = name.toLocaleLowerCase('es');
  if (mode === 'lower') return lower;
  return lower
    .split(' ')
    .map((word, i) =>
      i > 0 && PARTICLES.has(word)
        ? word
        : word.replace(/(^|[-'’])(\p{L})/gu, (_, sep: string, c: string) => sep + c.toLocaleUpperCase('es')),
    )
    .join(' ');
}

export interface ParsedStudents {
  /** Todos los nombres válidos, en orden. */
  all: string[];
  /** Primer aparición de cada nombre. */
  unique: string[];
  /** Nombres que aparecen más de una vez (para informar al usuario). */
  repeated: string[];
}

const key = (n: string) => n.normalize('NFC').replace(/\s+/g, ' ').toLocaleLowerCase('es');

export function parseStudents(text: string): ParsedStudents {
  const all = text
    .split(/\r?\n/)
    .map((l) => l.trim().normalize('NFC'))
    .filter(Boolean);
  const seen = new Set<string>();
  const unique: string[] = [];
  const repeated = new Set<string>();
  for (const n of all) {
    const k = key(n);
    if (seen.has(k)) repeated.add(n);
    else {
      seen.add(k);
      unique.push(n);
    }
  }
  return { all, unique, repeated: [...repeated] };
}

export function removeDuplicateLines(text: string): string {
  return parseStudents(text).unique.join('\n');
}
