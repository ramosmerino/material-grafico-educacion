import { describe, expect, it } from 'vitest';
import { countPassages, generateMaze, MAZE_SIZES, solveMaze, type Maze } from '../maze';
import { mulberry32, shuffle } from '../rng';
import { drawMaze, drawWordSearch, mazeGeometry, mazeSheet, PAGE, wordSearchGeometry, wordSearchSheet } from '../sheets';
import { DIRECTIONS, generateWordSearch, normalizeWord, readPlacement, type Difficulty } from '../wordSearch';

describe('rng', () => {
  it('misma semilla, misma secuencia; distinta semilla, distinta', () => {
    const a = mulberry32(5), b = mulberry32(5), c = mulberry32(6);
    const sa = [a(), a(), a()];
    expect(sa).toEqual([b(), b(), b()]);
    expect(sa).not.toEqual([c(), c(), c()]);
    expect(sa.every((v) => v >= 0 && v < 1)).toBe(true);
  });
  it('shuffle conserva los elementos y no modifica el original', () => {
    const src = [1, 2, 3, 4, 5, 6];
    const out = shuffle(src, mulberry32(1));
    expect([...out].sort()).toEqual(src);
    expect(src).toEqual([1, 2, 3, 4, 5, 6]);
  });
});

describe('normalizeWord', () => {
  it('quita tildes y símbolos, conserva la Ñ', () => {
    expect(normalizeWord('Camión')).toBe('CAMION');
    expect(normalizeWord('niño')).toBe('NIÑO');
    expect(normalizeWord('  mamá-papá! ')).toBe('MAMAPAPA');
    expect(normalizeWord('123')).toBe('');
  });
});

describe('generateWordSearch', () => {
  const words = ['gato', 'perro', 'conejo', 'pato', 'vaca', 'niño', 'camión'];
  for (const d of ['easy', 'medium', 'hard'] as Difficulty[]) {
    it(`${d}: todas las palabras se pueden leer en la cuadrícula en las direcciones permitidas`, () => {
      for (let seed = 1; seed <= 10; seed++) {
        const ws = generateWordSearch(words, 13, d, mulberry32(seed));
        expect(ws.placements.length + ws.skipped.length).toBe(words.length);
        expect(ws.placements.length).toBeGreaterThan(5);
        for (const p of ws.placements) {
          expect(readPlacement(ws, p)).toBe(p.letters);
          expect(DIRECTIONS[d].some(([dr, dc]) => dr === p.dr && dc === p.dc)).toBe(true);
        }
      }
    });
  }
  it('la cuadrícula está completa y tiene el tamaño pedido', () => {
    const ws = generateWordSearch(words, 10, 'easy', mulberry32(3));
    expect(ws.grid).toHaveLength(10);
    for (const row of ws.grid) { expect(row).toHaveLength(10); expect(row.every((c) => /^[A-ZÑ]$/.test(c))).toBe(true); }
  });
  it('es determinista con la misma semilla', () => {
    expect(generateWordSearch(words, 12, 'hard', mulberry32(9))).toEqual(generateWordSearch(words, 12, 'hard', mulberry32(9)));
  });
  it('omite palabras demasiado largas, muy cortas y repetidas', () => {
    const ws = generateWordSearch(['abecedario', 'a', 'sol', 'SOL', 'Sol'], 6, 'easy', mulberry32(1));
    expect(ws.skipped).toEqual(['abecedario']);
    expect(ws.placements.map((p) => p.letters)).toEqual(['SOL']);
  });
  it('sin palabras devuelve solo relleno', () => {
    const ws = generateWordSearch([], 5, 'easy', mulberry32(1));
    expect(ws.placements).toEqual([]);
    expect(ws.grid.flat()).toHaveLength(25);
  });
  it('no usa Ñ de relleno si ninguna palabra la tiene', () => {
    const ws = generateWordSearch(['sol'], 15, 'easy', mulberry32(2));
    expect(ws.grid.flat().includes('Ñ')).toBe(false);
  });
});

