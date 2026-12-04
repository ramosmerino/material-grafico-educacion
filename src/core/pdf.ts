/**
 * Generador mínimo de PDF (sin dependencias): una página por diploma,
 * con la imagen JPEG incrustada. Todo ocurre en el navegador.
 */
export interface PageSize {
  label: string;
  /** Tamaño en puntos PDF (1 pt = 1/72 pulgada), en vertical. */
  width: number;
  height: number;
  /** Píxeles máximos del lado largo al incrustar (A4 a 300 dpi). */
  maxLongSidePx: number;
}

export const PAGE_SIZES = {
  A4: { label: 'A4 (210 × 297 mm)', width: 595.28, height: 841.89, maxLongSidePx: 3508 },
  A5: { label: 'A5 (148 × 210 mm)', width: 419.53, height: 595.28, maxLongSidePx: 2480 },
} satisfies Record<string, PageSize>;
export type PageSizeId = keyof typeof PAGE_SIZES;

const nextTick = () => new Promise<void>((r) => setTimeout(r, 0));
const enc = new TextEncoder();
const fmt = (n: number) => n.toFixed(2);

async function toJpeg(blob: Blob, maxLongSide: number): Promise<{ bytes: Uint8Array; width: number; height: number }> {
  const bmp = await createImageBitmap(blob);
  const k = Math.min(1, maxLongSide / Math.max(bmp.width, bmp.height));
  const width = Math.round(bmp.width * k);
  const height = Math.round(bmp.height * k);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff'; // JPEG no tiene transparencia
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bmp, 0, 0, width, height);
  bmp.close();
  const jpg = await new Promise<Blob>((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error('No se pudo preparar la imagen para el PDF'))), 'image/jpeg', 0.95));
  return { bytes: new Uint8Array(await jpg.arrayBuffer()), width, height };
}

/**
 * Crea un PDF con una página del tamaño indicado por imagen. La orientación sigue
 * a la imagen y esta se escala SIN deformarse para caber centrada en la página.
 */
export async function buildPdf(images: Blob[], size: PageSize, onProgress?: (pct: number) => void): Promise<Blob> {
  const parts: (string | Uint8Array)[] = [];
  const offsets: number[] = [];
  let pos = 0;
  const push = (p: string | Uint8Array) => {
    const bytes = typeof p === 'string' ? enc.encode(p) : p;
    parts.push(bytes);
    pos += bytes.length;
  };
  const obj = (n: number, body: string | (string | Uint8Array)[]) => {
    offsets[n] = pos;
    push(`${n} 0 obj\n`);
    (Array.isArray(body) ? body : [body]).forEach(push);
    push('\nendobj\n');
  };

  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const pageObj = (i: number) => 3 + i * 3;
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, `<< /Type /Pages /Count ${images.length} /Kids [${images.map((_, i) => `${pageObj(i)} 0 R`).join(' ')}] >>`);

  for (let i = 0; i < images.length; i++) {
    const img = await toJpeg(images[i], size.maxLongSidePx);
    const landscape = img.width >= img.height;
    const pw = landscape ? size.height : size.width;
    const ph = landscape ? size.width : size.height;
    const s = Math.min(pw / img.width, ph / img.height);
    const w = img.width * s;
    const h = img.height * s;
    const content = `q ${fmt(w)} 0 0 ${fmt(h)} ${fmt((pw - w) / 2)} ${fmt((ph - h) / 2)} cm /Im0 Do Q`;
    const p = pageObj(i);
    obj(p, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${fmt(pw)} ${fmt(ph)}] /Resources << /XObject << /Im0 ${p + 2} 0 R >> >> /Contents ${p + 1} 0 R >>`);
    obj(p + 1, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    obj(p + 2, [
      `<< /Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.bytes.length} >>\nstream\n`,
      img.bytes,
      '\nendstream',
    ]);
    onProgress?.(((i + 1) / images.length) * 100);
    await nextTick();
  }

  const count = 3 + images.length * 3;
  const xref = pos;
  push(`xref\n0 ${count}\n0000000000 65535 f \n`);
  for (let n = 1; n < count; n++) push(`${String(offsets[n]).padStart(10, '0')} 00000 n \n`);
  push(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts as BlobPart[], { type: 'application/pdf' });
}
