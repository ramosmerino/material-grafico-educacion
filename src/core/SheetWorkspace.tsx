import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ensureFonts } from './fonts';
import type { PageSize } from './pdf';
import type { Sheet } from './sheet';
import { downloadSheetPdf, downloadSheetPng, downloadSheetZip } from './sheetExport';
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
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState('');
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

  async function run(job: () => Promise<void>) {
    setError('');
    setProgress(0);
    try { await job(); } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo preparar la descarga.'); } finally { setProgress(null); }
  }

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
            <div className={s.exportBar} data-tour="export">
              <button className="btn btn-primary" disabled={progress !== null} onClick={() => run(() => downloadSheetPdf(sheet, fileBase, paper, setProgress))}>
                Descargar PDF para imprimir
              </button>
              <button className="btn" disabled={progress !== null} onClick={() => run(() => downloadSheetPng(sheet, fileBase, current))}>
                Descargar esta hoja (imagen)
              </button>
              {count > 1 && (
                <button className="btn" disabled={progress !== null} onClick={() => run(() => downloadSheetZip(sheet, fileBase, setProgress))}>
                  Descargar todas (imágenes en ZIP)
                </button>
              )}
            </div>
            {progress !== null && <div className={s.progress}><div style={{ width: `${progress}%` }} /></div>}
            {error && <div className="notice notice-error">{error}</div>}
            <p className="hint">El PDF tiene {count} {count === 1 ? 'hoja' : 'hojas'} tamaño {paper.label}.</p>
          </>
        ) : (
          <p className="hint" data-tour="export">{emptyHint}</p>
        )}
      </div>
    </div>
  );
}