describe('maze', () => {
  for (const size of Object.keys(MAZE_SIZES) as (keyof typeof MAZE_SIZES)[]) {
    it(`${size}: es perfecto (conexo y sin ciclos) y tiene solución`, () => {
      const { cols, rows } = MAZE_SIZES[size];
      for (let seed = 1; seed <= 5; seed++) {
        const m = generateMaze(cols, rows, mulberry32(seed));
        expect(countPassages(m)).toBe(cols * rows - 1); // árbol que abarca todas las celdas
        const path = solveMaze(m);
        expect(path[0]).toEqual([0, 0]);
        expect(path.at(-1)).toEqual([rows - 1, cols - 1]);
      }
    });
  }
  it('cada paso de la solución es entre vecinas sin pared', () => {
    const m = generateMaze(11, 15, mulberry32(4));
    const path = solveMaze(m);
    for (let i = 1; i < path.length; i++) {
      const [r0, c0] = path[i - 1], [r1, c1] = path[i];
      expect(Math.abs(r1 - r0) + Math.abs(c1 - c0)).toBe(1);
      if (r1 === r0 + 1) expect(m.cells[r0][c0].s).toBe(false);
      if (r1 === r0 - 1) expect(m.cells[r0][c0].n).toBe(false);
      if (c1 === c0 + 1) expect(m.cells[r0][c0].e).toBe(false);
      if (c1 === c0 - 1) expect(m.cells[r0][c0].w).toBe(false);
    }
  });
  it('tiene entrada arriba a la izquierda y salida abajo a la derecha', () => {
    const m = generateMaze(5, 5, mulberry32(1));
    expect(m.cells[0][0].n).toBe(false);
    expect(m.cells[4][4].s).toBe(false);
  });
  it('es determinista con la misma semilla', () => {
    expect(generateMaze(8, 8, mulberry32(2))).toEqual(generateMaze(8, 8, mulberry32(2)));
  });
  it('un laberinto de 1×1 se resuelve', () => {
    const m: Maze = generateMaze(1, 1, mulberry32(1));
    expect(solveMaze(m)).toEqual([[0, 0]]);
  });
});

function fakeCtx() {
  const log: string[] = [];
  const ctx: any = {
    font: '', log,
    setTransform() {}, fillRect() {}, strokeRect() { log.push('strokeRect'); }, beginPath() {}, moveTo() {}, lineTo() { log.push('lineTo'); },
    stroke() { log.push('stroke'); }, fillText(t: string) { log.push(`t:${t}`); },
  };
  return ctx;
}
const canvas = (ctx: unknown) => ({ width: PAGE.width, height: PAGE.height, getContext: () => ctx }) as any;

describe('geometría', () => {
  it('la sopa de letras cabe en la hoja con la lista debajo', () => {
    for (const n of [10, 13, 16]) {
      const g = wordSearchGeometry(n);
      expect(g.x + g.gridW).toBeLessThanOrEqual(PAGE.width);
      expect(g.y + g.gridW).toBeLessThan(PAGE.height * 0.8);
    }
  });
  it('el laberinto cabe en la hoja y está centrado', () => {
    for (const { cols, rows } of Object.values(MAZE_SIZES)) {
      const g = mazeGeometry(cols, rows);
      expect(g.x).toBeGreaterThanOrEqual(0);
      expect(g.x + g.cell * cols).toBeLessThanOrEqual(PAGE.width);
      expect(g.y + g.cell * rows).toBeLessThanOrEqual(PAGE.height);
    }
  });
});

describe('dibujo', () => {
  const ws = generateWordSearch(['gato', 'perro'], 10, 'easy', mulberry32(1));
  it('sopa de letras: dibuja todas las letras y la lista de palabras', () => {
    const ctx = fakeCtx();
    drawWordSearch(canvas(ctx), ws, { title: 'Animales', subtitle: 'Busca' }, false);
    expect(ctx.log.filter((l: string) => /^t:[A-ZÑ]$/.test(l))).toHaveLength(100);
    expect(ctx.log).toContain('t:GATO');
    expect(ctx.log).toContain('t:Animales');
  });
  it('hoja de respuestas: marca cada palabra y no repite la lista', () => {
    const ctx = fakeCtx();
    drawWordSearch(canvas(ctx), ws, { title: 'Animales', subtitle: 'Busca' }, true);
    expect(ctx.log.filter((l: string) => l === 'stroke')).toHaveLength(2);
    expect(ctx.log).not.toContain('t:GATO');
    expect(ctx.log).toContain('t:Animales (respuestas)');
  });
  it('las hojas se cuentan según haya respuestas', () => {
    expect(wordSearchSheet(ws, { title: 't', subtitle: '' }, true).count).toBe(2);
    expect(wordSearchSheet(ws, { title: 't', subtitle: '' }, false).count).toBe(1);
  });
  it('laberinto: dibuja personaje y destino, y el camino solo en respuestas', () => {
    const m = generateMaze(7, 10, mulberry32(3));
    const a = fakeCtx(); drawMaze(canvas(a), m, { start: '🐭', end: '🧀' }, { title: 'L', subtitle: 'Ayuda' }, false);
    const b = fakeCtx(); drawMaze(canvas(b), m, { start: '🐭', end: '🧀' }, { title: 'L', subtitle: 'Ayuda' }, true);
    expect(a.log).toContain('t:🐭'); expect(a.log).toContain('t:🧀'); expect(a.log).toContain('t:Ayuda');
    expect(b.log.filter((l: string) => l === 'lineTo').length).toBeGreaterThan(a.log.filter((l: string) => l === 'lineTo').length - 1);
    expect(b.log).not.toContain('t:Ayuda');
    expect(mazeSheet(m, { start: 'a', end: 'b' }, { title: 't', subtitle: '' }, true).count).toBe(2);
  });
});
