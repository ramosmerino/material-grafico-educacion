import type { RenderAssets } from '../render/renderDiploma';
import type { Template } from '../types';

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

export function closeAssets(assets: RenderAssets) {
  (assets.background as ImageBitmap | null)?.close();
  (assets.logo as ImageBitmap | null)?.close();
  assets.signatures?.forEach((b) => (b as ImageBitmap).close());
  assets.images?.forEach((b) => (b as ImageBitmap).close());
}

