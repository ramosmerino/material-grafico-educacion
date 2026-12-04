import { useEffect, useState } from 'react';

/**
 * Decodifica un Blob a ImageBitmap y libera memoria al cambiar.
 * Solo devuelve el bitmap si corresponde al Blob actual, para no dibujar uno ya liberado.
 */
export function useBitmap(blob: Blob | null): ImageBitmap | null {
  const [state, setState] = useState<{ blob: Blob; bmp: ImageBitmap } | null>(null);
  useEffect(() => {
    if (!blob) return;
    let cancelled = false;
    let created: ImageBitmap | null = null;
    createImageBitmap(blob).then((b) => {
      if (cancelled) b.close();
      else { created = b; setState({ blob, bmp: b }); }
    }).catch(() => setState(null));
    return () => { cancelled = true; created?.close(); };
  }, [blob]);
  return blob && state?.blob === blob ? state.bmp : null;
}

const blobIds = new WeakMap<Blob, number>();
let blobCounter = 0;
function blobKey(b: Blob | null): number {
  if (!b) return 0;
  if (!blobIds.has(b)) blobIds.set(b, ++blobCounter);
  return blobIds.get(b)!;
}

/** Igual que useBitmap pero para varias imágenes (por id). Solo incluye las ya decodificadas y vigentes. */
export function useBitmapMap(items: { id: string; blob: Blob | null }[]): ReadonlyMap<string, ImageBitmap> {
  const [state, setState] = useState<Map<string, { blob: Blob; bmp: ImageBitmap }>>(new Map());
  // Dependemos de las identidades de los blobs, no del arreglo (que cambia en cada edición).
  const key = items.map((i) => `${i.id}:${blobKey(i.blob)}`).join('|');
  useEffect(() => {
    let cancelled = false;
    const created: ImageBitmap[] = [];
    for (const it of items) {
      if (!it.blob) continue;
      const blob = it.blob;
      createImageBitmap(blob).then((b) => {
        if (cancelled) { b.close(); return; }
        created.push(b);
        setState((old) => new Map(old).set(it.id, { blob, bmp: b }));
      }).catch(() => undefined);
    }
    return () => { cancelled = true; created.forEach((b) => b.close()); setState(new Map()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const out = new Map<string, ImageBitmap>();
  for (const it of items) {
    const e = state.get(it.id);
    if (it.blob && e && e.blob === it.blob) out.set(it.id, e.bmp);
  }
  return out;
}
