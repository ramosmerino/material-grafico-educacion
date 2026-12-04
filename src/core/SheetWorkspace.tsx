import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ensureFonts } from './fonts';
import type { PageSize } from './pdf';
import type { Sheet } from './sheet';
import { ExportBar } from './ExportBar';
import s from './core.module.css';

interface Props {
  sheet: Sheet | null;
  /** Nombre base de los archivos descargados (sin extensión). */
  fileBase: string;
  paper: PageSize;
  /** Texto que se muestra mientras no hay nada que imprimir. */
  emptyHint: string;
  children?: ReactNode;
}

const PREVIEW_WIDTH = 900;

/** Vista previa con cambio de página y botones de descarga, compartida por las herramientas de hojas. */
export function SheetWorkspace({ sheet, fileBase, paper, emptyHint, children }: Props) {
  const [page, setPage] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const count = sheet?.count ?? 0;
  const current = Math.min(page, Math.max(0, count - 1));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !sheet || count === 0) return;
    let cancelled = false;
    (async () => {
      if (sheet.fonts) await ensureFonts(sheet.fonts);
      if (cancelled) return;
      canvas.width = PREVIEW_WIDTH;
      canvas.height = Math.round((PREVIEW_WIDTH * sheet.height) / sheet.width);
      await sheet.render(canvas, current);
    })();
    return () => { cancelled = true; };
  }, [sheet, current, count]);

  return (
    <div className={s.workspace}>
      <div>{children}</div>
      <div className={s.preview} data-tour="preview">
        {sheet && count > 0 ? (
          <>
            <div className={s.previewStage}><canvas ref={canvasRef} className={s.previewCanvas} /></div>
            {count > 1 && (
              <div className={s.pager}>
                <button className="btn btn-small" onClick={() => setPage(current - 1)} disabled={current === 0}>◀ Anterior</button>
                <span>Hoja {current + 1} de {count}</span>
                <button className="btn btn-small" onClick={() => setPage(current + 1)} disabled={current >= count - 1}>Siguiente ▶</button>
              </div>
            )}
            <ExportBar sheet={sheet} fileBase={fileBase} paper={paper} page={current} />
            <p className="hint">El PDF tiene {count} {count === 1 ? 'hoja' : 'hojas'} tamaño {paper.label}.</p>
          </>
        ) : (
          <p className="hint">{emptyHint}</p>
        )}
      </div>
    </div>
  );
}
