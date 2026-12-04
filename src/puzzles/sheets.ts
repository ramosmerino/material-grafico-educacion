import type { Sheet } from '../core/sheet';
import { solveMaze, type Maze } from './maze';
import type { WordSearch } from './wordSearch';

export const PAGE = { width: 2480, height: 3508 };
const MARGIN = PAGE.width * 0.08;
const INK = '#2b3a4a';
const COLORS = ['#ef8d7d', '#3b8ea5', '#f4b942', '#7fb685', '#b08fd6', '#e86f9c'];

export interface PuzzleTexts { title: string; subtitle: string }

function begin(canvas: HTMLCanvasElement, texts: PuzzleTexts, answers: boolean) {
  const ctx = canvas.getContext('2d')!;
  const k = canvas.width / PAGE.width;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, PAGE.width, PAGE.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  const title = answers ? `${texts.title.trim() || 'Pasatiempo'} (respuestas)` : texts.title.trim() || 'Pasatiempo';
  ctx.font = `700 ${PAGE.height * 0.05}px "Pacifico"`;
  ctx.fillText(title, PAGE.width / 2, PAGE.height * 0.07, PAGE.width - MARGIN * 2);
  if (texts.subtitle && !answers) {
    ctx.font = `400 ${PAGE.height * 0.022}px "Nunito"`;
    ctx.fillText(texts.subtitle, PAGE.width / 2, PAGE.height * 0.115, PAGE.width - MARGIN * 2);
  }
  return ctx;
}

/** Posición y tamaño de la cuadrícula de la sopa de letras. */
export function wordSearchGeometry(size: number) {
  const gridW = PAGE.width - MARGIN * 2;
  const cell = gridW / size;
  return { x: MARGIN, y: PAGE.height * 0.15, cell, gridW };
}

export function drawWordSearch(canvas: HTMLCanvasElement, ws: WordSearch, texts: PuzzleTexts, answers: boolean) {
  const ctx = begin(canvas, texts, answers);
  const g = wordSearchGeometry(ws.size);
  if (answers) {
    ws.placements.forEach((p, i) => {
      ctx.strokeStyle = COLORS[i % COLORS.length] + '99';
      ctx.lineWidth = g.cell * 0.78;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(g.x + (p.col + 0.5) * g.cell, g.y + (p.row + 0.5) * g.cell);
      const n = p.letters.length - 1;
      ctx.lineTo(g.x + (p.col + p.dc * n + 0.5) * g.cell, g.y + (p.row + p.dr * n + 0.5) * g.cell);
      ctx.stroke();
    });
  }
  ctx.strokeStyle = '#c9d3dc';
  ctx.lineWidth = 3;
  ctx.strokeRect(g.x, g.y, g.gridW, g.gridW);
  ctx.fillStyle = INK;
  ctx.font = `700 ${g.cell * 0.55}px "Nunito"`;
  ws.grid.forEach((row, r) => row.forEach((ch, c) => ctx.fillText(ch, g.x + (c + 0.5) * g.cell, g.y + (r + 0.5) * g.cell)));

  if (!answers) {
    const words = ws.placements.map((p) => p.word.toLocaleUpperCase('es')).sort((a, b) => a.localeCompare(b, 'es'));
    const top = g.y + g.gridW + PAGE.height * 0.04;
    const cols = 3;
    const rowH = PAGE.height * 0.03;
    ctx.textAlign = 'left';
    ctx.font = `700 ${PAGE.height * 0.022}px "Nunito"`;
    const colW = (PAGE.width - MARGIN * 2) / cols;
    words.forEach((w, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      ctx.fillText(w, MARGIN + col * colW, top + row * rowH, colW - 20);
    });
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

/** Posición y tamaño del laberinto: celdas cuadradas, centrado en el espacio disponible. */
export function mazeGeometry(cols: number, rows: number) {
  const availW = PAGE.width - MARGIN * 2;
  const top = PAGE.height * 0.15;
  const availH = PAGE.height - top - PAGE.height * 0.06;
  const cell = Math.min(availW / cols, availH / rows);
  return { cell, x: (PAGE.width - cell * cols) / 2, y: top + (availH - cell * rows) / 2 };
}

export interface MazeLook { start: string; end: string }

export function drawMaze(canvas: HTMLCanvasElement, m: Maze, look: MazeLook, texts: PuzzleTexts, answers: boolean) {
  const ctx = begin(canvas, texts, answers);
  const g = mazeGeometry(m.cols, m.rows);
  if (answers) {
    const path = solveMaze(m);
    ctx.strokeStyle = '#ef8d7dcc';
    ctx.lineWidth = g.cell * 0.28;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    path.forEach(([r, c], i) => {
      const x = g.x + (c + 0.5) * g.cell, y = g.y + (r + 0.5) * g.cell;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(4, g.cell * 0.09);
  ctx.lineCap = 'round';
  const seg = (x1: number, y1: number, x2: number, y2: number) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
  for (let r = 0; r < m.rows; r++) for (let c = 0; c < m.cols; c++) {
    const cell = m.cells[r][c];
    const x = g.x + c * g.cell, y = g.y + r * g.cell;
    if (cell.n) seg(x, y, x + g.cell, y);
    if (cell.w) seg(x, y, x, y + g.cell);
    if (r === m.rows - 1 && cell.s) seg(x, y + g.cell, x + g.cell, y + g.cell);
    if (c === m.cols - 1 && cell.e) seg(x + g.cell, y, x + g.cell, y + g.cell);
  }
  ctx.font = `${g.cell * 0.6}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
  ctx.fillText(look.start, g.x + g.cell * 0.5, g.y + g.cell * 0.5);
  ctx.fillText(look.end, g.x + (m.cols - 0.5) * g.cell, g.y + (m.rows - 0.5) * g.cell);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

const FONTS = [
  { fontFamily: 'Pacifico', bold: false, italic: false },
  { fontFamily: 'Nunito', bold: true, italic: false },
  { fontFamily: 'Nunito', bold: false, italic: false },
];

export function wordSearchSheet(ws: WordSearch, texts: PuzzleTexts, withAnswers: boolean): Sheet {
  return {
    count: withAnswers ? 2 : 1, width: PAGE.width, height: PAGE.height, fonts: FONTS,
    render: (canvas, i) => drawWordSearch(canvas, ws, texts, i === 1),
  };
}

export function mazeSheet(m: Maze, look: MazeLook, texts: PuzzleTexts, withAnswers: boolean): Sheet {
  return {
    count: withAnswers ? 2 : 1, width: PAGE.width, height: PAGE.height, fonts: FONTS,
    render: (canvas, i) => drawMaze(canvas, m, look, texts, i === 1),
  };
}
