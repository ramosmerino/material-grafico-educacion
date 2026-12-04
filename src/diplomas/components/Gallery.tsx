import { useState } from 'react';
import { buildZip, downloadBlob } from '../export/download';
import { buildPdf, PAGE_SIZES } from '../../core/pdf';
import { slugify } from '../export/filenames';
import { applyEdit } from '../generation/results';
import type { GeneratedDiploma, Template } from '../types';
import { EditDiplomaDialog } from './EditDiplomaDialog';
import s from './Diplomas.module.css';

interface Props {
  results: GeneratedDiploma[];
  template: Template;
  /** Plantilla con la que se generó el lote (para editar diplomas individuales). */
  snapshot: Template | null;
  onChange: (results: GeneratedDiploma[]) => void;
}

export function Gallery({ results, template: t, snapshot, onChange }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = results.find((r) => r.id === editingId) ?? null;
  const [zipPct, setZipPct] = useState<number | null>(null);
  const [pdfPct, setPdfPct] = useState<number | null>(null);
  const [error, setError] = useState('');
  const pageSize = PAGE_SIZES.A4;
  const baseName = `${slugify(t.name) || 'curso'}-${t.generation.year}`;
  const overflowing = results.filter((r) => r.overflow);

  async function zip() {
    setZipPct(0);
    try {
      const blob = await buildZip(results, setZipPct);
      downloadBlob(blob, `diplomas-${baseName}.zip`);
    } finally {
      setZipPct(null);
    }
  }

  /** Un PDF con todos los diplomas (una página por diploma) o con uno solo. */
  async function pdf(items: GeneratedDiploma[], filename: string) {
    setError('');
    setPdfPct(0);
    try {
      downloadBlob(await buildPdf(items.map((d) => d.blob), pageSize, setPdfPct), filename);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo crear el PDF.');
    } finally {
      setPdfPct(null);
    }
  }

  if (results.length === 0) return <p className="hint">Aquí aparecerán los diplomas cuando los generes.</p>;
  return (
    <div>
      <div className={s.galleryBar} data-tour="downloads">
        <strong>{results.length} {results.length === 1 ? 'diploma listo' : 'diplomas listos'}</strong>
        <div className={s.row}>
          <button className="btn btn-primary" disabled={zipPct !== null} onClick={zip}>
            {zipPct !== null ? `Preparando ZIP… ${Math.round(zipPct)}%` : 'Descargar todos (ZIP)'}
          </button>
          <button className="btn btn-primary" disabled={pdfPct !== null} onClick={() => pdf(results, `diplomas-${baseName}.pdf`)}>
            {pdfPct !== null ? `Preparando PDF… ${Math.round(pdfPct)}%` : 'Descargar todos (PDF)'}
          </button>
        </div>
      </div>
      <p className="hint">El PDF tiene una página por diploma, tamaño {pageSize.label}. La página se orienta según el diploma y la imagen se ajusta sin deformarse.</p>
      {error && <div className="notice notice-error">{error}</div>}
      {overflowing.length > 0 && (
        <div className="notice notice-warn">
          El nombre no cabe, ni con el tamaño mínimo, en: {overflowing.map((r) => r.student).join(', ')}. Amplía el área del campo o baja el tamaño mínimo y vuelve a generar.
        </div>
      )}
      <div className={s.gallery} data-tour="gallery">
        {results.map((r, i) => (
          <figure key={r.id} className={s.thumb}>
            <img src={r.thumbUrl} alt={`Diploma de ${r.student}`} loading="lazy" decoding="async" />
            <figcaption>
              <span title={r.student}>{r.overflow && '⚠️ '}{r.student}</span>
              <span className={s.row}>
                <button className="btn btn-small" data-tour={i === 0 ? 'edit-diploma' : undefined} disabled={!snapshot} onClick={() => setEditingId(r.id)}>✏️ Editar</button>
                <button className="btn btn-small" onClick={() => downloadBlob(r.blob, r.filename)}>PNG</button>
                <button className="btn btn-small" disabled={pdfPct !== null} onClick={() => pdf([r], r.filename.replace(/\.png$/, '.pdf'))}>PDF</button>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
      {editing && snapshot && (
        <EditDiplomaDialog
          diploma={editing}
          template={snapshot}
          onClose={() => setEditingId(null)}
          onSave={(patch) => {
            URL.revokeObjectURL(editing.thumbUrl);
            onChange(applyEdit(results, editing.id, patch));
            setEditingId(null);
          }}
        />
      )}
    </div>
  );
}
