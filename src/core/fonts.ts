import '@fontsource/nunito/latin-400.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-400-italic.css';
import '@fontsource/nunito/latin-700-italic.css';
import '@fontsource/quicksand/latin-400.css';
import '@fontsource/quicksand/latin-700.css';
import '@fontsource/playfair-display/latin-400.css';
import '@fontsource/playfair-display/latin-700.css';
import '@fontsource/playfair-display/latin-400-italic.css';
import '@fontsource/playfair-display/latin-700-italic.css';
import '@fontsource/lora/latin-400.css';
import '@fontsource/lora/latin-700.css';
import '@fontsource/lora/latin-400-italic.css';
import '@fontsource/lora/latin-700-italic.css';
import '@fontsource/dancing-script/latin-400.css';
import '@fontsource/dancing-script/latin-700.css';
import '@fontsource/pacifico/latin-400.css';
import '@fontsource/great-vibes/latin-400.css';

export const FONT_OPTIONS = [
  'Nunito',
  'Quicksand',
  'Lora',
  'Playfair Display',
  'Dancing Script',
  'Great Vibes',
  'Pacifico',
];

/** Garantiza que las fuentes (locales) estén cargadas antes de dibujar en canvas. */
export async function ensureFonts(specs: { fontFamily: string; bold: boolean; italic: boolean }[]) {
  const keys = new Set(specs.map((s) => `${s.italic ? 'italic' : 'normal'} ${s.bold ? 700 : 400} 40px "${s.fontFamily}"`));
  await Promise.all([...keys].map((k) => document.fonts.load(k, 'AaÑñÁé')));
}
