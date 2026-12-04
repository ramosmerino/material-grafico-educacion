import { shuffle } from './rng';

export type Difficulty = 'easy' | 'medium' | 'hard';

type Dir = [dr: number, dc: number];
/** Fácil: solo → y ↓. Medio: suma diagonal. Difícil: las 8 direcciones (también al revés). */
export const DIRECTIONS: Record<Difficulty, Dir[]> = {
  easy: [[0, 1], [1, 0]],
  medium: [[0, 1], [1, 0], [1, 1]],
  hard: [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]],
};

/** Mayúsculas sin tildes (la Ñ se conserva) y sin símbolos ni espacios. */
export function normalizeWord(w: string): string {
  return w
    .toLocaleUpperCase('es')
    .replace(/Ñ/g, '\u0001')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\u0001/g, 'Ñ')
    .replace(/[^A-ZÑ]/g, '');
}

export interface Placement {
  /** Palabra tal como se escribió (para mostrar en la lista). */
  word: string;
  /** Letras que están en la cuadrícula. */
  letters: string;
  row: number;
  col: number;
  dr: number;
  dc: number;
}

export interface WordSearch {
  size: number;
  grid: string[][];
  placements: Placement[];
  /** Palabras que no se pudieron colocar (muy largas o sin espacio). */
  skipped: string[];
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function generateWordSearch(words: string[], size: number, difficulty: Difficulty, rng: () => number): WordSearch {
  const grid: (string | null)[][] = Array.from({ length: size }, () => Array<string | null>(size).fill(null));
  const placements: Placement[] = [];
  const skipped: string[] = [];
  const seen = new Set<string>();
  const items = words
    .map((w) => ({ word: w.trim(), letters: normalizeWord(w) }))
    .filter((x) => x.letters.length >= 2 && !seen.has(x.letters) && !!seen.add(x.letters))
    .sort((a, b) => b.letters.length - a.letters.length);
  const dirs = DIRECTIONS[difficulty];

  for (const it of items) {
    const n = it.letters.length;
    let placed = false;
    if (n <= size) {
      const cells = shuffle(Array.from({ length: size * size }, (_, i) => i), rng);
      search: for (const idx of cells) {
        const r0 = Math.floor(idx / size), c0 = idx % size;
        for (const [dr, dc] of shuffle(dirs, rng)) {
          const r1 = r0 + dr * (n - 1), c1 = c0 + dc * (n - 1);
          if (r1 < 0 || r1 >= size || c1 < 0 || c1 >= size) continue;
          let ok = true;
          for (let i = 0; i < n && ok; i++) {
            const cur = grid[r0 + dr * i][c0 + dc * i];
            ok = cur === null || cur === it.letters[i];
          }
          if (!ok) continue;
          for (let i = 0; i < n; i++) grid[r0 + dr * i][c0 + dc * i] = it.letters[i];
          placements.push({ word: it.word, letters: it.letters, row: r0, col: c0, dr, dc });
          placed = true;
          break search;
        }
      }
    }
    if (!placed) skipped.push(it.word);
  }

  const alphabet = items.some((x) => x.letters.includes('Ñ')) ? ALPHABET + 'Ñ' : ALPHABET;
  const filled = grid.map((row) => row.map((c) => c ?? alphabet[Math.floor(rng() * alphabet.length)]));
  return { size, grid: filled, placements, skipped };
}

/** Lee las letras de una colocación directamente desde la cuadrícula (sirve para verificar). */
export function readPlacement(ws: WordSearch, p: Placement): string {
  let s = '';
  for (let i = 0; i < p.letters.length; i++) s += ws.grid[p.row + p.dr * i][p.col + p.dc * i];
  return s;
}
