import { ensureFonts } from '../../core/fonts';
import { templateFontSpecs } from '../render/fontSpecs';
import { uniqueFilenames } from '../export/filenames';
import { renderDiploma, type RenderAssets } from '../render/renderDiploma';
import type { GeneratedDiploma, RenderValues, Template } from '../types';

const nextTick = () => new Promise<void>((r) => setTimeout(r, 0));
const toBlob = (c: HTMLCanvasElement, type = 'image/png', q?: number) =>
  new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('No se pudo exportar la imagen'))), type, q));

export async function loadAssets(t: Template): Promise<RenderAssets> {
  return {
    background: t.background ? await createImageBitmap(t.background) : null,
    logo: t.logo ? await createImageBitmap(t.logo) : null,
    images: new Map(
      await Promise.all((t.decorations ?? []).filter((x) => x.image).map(async (x) => [x.id, await createImageBitmap(x.image!)] as const)),
    ),
    signatures: new Map(
      await Promise.all((t.signatures ?? []).filter((x) => x.image).map(async (x) => [x.id, await createImageBitmap(x.image!)] as const)),
    ),
  };
}

export interface RenderedDiploma {
  blob: Blob;
  thumbBlob: Blob;
  overflow: boolean;
}

/** Dibuja un diploma en resolución completa y su miniatura. */
export async function renderOne(
  canvas: HTMLCanvasElement,
  thumb: HTMLCanvasElement,
  t: Template,
  assets: RenderAssets,
  values: RenderValues,
  studentScale = 1,
): Promise<RenderedDiploma> {
  const { overflow } = renderDiploma(canvas, t, assets, values, { studentScale });
  const blob = await toBlob(canvas);
  thumb.getContext('2d')!.drawImage(canvas, 0, 0, thumb.width, thumb.height);
  const thumbBlob = await toBlob(thumb, 'image/jpeg', 0.85);
  return { blob, thumbBlob, overflow };
}

export function makeCanvases(t: Template) {
  const canvas = document.createElement('canvas');
  canvas.width = t.width;
  canvas.height = t.height;
  const thumb = document.createElement('canvas');
  thumb.width = 480;
  thumb.height = Math.round((480 * t.height) / t.width);
  return { canvas, thumb };
}

export function closeAssets(assets: RenderAssets) {
  (assets.background as ImageBitmap | null)?.close();
  (assets.logo as ImageBitmap | null)?.close();
  assets.signatures?.forEach((b) => (b as ImageBitmap).close());
  assets.images?.forEach((b) => (b as ImageBitmap).close());
}

export async function generateBatch(
  t: Template,
  students: string[],
  common: Omit<RenderValues, 'student'>,
  onProgress: (done: number, total: number) => void,
  signal: AbortSignal,
): Promise<GeneratedDiploma[]> {
  await ensureFonts(templateFontSpecs(t));
  const assets = await loadAssets(t);
  const filenames = uniqueFilenames(students);
  // Resolución original de la plantilla: nunca la de la vista previa.
  const { canvas, thumb } = makeCanvases(t);
  const out: GeneratedDiploma[] = [];
  try {
    for (let i = 0; i < students.length; i++) {
      if (signal.aborted) break;
      const { blob, thumbBlob, overflow } = await renderOne(canvas, thumb, t, assets, { ...common, student: students[i] });
      out.push({ id: `${i}-${filenames[i]}`, student: students[i], filename: filenames[i], blob, thumbUrl: URL.createObjectURL(thumbBlob), overflow, scale: 1 });
      onProgress(i + 1, students.length);
      await nextTick(); // cede el hilo para que la interfaz siga respondiendo
    }
  } finally {
    closeAssets(assets);
  }
  return out;
}
