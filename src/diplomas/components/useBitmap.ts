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
