import { shuffle } from './rng';

export interface Cell { n: boolean; e: boolean; s: boolean; w: boolean }
export interface Maze { cols: number; rows: number; cells: Cell[][] }
export type Pos = [row: number, col: number];

export type MazeSize = 'easy' | 'medium' | 'hard';
export const MAZE_SIZES: Record<MazeSize, { cols: number; rows: number }> = {
  easy: { cols: 7, rows: 10 },
  medium: { cols: 11, rows: 15 },
  hard: { cols: 16, rows: 22 },
};

const STEPS: { key: 'n' | 'e' | 's' | 'w'; opp: 'n' | 'e' | 's' | 'w'; dr: number; dc: number }[] = [
  { key: 'n', opp: 's', dr: -1, dc: 0 },
  { key: 'e', opp: 'w', dr: 0, dc: 1 },
  { key: 's', opp: 'n', dr: 1, dc: 0 },
  { key: 'w', opp: 'e', dr: 0, dc: -1 },
];

/** Laberinto «perfecto» (un único camino entre dos puntos) con el método de retroceso. Entrada arriba a la izquierda, salida abajo a la derecha. */
export function generateMaze(cols: number, rows: number, rng: () => number): Maze {
  const cells: Cell[][] = Array.from({ length: rows }, () => Array.from({ length: cols }, () => ({ n: true, e: true, s: true, w: true })));
  const visited = Array.from({ length: rows }, () => Array<boolean>(cols).fill(false));
  const stack: Pos[] = [[0, 0]];
  visited[0][0] = true;
  while (stack.length) {
    const [r, c] = stack[stack.length - 1];
    const options = shuffle(STEPS, rng).filter((d) => {
      const nr = r + d.dr, nc = c + d.dc;
      return nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited[nr][nc];
    });
    if (options.length === 0) { stack.pop(); continue; }
    const d = options[0];
    const nr = r + d.dr, nc = c + d.dc;
    cells[r][c][d.key] = false;
    cells[nr][nc][d.opp] = false;
    visited[nr][nc] = true;
    stack.push([nr, nc]);
  }
  cells[0][0].n = false; // entrada
  cells[rows - 1][cols - 1].s = false; // salida
  return { cols, rows, cells };
}

/** Camino más corto de la entrada a la salida (búsqueda en anchura). */
export function solveMaze(m: Maze): Pos[] {
  const start: Pos = [0, 0];
  const end: Pos = [m.rows - 1, m.cols - 1];
  const prev = new Map<number, number>();
  const id = (r: number, c: number) => r * m.cols + c;
  const queue: Pos[] = [start];
  prev.set(id(0, 0), -1);
  while (queue.length) {
    const [r, c] = queue.shift()!;
    if (r === end[0] && c === end[1]) break;
    for (const d of STEPS) {
      if (m.cells[r][c][d.key]) continue;
      const nr = r + d.dr, nc = c + d.dc;
      if (nr < 0 || nr >= m.rows || nc < 0 || nc >= m.cols || prev.has(id(nr, nc))) continue;
      prev.set(id(nr, nc), id(r, c));
      queue.push([nr, nc]);
    }
  }
  const path: Pos[] = [];
  for (let cur = id(end[0], end[1]); cur !== -1 && prev.has(cur); cur = prev.get(cur)!) path.push([Math.floor(cur / m.cols), cur % m.cols]);
  return path.reverse();
}

/** Cantidad de pasajes abiertos entre celdas vecinas. */
export function countPassages(m: Maze): number {
  let n = 0;
  for (let r = 0; r < m.rows; r++) for (let c = 0; c < m.cols; c++) {
    if (c < m.cols - 1 && !m.cells[r][c].e) n++;
    if (r < m.rows - 1 && !m.cells[r][c].s) n++;
  }
  return n;
}
