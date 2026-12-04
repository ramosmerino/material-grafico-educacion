import { useState } from 'react';
import type { PageSize } from './pdf';
import type { Sheet } from './sheet';
import { downloadSheetPdf, downloadSheetPng, downloadSheetZip } from './sheetExport';
import s from './core.module.css';

interface Props {
  sheet: Sheet;
  fileBase: string;
  paper: PageSize;
  /** Página que se muestra ahora (para «descargar esta hoja»). */
  page?: number;
}

/** Botones para descargar las hojas como PDF o imágenes. */
export function ExportBar({ sheet, fileBase, paper, page = 0 }: Props) {
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState('');
  const count = sheet.count;

  async function run(job: () => Promise<void>) {
    setError('');
    setProgress(0);
    try { await job(); } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo preparar la descarga.'); } finally { setProgress(null); }
  }

  return (
    <div data-tour="export" style={{ width: '100%' }}>
      <div className={s.exportBar}>
        <button className="btn btn-primary" disabled={progress !== null} onClick={() => run(() => downloadSheetPdf(sheet, fileBase, paper, setProgress))}>
          Descargar PDF para imprimir
        </button>
        <button className="btn" disabled={progress !== null} onClick={() => run(() => downloadSheetPng(sheet, fileBase, page))}>
          {count > 1 ? 'Descargar esta hoja (imagen)' : 'Descargar imagen'}
        </button>
        {count > 1 && (
          <button className="btn" disabled={progress !== null} onClick={() => run(() => downloadSheetZip(sheet, fileBase, setProgress))}>
            Descargar todas (imágenes en ZIP)
          </button>
        )}
      </div>
      {progress !== null && <div className={s.progress} style={{ marginTop: 8 }}><div style={{ width: `${progress}%` }} /></div>}
      {error && <div className="notice notice-error">{error}</div>}
    </div>
  );
}
