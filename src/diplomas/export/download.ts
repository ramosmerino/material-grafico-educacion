import JSZip from 'jszip';
import type { GeneratedDiploma } from '../types';

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export async function buildZip(items: GeneratedDiploma[], onProgress?: (pct: number) => void): Promise<Blob> {
  const zip = new JSZip();
  for (const d of items) zip.file(d.filename, d.blob);
  // Los PNG ya están comprimidos: STORE es más rápido y no pierde tamaño.
  return zip.generateAsync({ type: 'blob', compression: 'STORE' }, (m) => onProgress?.(m.percent));
}
