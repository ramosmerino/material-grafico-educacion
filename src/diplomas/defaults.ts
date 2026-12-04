import type { ShapeKind } from './render/shapes';
import type { Box, Decoration, Field, FieldKind, Signature, Template } from './types';

export const A4_LANDSCAPE = { width: 3508, height: 2480 }; // A4 a 300 dpi

export const KIND_LABELS: Record<FieldKind, string> = {
  educator: 'Educadora de párvulos',
  technician: 'Técnico de párvulos',
  student: 'Nombre del alumno',
  year: 'Año de graduación',
  custom: 'Texto fijo',
};

export const newId = () => crypto.randomUUID();

const BOXES: Record<FieldKind, Box> = {
  student: { x: 0.12, y: 0.44, width: 0.76, height: 0.12 },
  educator: { x: 0.08, y: 0.78, width: 0.34, height: 0.06 },
  technician: { x: 0.58, y: 0.78, width: 0.34, height: 0.06 },
  year: { x: 0.4, y: 0.9, width: 0.2, height: 0.06 },
  custom: { x: 0.15, y: 0.14, width: 0.7, height: 0.12 },
};

const SIZE_FACTOR: Record<FieldKind, number> = { student: 0.075, educator: 0.035, technician: 0.035, year: 0.04, custom: 0.07 };

export function createField(kind: FieldKind, templateHeight: number, overrides: Partial<Field> = {}): Field {
  const size = Math.round(templateHeight * SIZE_FACTOR[kind]);
  return {
    id: newId(),
    kind,
    enabled: true,
    text: kind === 'custom' ? 'Texto' : '',
    ...BOXES[kind],
    fontFamily: kind === 'student' ? 'Dancing Script' : 'Nunito',
    fontSize: size,
    minFontSize: Math.round(size * 0.4),
    maxFontSize: size,
    color: '#2b3a4a',
    align: 'center',
    bold: kind === 'student',
    italic: false,
    autoFit: true,
    ...overrides,
  };
}

export function baseTemplate(mode: Template['mode'], width: number, height: number, name: string): Template {
  const now = Date.now();
  return {
    id: newId(),
    name,
    mode,
    width,
    height,
    backgroundColor: '#fffdf7',
    frame: { enabled: mode === 'scratch', color: '#f4b942' },
    background: null,
    logo: null,
    logoBox: { x: 0.43, y: 0.04, width: 0.14, height: 0.2 },
    fields: [],
    // El año sugerido es el actual SOLO al crear; luego se conserva el guardado.
    generation: { educator: '', technician: '', year: new Date().getFullYear(), nameCase: 'proper' },
    createdAt: now,
    updatedAt: now,
  };
}

export function createScratchTemplate(): Template {
  const { width, height } = A4_LANDSCAPE;
  const t = baseTemplate('scratch', width, height, 'Diploma nuevo');
  t.fields = [
    createField('custom', height, { text: 'Diploma de graduación', y: 0.26, height: 0.1, fontFamily: 'Playfair Display', bold: true, fontSize: 190, maxFontSize: 190, minFontSize: 80 }),
    createField('custom', height, { text: 'Se otorga a', y: 0.38, height: 0.06, fontSize: 90, maxFontSize: 90, minFontSize: 40 }),
    createField('student', height, { y: 0.46 }),
    createField('educator', height),
    createField('technician', height),
    createField('year', height),
  ];
  return t;
}

export function createImageTemplate(width: number, height: number, background: Blob, name: string): Template {
  const t = baseTemplate('image', width, height, name || 'Plantilla nueva');
  t.background = background;
  t.fields = [createField('student', height)];
  return t;
}

export function createSignature(templateHeight: number, overrides: Partial<Signature> = {}): Signature {
  return {
    id: newId(),
    x: 0.35,
    y: 0.68,
    width: 0.3,
    height: 0.16,
    label: 'Directora',
    image: null,
    showLine: true,
    color: '#2b3a4a',
    fontFamily: 'Nunito',
    fontSize: Math.round(templateHeight * 0.03),
    ...overrides,
  };
}

/** Dibujitos disponibles para adornar. */
export const STICKERS = ['⭐', '🌟', '❤️', '🌈', '🎈', '🎓', '📚', '✏️', '🦋', '🌻', '🌳', '🐞', '☀️', '🎨', '🏆', '🎉', '🐳', '🌸', '🍎', '🚀'];

/** Crea un adorno cuadrado (en píxeles) de ~10 % del ancho, centrado en el diploma. */
export function createDecoration(
  templateWidth: number,
  templateHeight: number,
  init: { kind: 'emoji'; emoji: string } | { kind: 'shape'; shape: ShapeKind } | { kind: 'image'; image: Blob },
  overrides: Partial<Decoration> = {},
): Decoration {
  const w = 0.1;
  const h = (w * templateWidth) / templateHeight;
  const isLine = init.kind === 'shape' && init.shape === 'line';
  return {
    id: newId(),
    kind: init.kind,
    emoji: init.kind === 'emoji' ? init.emoji : '⭐',
    shape: init.kind === 'shape' ? init.shape : 'star',
    color: '#f4b942',
    image: init.kind === 'image' ? init.image : null,
    x: isLine ? 0.3 : 0.45,
    y: isLine ? 0.5 : Math.max(0, 0.5 - h / 2),
    width: isLine ? 0.4 : w,
    height: isLine ? h / 2 : h,
    ...overrides,
  };
}

/** Mueve un adorno al frente (último) o al fondo (primero). */
export function reorderDecoration(list: Decoration[], id: string, to: 'front' | 'back'): Decoration[] {
  const d = list.find((x) => x.id === id);
  if (!d) return list;
  const rest = list.filter((x) => x.id !== id);
  return to === 'front' ? [...rest, d] : [d, ...rest];
}

/** Copia un adorno, desplazado un poco para que se note. */
export function duplicateDecoration(d: Decoration): Decoration {
  return { ...d, id: newId(), x: Math.min(1 - d.width, d.x + 0.03), y: Math.min(1 - d.height, d.y + 0.03) };
}

export const templatePurpose = (t: Template): 'diploma' | 'card' => t.purpose ?? 'diploma';

/** Deja solo las plantillas de una herramienta (diplomas y tarjetas comparten el almacenamiento). */
export const filterByPurpose = (list: Template[], purpose: 'diploma' | 'card'): Template[] =>
  list.filter((t) => templatePurpose(t) === purpose);
