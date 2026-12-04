import { useMemo, useState } from 'react';
import { Choice } from '../core/Choice';
import { PAGE_SIZES } from '../core/pdf';
import { SheetWorkspace } from '../core/SheetWorkspace';
import { Step } from '../core/Step';
import { TourButton } from '../core/TourButton';
import s from '../core/core.module.css';
import { generateMaze, MAZE_SIZES, type MazeSize } from './maze';
import { mulberry32, randomSeed } from './rng';
import { mazeSheet, wordSearchSheet } from './sheets';
import { PUZZLES_TOUR_STEPS } from './tour';
import { generateWordSearch, normalizeWord, type Difficulty } from './wordSearch';

const GRID_SIZES = { small: 10, medium: 13, large: 16 } as const;
type GridSize = keyof typeof GRID_SIZES;

const MAZE_PAIRS = {
  raton: { start: '🐭', end: '🧀', text: 'Ayuda al ratón a llegar al queso.', label: 'Ratón y queso' },
  perro: { start: '🐶', end: '🦴', text: 'Ayuda al perrito a llegar al hueso.', label: 'Perrito y hueso' },
  abeja: { start: '🐝', end: '🌻', text: 'Ayuda a la abeja a llegar a la flor.', label: 'Abeja y flor' },
  conejo: { start: '🐰', end: '🥕', text: 'Ayuda al conejo a llegar a la zanahoria.', label: 'Conejo y zanahoria' },
  cohete: { start: '🚀', end: '🌍', text: 'Ayuda al cohete a llegar a la Tierra.', label: 'Cohete y Tierra' },
} as const;
type PairId = keyof typeof MAZE_PAIRS;

function Check({ checked, onChange, children, tour }: { checked: boolean; onChange: (v: boolean) => void; children: string; tour?: string }) {
  return (
    <label data-tour={tour} style={{ display: 'flex', gap: 8, alignItems: 'center', margin: '8px 0', cursor: 'pointer' }}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /> {children}
    </label>
  );
}

function WordSearchBuilder() {
  const [title, setTitle] = useState('Sopa de letras');
  const [text, setText] = useState('gato\nperro\nconejo\npato\nvaca');
  const [size, setSize] = useState<GridSize>('medium');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [answers, setAnswers] = useState(true);
  const [seed, setSeed] = useState(randomSeed);

  const words = useMemo(() => text.split(/\r?\n/).map((w) => w.trim()).filter(Boolean), [text]);
  const ws = useMemo(() => generateWordSearch(words, GRID_SIZES[size], difficulty, mulberry32(seed)), [words, size, difficulty, seed]);
  const ignored = words.filter((w) => normalizeWord(w).length < 2);
  const sheet = useMemo(
    () => (ws.placements.length ? wordSearchSheet(ws, { title, subtitle: 'Encuentra estas palabras en la sopa de letras.' }, answers) : null),
    [ws, title, answers],
  );

  return (
    <SheetWorkspace sheet={sheet} fileBase="sopa-de-letras" paper={PAGE_SIZES.A4} emptyHint="Escribe al menos una palabra para ver la sopa de letras.">
      <Step n={2} title="Escribe el título y las palabras">
        <label className="field" data-tour="ws-title"><span>Título</span><input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
        <label className="field" data-tour="ws-words"><span>Palabras a buscar (una por línea)</span>
          <textarea rows={7} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} /></label>
        {ws.skipped.length > 0 && <div className="notice notice-warn">No cupieron: {ws.skipped.join(', ')}. Elige un tamaño más grande o quita alguna palabra.</div>}
        {ignored.length > 0 && <div className="notice notice-warn">Se ignoran por ser muy cortas: {ignored.join(', ')}.</div>}
      </Step>
      <Step n={3} title="Elige cómo será">
        <p className="hint">Tamaño de la cuadrícula</p>
        <Choice tour="ws-size" value={size} onChange={setSize} options={[
          { value: 'small', label: 'Pequeña', hint: '10 × 10' },
          { value: 'medium', label: 'Mediana', hint: '13 × 13' },
          { value: 'large', label: 'Grande', hint: '16 × 16' },
        ]} />
        <p className="hint">Dificultad</p>
        <Choice tour="ws-difficulty" value={difficulty} onChange={setDifficulty} options={[
          { value: 'easy', label: 'Fácil', hint: '→ y ↓' },
          { value: 'medium', label: 'Media', hint: 'También en diagonal' },
          { value: 'hard', label: 'Difícil', hint: 'Diagonal y al revés' },
        ]} />
        <Check tour="ws-answers" checked={answers} onChange={setAnswers}>Agregar hoja de respuestas</Check>
        <button className="btn btn-small" data-tour="ws-shuffle" onClick={() => setSeed(randomSeed())}>🔀 Mezclar de nuevo</button>
      </Step>
    </SheetWorkspace>
  );
}

function MazeBuilder() {
  const [title, setTitle] = useState('Laberinto');
  const [size, setSize] = useState<MazeSize>('medium');
  const [pair, setPair] = useState<PairId>('raton');
  const [answers, setAnswers] = useState(true);
  const [seed, setSeed] = useState(randomSeed);

  const maze = useMemo(() => generateMaze(MAZE_SIZES[size].cols, MAZE_SIZES[size].rows, mulberry32(seed)), [size, seed]);
  const look = MAZE_PAIRS[pair];
  const sheet = useMemo(
    () => mazeSheet(maze, { start: look.start, end: look.end }, { title, subtitle: look.text }, answers),
    [maze, look, title, answers],
  );

  return (
    <SheetWorkspace sheet={sheet} fileBase="laberinto" paper={PAGE_SIZES.A4} emptyHint="">
      <Step n={2} title="Escribe el título">
        <label className="field" data-tour="maze-title"><span>Título</span><input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
      </Step>
      <Step n={3} title="Elige cómo será">
        <p className="hint">Tamaño</p>
        <Choice tour="maze-size" value={size} onChange={setSize} options={[
          { value: 'easy', label: 'Fácil', hint: 'Para los más pequeños' },
          { value: 'medium', label: 'Medio' },
          { value: 'hard', label: 'Difícil', hint: 'Con muchos caminos' },
        ]} />
        <p className="hint">Personaje y destino</p>
        <Choice tour="maze-pair" value={pair} onChange={setPair} options={(Object.keys(MAZE_PAIRS) as PairId[]).map((k) => ({ value: k, label: `${MAZE_PAIRS[k].start} ${MAZE_PAIRS[k].end}`, hint: MAZE_PAIRS[k].label }))} />
        <Check tour="maze-answers" checked={answers} onChange={setAnswers}>Agregar hoja de respuestas</Check>
        <button className="btn btn-small" data-tour="maze-new" onClick={() => setSeed(randomSeed())}>🔀 Crear otro laberinto</button>
      </Step>
    </SheetWorkspace>
  );
}

export function PuzzlesTool() {
  const [kind, setKind] = useState<'wordsearch' | 'maze'>('wordsearch');
  return (
    <div>
      <div className={s.toolHead}><TourButton steps={PUZZLES_TOUR_STEPS} /></div>
      <Step n={1} title="¿Qué quieres crear?">
        <Choice tour="puz-kind" value={kind} onChange={setKind} options={[
          { value: 'wordsearch', label: '🔤 Sopa de letras', hint: 'Encontrar palabras escondidas' },
          { value: 'maze', label: '🌀 Laberinto', hint: 'Encontrar el camino' },
        ]} />
      </Step>
      {kind === 'wordsearch' ? <WordSearchBuilder /> : <MazeBuilder />}
    </div>
  );
}
