import type { FontSpec } from '../diplomas/render/fontSpecs';

/** Un conjunto de páginas imprimibles que una herramienta sabe dibujar. */
export interface Sheet {
  /** Cantidad de páginas. */
  count: number;
  /** Tamaño de exportación de cada página, en píxeles. */
  width: number;
  height: number;
  /** Tipografías que deben estar cargadas antes de dibujar. */
  fonts?: FontSpec[];
  /**
   * Dibuja la página `index` en el canvas. Debe escalar todo según canvas.width / width,
   * para que la vista previa y la exportación se vean igual.
   */
  render: (canvas: HTMLCanvasElement, index: number) => void | Promise<void>;
}

/** Nombres de archivo de página: ficha-1.png, ficha-2.png… (con ceros si hay muchas). */
export function pageFilenames(base: string, count: number, ext = 'png'): string[] {
  const digits = String(count).length;
  return Array.from({ length: count }, (_, i) => `${base}-${String(i + 1).padStart(digits, '0')}.${ext}`);
}
