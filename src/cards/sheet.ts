import type { Sheet } from '../core/sheet';
import { closeAssets, loadAssets } from '../diplomas/generation/assets';
import { templateFontSpecs } from '../diplomas/render/fontSpecs';
import { renderDiploma } from '../diplomas/render/renderDiploma';
import type { Template } from '../diplomas/types';

const NO_VALUES = { educator: '', technician: '', student: '', year: '' };

/** Una tarjeta = una hoja, con el mismo motor de dibujo que los diplomas. */
export function buildCardSheet(t: Template): Sheet {
  return {
    count: 1,
    width: t.width,
    height: t.height,
    fonts: templateFontSpecs(t),
    render: async (canvas) => {
      const assets = await loadAssets(t);
      try {
        renderDiploma(canvas, t, assets, NO_VALUES);
      } finally {
        closeAssets(assets);
      }
    },
  };
}
