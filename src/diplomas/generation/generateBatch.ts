import { ensureFonts } from '../../core/fonts';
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

export async function generateBatch(
  t: Template,
  students: string[],
  common: Omit<RenderValues, 'student'>,
  onProgress: (done: number, total: number) => void,
  signal: AbortSignal,
): Promise<GeneratedDiploma[]> {
  await ensureFonts(t.fields);
  const assets = await loadAssets(t);
  const filenames = uniqueFilenames(students);
  // Resolución original de la plantilla: nunca la de la vista previa.
  const canvas = document.createElement('canvas');
  canvas.width = t.width;
  canvas.height = t.height;
  const thumb = document.createElement('canvas');
  thumb.width = 480;
  thumb.height = Math.round((480 * t.height) / t.width);
  const out: GeneratedDiploma[] = [];
  try {
    for (let i = 0; i < students.length; i++) {
      if (signal.aborted) break;
      const { overflow } = renderDiploma(canvas, t, assets, { ...common, student: students[i] });
      const blob = await toBlob(canvas);
      const tctx = thumb.getContext('2d')!;
      tctx.drawImage(canvas, 0, 0, thumb.width, thumb.height);
      const thumbBlob = await toBlob(thumb, 'image/jpeg', 0.85);
      out.push({ id: `${i}-${filenames[i]}`, student: students[i], filename: filenames[i], blob, thumbUrl: URL.createObjectURL(thumbBlob), overflow });
      onProgress(i + 1, students.length);
      await nextTick(); // cede el hilo para que la interfaz siga respondiendo
    }
  } finally {
    (assets.background as ImageBitmap | null)?.close();
    (assets.logo as ImageBitmap | null)?.close();
    assets.signatures?.forEach((b) => (b as ImageBitmap).close());
    assets.images?.forEach((b) => (b as ImageBitmap).close());
  }
  return out;
}
