import { useMemo, useState } from 'react';
import { Choice } from '../core/Choice';
import { PAGE_SIZES } from '../core/pdf';
import { SheetWorkspace } from '../core/SheetWorkspace';
import { Step } from '../core/Step';
import { TourButton } from '../core/TourButton';
import s from '../core/core.module.css';
import { buildCalligraphySheet, cleanWords, type CalligraphyFont, type LetterCase, type SizeId, type TraceStyle } from './sheet';
import { CALLIGRAPHY_TOUR_STEPS } from './tour';

export function CalligraphyTool() {
  const [text, setText] = useState('Sofía');
  const [style, setStyle] = useState<TraceStyle>('dotted');
  const [font, setFont] = useState<CalligraphyFont>('Quicksand');
  const [letterCase, setLetterCase] = useState<LetterCase>('asis');
  const [size, setSize] = useState<SizeId>('medium');
  const [showGuides, setShowGuides] = useState(true);
  const [nameLine, setNameLine] = useState(true);

  const words = useMemo(() => cleanWords(text.split(/\r?\n/)), [text]);
  const sheet = useMemo(
    () => buildCalligraphySheet({ words, style, font, letterCase, size, showGuides, nameLine }),
    [words, style, font, letterCase, size, showGuides, nameLine],
  );

  return (
    <div>
      <div className={s.toolHead}><TourButton steps={CALLIGRAPHY_TOUR_STEPS} /></div>
      <SheetWorkspace sheet={sheet} fileBase="ficha-caligrafia" paper={PAGE_SIZES.A4} emptyHint="Escribe al menos una palabra para ver la ficha.">
        <Step n={1} title="Escribe las palabras" hint="Una por línea. Se hace una hoja por cada palabra.">
          <label className="field" data-tour="cal-words"><span>Palabras o nombres</span>
            <textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder={'Sofía\nmamá\nsol'} spellCheck={false} /></label>
          <p className="hint">{words.length} {words.length === 1 ? 'hoja' : 'hojas'}</p>
        </Step>
        <Step n={2} title="Elige cómo se verán las letras">
          <p className="hint">Cómo repasar</p>
          <Choice tour="cal-style" value={style} onChange={setStyle} options={[
            { value: 'dotted', label: 'Punteadas', hint: 'Unir los puntos con lápiz' },
            { value: 'gray', label: 'Grises', hint: 'Repasar sobre la letra' },
          ]} />
          <p className="hint">Tipo de letra</p>
          <Choice tour="cal-font" value={font} onChange={setFont} options={[
            { value: 'Quicksand', label: 'Imprenta', hint: 'Letra de palo' },
            { value: 'Nunito', label: 'Imprenta redonda', hint: 'Más suave' },
            { value: 'Dancing Script', label: 'Cursiva', hint: 'Letra ligada' },
          ]} />
          <p className="hint">Mayúsculas y minúsculas</p>
          <Choice tour="cal-case" value={letterCase} onChange={setLetterCase} options={[
            { value: 'asis', label: 'Como la escribí' },
            { value: 'upper', label: 'MAYÚSCULAS' },
            { value: 'lower', label: 'minúsculas' },
          ]} />
          <p className="hint">Tamaño de las letras</p>
          <Choice tour="cal-size" value={size} onChange={setSize} options={[
            { value: 'small', label: 'Pequeñas' },
            { value: 'medium', label: 'Medianas' },
            { value: 'large', label: 'Grandes' },
          ]} />
          <div data-tour="cal-options" style={{ marginTop: 12 }}>
            <label className="check" style={{ display: 'flex', gap: 8, alignItems: 'center', margin: '6px 0' }}>
              <input type="checkbox" checked={showGuides} onChange={(e) => setShowGuides(e.target.checked)} /> Mostrar renglones guía
            </label>
            <label className="check" style={{ display: 'flex', gap: 8, alignItems: 'center', margin: '6px 0' }}>
              <input type="checkbox" checked={nameLine} onChange={(e) => setNameLine(e.target.checked)} /> Agregar línea para escribir el nombre
            </label>
          </div>
        </Step>
      </SheetWorkspace>
    </div>
  );
}
