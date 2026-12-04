import { baseTemplate, createDecoration, createField } from '../diplomas/defaults';
import type { Template } from '../diplomas/types';

export type Orientation = 'landscape' | 'portrait';

/** Tarjeta A5 a 300 dpi. */
export const CARD_SIZE: Record<Orientation, { width: number; height: number }> = {
  landscape: { width: 2480, height: 1748 },
  portrait: { width: 1748, height: 2480 },
};

interface Line {
  text: string;
  y: number;
  h: number;
  font: string;
  /** Tamaño de letra como fracción del alto de la tarjeta. */
  size: number;
  color: string;
  bold?: boolean;
}

export interface CardPreset {
  id: string;
  name: string;
  description: string;
  background: string;
  frame: string;
  /** Dibujitos de las esquinas superiores. */
  corners: [string, string];
  /** Dibujito centrado abajo (opcional). */
  bottom?: string;
  lines: Line[];
}

export const CARD_PRESETS: CardPreset[] = [
  {
    id: 'cumple', name: 'Cumpleaños', description: 'Invitación a una fiesta.', background: '#fff8e8', frame: '#ef8d7d', corners: ['🎈', '🎂'], bottom: '🎉',
    lines: [
      { text: '¡Estás invitado!', y: 0.1, h: 0.14, font: 'Pacifico', size: 0.09, color: '#e0674f' },
      { text: 'al cumpleaños de', y: 0.27, h: 0.07, font: 'Quicksand', size: 0.05, color: '#2b3a4a' },
      { text: 'Nombre del niño o niña', y: 0.36, h: 0.15, font: 'Pacifico', size: 0.09, color: '#3b8ea5' },
      { text: 'Sábado 12 de abril, 16:00 hrs.', y: 0.54, h: 0.08, font: 'Nunito', size: 0.05, color: '#2b3a4a', bold: true },
      { text: 'Lugar: escribe la dirección', y: 0.64, h: 0.07, font: 'Nunito', size: 0.045, color: '#2b3a4a' },
    ],
  },
  {
    id: 'acto', name: 'Acto o ceremonia', description: 'Fin de año, graduación, aniversario.', background: '#f7fbff', frame: '#3b8ea5', corners: ['🎓', '⭐'],
    lines: [
      { text: 'Te invitamos', y: 0.1, h: 0.12, font: 'Great Vibes', size: 0.09, color: '#1f5f75' },
      { text: 'a nuestro acto de fin de año', y: 0.26, h: 0.08, font: 'Quicksand', size: 0.05, color: '#2b3a4a' },
      { text: 'Nombre del jardín o escuela', y: 0.38, h: 0.12, font: 'Playfair Display', size: 0.075, color: '#2c6f82', bold: true },
      { text: 'Viernes 20 de diciembre, 10:00 hrs.', y: 0.55, h: 0.08, font: 'Nunito', size: 0.05, color: '#2b3a4a', bold: true },
      { text: '¡Los esperamos!', y: 0.7, h: 0.09, font: 'Dancing Script', size: 0.065, color: '#1f5f75' },
    ],
  },
  {
    id: 'reunion', name: 'Reunión de apoderados', description: 'Aviso claro y amable.', background: '#f5faf0', frame: '#5b9a5b', corners: ['📚', '✏️'],
    lines: [
      { text: 'Reunión de apoderados', y: 0.1, h: 0.13, font: 'Lora', size: 0.08, color: '#2f5d3a', bold: true },
      { text: 'Te esperamos el', y: 0.28, h: 0.07, font: 'Quicksand', size: 0.05, color: '#34503c' },
      { text: 'Miércoles 5 de marzo, 18:30 hrs.', y: 0.38, h: 0.1, font: 'Nunito', size: 0.06, color: '#2f5d3a', bold: true },
      { text: 'Sala de clases del curso', y: 0.52, h: 0.08, font: 'Nunito', size: 0.05, color: '#34503c' },
      { text: 'Tu presencia es muy importante', y: 0.7, h: 0.08, font: 'Dancing Script', size: 0.06, color: '#3f7a4a' },
    ],
  },
  {
    id: 'gracias', name: 'Gracias', description: 'Tarjeta de agradecimiento.', background: '#fff1f4', frame: '#e86f9c', corners: ['🌸', '💖'], bottom: '🌻',
    lines: [
      { text: '¡Gracias!', y: 0.16, h: 0.2, font: 'Great Vibes', size: 0.16, color: '#b4416d' },
      { text: 'Por ser parte de nuestro curso este año', y: 0.42, h: 0.08, font: 'Quicksand', size: 0.05, color: '#5a3a46' },
      { text: 'Con cariño,', y: 0.58, h: 0.07, font: 'Dancing Script', size: 0.06, color: '#c4467a' },
      { text: 'Tu nombre', y: 0.67, h: 0.09, font: 'Dancing Script', size: 0.07, color: '#b4416d', bold: true },
    ],
  },
  {
    id: 'blanco', name: 'En blanco', description: 'Escribe tus propios textos.', background: '#fffdf7', frame: '#f4b942', corners: ['', ''],
    lines: [
      { text: 'Título', y: 0.25, h: 0.14, font: 'Playfair Display', size: 0.09, color: '#2b3a4a', bold: true },
      { text: 'Escribe aquí tu mensaje', y: 0.48, h: 0.1, font: 'Nunito', size: 0.055, color: '#2b3a4a' },
    ],
  },
];

export function buildCard(p: CardPreset, orientation: Orientation): Template {
  const { width, height } = CARD_SIZE[orientation];
  const t = baseTemplate('scratch', width, height, p.name === 'En blanco' ? 'Tarjeta nueva' : p.name);
  t.purpose = 'card';
  t.backgroundColor = p.background;
  t.frame = { enabled: true, color: p.frame };
  t.fields = p.lines.map((l) => {
    const size = Math.round(height * l.size);
    return createField('custom', height, {
      text: l.text, x: 0.1, y: l.y, width: 0.8, height: l.h, fontFamily: l.font, fontSize: size, maxFontSize: size,
      minFontSize: Math.round(size * 0.4), color: l.color, bold: !!l.bold,
    });
  });
  const spot = (emoji: string, x: number, y: number, w: number) =>
    createDecoration(width, height, { kind: 'emoji', emoji }, { x, y, width: w, height: (w * width) / height });
  const w = orientation === 'landscape' ? 0.08 : 0.12;
  t.decorations = [];
  if (p.corners[0]) t.decorations.push(spot(p.corners[0], 0.06, 0.06, w));
  if (p.corners[1]) t.decorations.push(spot(p.corners[1], 0.94 - w, 0.06, w));
  if (p.bottom) t.decorations.push(spot(p.bottom, 0.5 - w / 2, 0.97 - (w * width) / height, w));
  return t;
}
