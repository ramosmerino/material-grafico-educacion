import type { ShapeKind } from './render/shapes';

export type FieldKind = 'educator' | 'technician' | 'student' | 'year' | 'custom';
export type Align = 'left' | 'center' | 'right';

/** Coordenadas relativas (0–1) al tamaño original del diploma. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Field extends Box {
  id: string;
  kind: FieldKind;
  enabled: boolean;
  /** Solo para campos 'custom' (texto fijo). */
  text: string;
  fontFamily: string;
  /** Tamaños en píxeles de la imagen original. */
  fontSize: number;
  minFontSize: number;
  maxFontSize: number;
  color: string;
  align: Align;
  bold: boolean;
  italic: boolean;
  autoFit: boolean;
}

/** Firma: imagen opcional, línea y texto debajo (por ejemplo «Directora»). */
export interface Signature extends Box {
  id: string;
  label: string;
  image: Blob | null;
  showLine: boolean;
  color: string;
  fontFamily: string;
  fontSize: number;
}

export type DecorationKind = 'emoji' | 'shape' | 'image';

/** Adorno: dibujito (emoji), forma de color o imagen propia. */
export interface Decoration extends Box {
  id: string;
  kind: DecorationKind;
  emoji: string;
  shape: ShapeKind;
  color: string;
  image: Blob | null;
}

export type NameCase = 'proper' | 'upper' | 'lower';

export interface GenerationConfig {
  educator: string;
  technician: string;
  year: number;
  /** Formato de los nombres de personas. Plantillas antiguas sin valor usan 'proper'. */
  nameCase?: NameCase;
}

export interface Template {
  id: string;
  name: string;
  /** scratch: diseño desde cero · image: PNG como fondo */
  mode: 'scratch' | 'image';
  /** Dimensiones originales en píxeles (resolución de exportación). */
  width: number;
  height: number;
  backgroundColor: string;
  frame: { enabled: boolean; color: string };
  background: Blob | null;
  logo: Blob | null;
  logoBox: Box;
  fields: Field[];
  /** Para qué herramienta es. Las plantillas antiguas son de diplomas. */
  purpose?: 'diploma' | 'card';
  /** Plantillas antiguas no lo traen. */
  signatures?: Signature[];
  /** Adornos, de atrás hacia adelante. Plantillas antiguas no lo traen. */
  decorations?: Decoration[];
  generation: GenerationConfig;
  createdAt: number;
  updatedAt: number;
}

export interface RenderValues {
  educator: string;
  technician: string;
  student: string;
  year: string;
}

export interface GeneratedDiploma {
  id: string;
  student: string;
  filename: string;
  blob: Blob;
  thumbUrl: string;
  overflow: boolean;
  /** Tamaño de letra del nombre respecto al diseño (1 = sin cambios). */
  scale?: number;
}
