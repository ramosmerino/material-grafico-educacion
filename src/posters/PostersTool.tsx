import { useEffect, useMemo, useRef, useState } from 'react';
import { Choice } from '../core/Choice';
import { ensureFonts } from '../core/fonts';
import { PAGE_SIZES } from '../core/pdf';
import { SheetWorkspace } from '../core/SheetWorkspace';
import { Step } from '../core/Step';
import { TourButton } from '../core/TourButton';
import s from '../core/core.module.css';
import { GRID_PRESETS, MAX_LETTER_PAGES, splitLetters, type GridId } from './layout';
import { drawPoster, letterSheet, tileGeometry, tileSheet, type LetterStyle, type Orientation, type PosterContent, type PosterFont } from './sheets';
import { POSTERS_TOUR_STEPS } from './tour';

const FONT_CHOICES: { value: PosterFont; label: string; hint: string }[] = [
  { value: 'Nunito', label: 'Redonda', hint: 'Clara y gruesa' },
  { value: 'Pacifico', label: 'Divertida', hint: 'Más infantil' },
  { value: 'Playfair Display', label: 'Elegante', hint: 'Con remates' },
  { value: 'Dancing Script', label: 'Cursiva', hint: 'Letra ligada' },
];

const ORIENT_CHOICES = [
  { value: 'portrait' as Orientation, label: 'Vertical', hint: 'Hoja de pie' },
  { value: 'landscape' as Orientation, label: 'Horizontal', hint: 'Hoja acostada' },
];

const ColorField = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
  <label className="field" style={{ maxWidth: 200 }}><span>{label}</span><input type="color" value={value} onChange={(e) => onChange(e.target.value)} /></label>
);

function LettersBuilder() {
  const [text, setText] = useState('Bienvenidos');
  const [upper, setUpper] = useState(true);
  const [style, setStyle] = useState<LetterStyle>('fill');
  const [font, setFont] = useState<PosterFont>('Nunito');
  const [color, setColor] = useState('#3b8ea5');
  const [orientation, setOrientation] = useState<Orientation>('portrait');

  const total = splitLetters(text, upper).length;
  const sheet = useMemo(
    () => (total > 0 && total <= MAX_LETTER_PAGES ? letterSheet({ text, upper, style, font, color, orientation }) : null),
    [text, upper, style, font, color, orientation, total],
  );

  return (
    <SheetWorkspace sheet={sheet} fileBase="cartel-letras" paper={PAGE_SIZES.A4}
      emptyHint={total > MAX_LETTER_PAGES ? `Es muy largo: máximo ${MAX_LETTER_PAGES} letras (tiene ${total}).` : 'Escribe una palabra o frase para ver las letras.'}>
      <Step n={2} title="Escribe la palabra o frase" hint="Se imprime una hoja por cada letra.">
        <label className="field" data-tour="let-text"><span>Palabra o frase</span>
          <input value={text} onChange={(e) => setText(e.target.value)} /></label>
        <p className="hint">{total} {total === 1 ? 'hoja' : 'hojas'}</p>
        {total > MAX_LETTER_PAGES && <div className="notice notice-warn">Son demasiadas letras. Usa una frase más corta (máximo {MAX_LETTER_PAGES}).</div>}
        <label data-tour="let-case" style={{ display: 'flex', gap: 8, alignItems: 'center', margin: '8px 0' }}>
          <input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} /> Todo en mayúsculas
        </label>
      </Step>
      <Step n={3} title="Elige cómo serán las letras">
        <p className="hint">Relleno o contorno</p>
        <Choice tour="let-style" value={style} onChange={setStyle} options={[
          { value: 'fill', label: 'Con relleno', hint: 'Letra de color' },
          { value: 'outline', label: 'Solo contorno', hint: 'Para pintar' },
        ]} />
        <p className="hint">Tipo de letra</p>
        <Choice tour="let-font" value={font} onChange={setFont} options={FONT_CHOICES} />
        <div data-tour="let-color" style={{ marginTop: 12 }}><ColorField label="Color" value={color} onChange={setColor} /></div>
        <p className="hint">Forma de la hoja</p>
        <Choice tour="let-orient" value={orientation} onChange={setOrientation} options={ORIENT_CHOICES} />
      </Step>
    </SheetWorkspace>
  );
}

/** Dibujo pequeño del cartel completo, con las líneas donde se unen las hojas. */
function PosterMap({ grid, orientation, content }: { grid: GridId; orientation: Orientation; content: PosterContent }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let cancelled = false;
    const g = tileGeometry({ grid, orientation });
    ensureFonts([{ fontFamily: content.font, bold: true, italic: false }]).then(() => {
      if (cancelled) return;
      const W = 420;
      canvas.width = W;
      canvas.height = Math.round((W * g.posterH) / g.posterW);
      const ctx = canvas.getContext('2d')!;
      const k = W / g.posterW;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      drawPoster(ctx, g.posterW, g.posterH, content);
      ctx.strokeStyle = '#3b8ea5';
      ctx.setLineDash([30, 20]);
      ctx.lineWidth = 6;
      for (let c = 1; c < g.cols; c++) { ctx.beginPath(); ctx.moveTo(c * g.innerW, 0); ctx.lineTo(c * g.innerW, g.posterH); ctx.stroke(); }
      for (let r = 1; r < g.rows; r++) { ctx.beginPath(); ctx.moveTo(0, r * g.innerH); ctx.lineTo(g.posterW, r * g.innerH); ctx.stroke(); }
      ctx.setLineDash([]);
      ctx.fillStyle = '#3b8ea5';
      ctx.font = `700 ${Math.min(g.innerW, g.innerH) * 0.18}px "Nunito"`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      g.tiles.forEach((t) => ctx.fillText(String(t.index + 1), t.col * g.innerW + 30, t.row * g.innerH + 20));
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    });
    return () => { cancelled = true; };
  }, [grid, orientation, content]);
  return <canvas ref={ref} data-tour="til-map" style={{ width: '100%', maxWidth: 420, height: 'auto', border: '1px solid var(--line)', borderRadius: 8, display: 'block' }} aria-label="Cartel armado" />;
}

