import { createScratchTemplate } from './defaults';
import type { Template } from './types';

export interface Preset {
  id: string;
  name: string;
  description: string;
  build: () => Template;
}

interface Style {
  background: string;
  frame: string;
  titleFont: string;
  bodyFont: string;
  studentFont: string;
  titleColor: string;
  studentColor: string;
  textColor: string;
}

/** Parte del diseño base y solo cambia colores y tipografías. */
function styled(name: string, st: Style): Template {
  const t = createScratchTemplate();
  t.name = name;
  t.backgroundColor = st.background;
  t.frame = { enabled: true, color: st.frame };
  t.fields = t.fields.map((f, i) => {
    if (f.kind === 'student') return { ...f, fontFamily: st.studentFont, color: st.studentColor };
    if (f.kind === 'custom' && i === 0) return { ...f, fontFamily: st.titleFont, color: st.titleColor };
    return { ...f, fontFamily: st.bodyFont, color: st.textColor };
  });
  return t;
}

export const PRESETS: Preset[] = [
  {
    id: 'clasico',
    name: 'Clásico dorado',
    description: 'Elegante, con marco dorado.',
    build: () => styled('Diploma clásico', { background: '#fffdf7', frame: '#f4b942', titleFont: 'Playfair Display', bodyFont: 'Nunito', studentFont: 'Dancing Script', titleColor: '#2b3a4a', studentColor: '#2b3a4a', textColor: '#2b3a4a' }),
  },
  {
    id: 'arcoiris',
    name: 'Alegre y colorido',
    description: 'Letras divertidas y marco coral.',
    build: () => styled('Diploma alegre', { background: '#fff9f0', frame: '#ef8d7d', titleFont: 'Pacifico', bodyFont: 'Quicksand', studentFont: 'Pacifico', titleColor: '#3b8ea5', studentColor: '#e0674f', textColor: '#2b3a4a' }),
  },
  {
    id: 'bosque',
    name: 'Bosque',
    description: 'Tonos verdes y letra suave.',
    build: () => styled('Diploma bosque', { background: '#f2f8ec', frame: '#5b9a5b', titleFont: 'Lora', bodyFont: 'Quicksand', studentFont: 'Dancing Script', titleColor: '#2f5d3a', studentColor: '#3f7a4a', textColor: '#34503c' }),
  },
  {
    id: 'mar',
    name: 'Mar',
    description: 'Azules tranquilos.',
    build: () => styled('Diploma mar', { background: '#eef7fb', frame: '#3b8ea5', titleFont: 'Playfair Display', bodyFont: 'Nunito', studentFont: 'Great Vibes', titleColor: '#1f5f75', studentColor: '#2c6f82', textColor: '#2b3a4a' }),
  },
  {
    id: 'rosa',
    name: 'Rosa dulce',
    description: 'Suave y cariñoso.',
    build: () => styled('Diploma rosa', { background: '#fff1f4', frame: '#e86f9c', titleFont: 'Dancing Script', bodyFont: 'Quicksand', studentFont: 'Great Vibes', titleColor: '#b4416d', studentColor: '#c4467a', textColor: '#5a3a46' }),
  },
  {
    id: 'sol',
    name: 'Sol y arena',
    description: 'Cálido, en amarillos y naranjos.',
    build: () => styled('Diploma sol', { background: '#fffaeb', frame: '#e8963a', titleFont: 'Lora', bodyFont: 'Nunito', studentFont: 'Pacifico', titleColor: '#a8561a', studentColor: '#c8691f', textColor: '#4d3a2a' }),
  },
];
