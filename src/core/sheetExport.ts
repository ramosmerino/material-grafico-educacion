import JSZip from 'jszip';
import { downloadBlob } from '../diplomas/export/download';
import { buildPdf, type PageSize } from './pdf';
import { ensureFonts } from './fonts';
import { pageFilenames, type Sheet } from './sheet';

const nextTick = () => new Promise<void>((r) => setTimeout(r, 0));
const toBlob = (c: HTMLCanvasElement) =>
  new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('No se pudo crear la imagen'))), 'image/png'));

/** Dibuja todas las páginas en resolución completa y devuelve una imagen PNG por página. */
export async function renderSheetBlobs(sheet: Sheet, onProgress?: (pct: number) => void): Promise<Blob[]> {
  if (sheet.fonts) await ensureFonts(sheet.fonts);
  const canvas = document.createElement('canvas');
  canvas.width = sheet.width;
  canvas.height = sheet.height;
  const out: Blob[] = [];
  for (let i = 0; i < sheet.count; i++) {
    await sheet.render(canvas, i);
    out.push(await toBlob(canvas));
    onProgress?.(((i + 1) / sheet.count) * 50);
    await nextTick();
  }
  return out;
}

export async function downloadSheetPdf(sheet: Sheet, base: string, paper: PageSize, onProgress?: (pct: number) => void) {
  const blobs = await renderSheetBlobs(sheet, onProgress);
  const pdf = await buildPdf(blobs, paper, (p) => onProgress?.(50 + p / 2));
  downloadBlob(pdf, `${base}.pdf`);
}

export async function downloadSheetZip(sheet: Sheet, base: string, onProgress?: (pct: number) => void) {
  const blobs = await renderSheetBlobs(sheet, onProgress);
  const names = pageFilenames(base, blobs.length);
  const zip = new JSZip();
  blobs.forEach((b, i) => zip.file(names[i], b));
  const out = await zip.generateAsync({ type: 'blob', compression: 'STORE' }, (m) => onProgress?.(50 + m.percent / 2));
  downloadBlob(out, `${base}.zip`);
}

/** Descarga una sola página como imagen PNG. */
export async function downloadSheetPng(sheet: Sheet, base: string, index: number) {
  if (sheet.fonts) await ensureFonts(sheet.fonts);
  const canvas = document.createElement('canvas');
  canvas.width = sheet.width;
  canvas.height = sheet.height;
  await sheet.render(canvas, index);
  downloadBlob(await toBlob(canvas), pageFilenames(base, sheet.count)[index]);
}