function TilesBuilder() {
  const [kind, setKind] = useState<'text' | 'image'>('text');
  const [text, setText] = useState('¡Feliz día del niño!');
  const [font, setFont] = useState<PosterFont>('Pacifico');
  const [textColor, setTextColor] = useState('#e0674f');
  const [background, setBackground] = useState('#fff8e8');
  const [grid, setGrid] = useState<GridId>('2x2');
  const [orientation, setOrientation] = useState<Orientation>('landscape');
  const [fit, setFit] = useState<'cover' | 'contain'>('cover');
  const [image, setImage] = useState<ImageBitmap | null>(null);
  const [imageName, setImageName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => () => image?.close(), [image]);

  async function pick(file: File) {
    setError('');
    try {
      const bmp = await createImageBitmap(file);
      setImage(bmp);
      setImageName(file.name);
    } catch {
      setError('No se pudo leer la imagen. Prueba con otro archivo (PNG o JPG).');
    }
  }

  const content = useMemo<PosterContent>(() => ({ kind, text, font, textColor, background, image, fit }), [kind, text, font, textColor, background, image, fit]);
  const ready = kind === 'text' ? text.trim().length > 0 : !!image;
  const sheet = useMemo(() => (ready ? tileSheet({ grid, orientation, content }) : null), [ready, grid, orientation, content]);
  const sheets = GRID_PRESETS[grid].cols * GRID_PRESETS[grid].rows;

  return (
    <SheetWorkspace sheet={sheet} fileBase="cartel-grande" paper={PAGE_SIZES.A4}
      emptyHint={kind === 'text' ? 'Escribe un texto para ver el cartel.' : 'Sube una imagen para ver el cartel.'}>
      <Step n={2} title="Elige el contenido del cartel">
        <Choice tour="til-content" value={kind} onChange={setKind} options={[
          { value: 'text', label: '🔤 Un texto', hint: 'Se agranda solo' },
          { value: 'image', label: '🖼️ Una imagen', hint: 'Dibujo, foto o mapa' },
        ]} />
        {kind === 'text' ? (
          <label className="field" data-tour="til-text" style={{ marginTop: 12 }}><span>Texto (puedes usar varias líneas)</span>
            <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} /></label>
        ) : (
          <div data-tour="til-image" style={{ marginTop: 12 }}>
            <label className="btn">
              {image ? 'Cambiar imagen' : 'Subir imagen'}
              <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) pick(f); e.target.value = ''; }} />
            </label>
            {imageName && <span className="hint"> {imageName}</span>}
            {error && <div className="notice notice-error">{error}</div>}
            <p className="hint">Mientras más grande sea el archivo, mejor se verá el cartel impreso.</p>
            <p className="hint">¿Cómo ajustar la imagen?</p>
            <Choice value={fit} onChange={setFit} options={[
              { value: 'cover', label: 'Llenar todo', hint: 'Puede recortar los bordes' },
              { value: 'contain', label: 'Que se vea completa', hint: 'Pueden quedar bordes' },
            ]} />
          </div>
        )}
      </Step>
      <Step n={3} title="Elige el tamaño del cartel">
        <p className="hint">Cantidad de hojas A4</p>
        <Choice tour="til-grid" value={grid} onChange={setGrid} options={(Object.keys(GRID_PRESETS) as GridId[]).map((k) => ({
          value: k, label: `${GRID_PRESETS[k].cols * GRID_PRESETS[k].rows} hojas`, hint: `${GRID_PRESETS[k].cols} de ancho × ${GRID_PRESETS[k].rows} de alto`,
        }))} />
        <p className="hint">Forma de cada hoja</p>
        <Choice tour="til-orient" value={orientation} onChange={setOrientation} options={ORIENT_CHOICES} />
        <div data-tour="til-colors" style={{ marginTop: 12 }}>
          <div className={s.choices}>
            <ColorField label="Color de fondo" value={background} onChange={setBackground} />
            {kind === 'text' && <ColorField label="Color del texto" value={textColor} onChange={setTextColor} />}
          </div>
          {kind === 'text' && (<><p className="hint">Tipo de letra</p><Choice value={font} onChange={setFont} options={FONT_CHOICES} /></>)}
        </div>
      </Step>
      <Step n={4} title="Así queda armado" hint={`Se arma con ${sheets} hojas. Las líneas celestes muestran dónde se unen.`}>
        <PosterMap grid={grid} orientation={orientation} content={content} />
      </Step>
    </SheetWorkspace>
  );
}

export function PostersTool() {
  const [mode, setMode] = useState<'letters' | 'tiles'>('letters');
  return (
    <div>
      <div className={s.toolHead}><TourButton steps={POSTERS_TOUR_STEPS} /></div>
      <Step n={1} title="¿Qué quieres hacer?">
        <Choice tour="post-kind" value={mode} onChange={setMode} options={[
          { value: 'letters', label: '🔠 Letras grandes', hint: 'Una letra por hoja, para carteles de bienvenida' },
          { value: 'tiles', label: '🗺️ Cartel grande', hint: 'Un texto o imagen repartido en varias hojas' },
        ]} />
      </Step>
      {mode === 'letters' ? <LettersBuilder /> : <TilesBuilder />}
    </div>
  );
}
