import type { TourStep } from '../core/tourSteps';

export const PUZZLES_TOUR_STEPS: TourStep[] = [
  { target: 'puz-kind', title: '¿Qué quieres crear?', text: 'Elige entre una sopa de letras o un laberinto. Los pasos de abajo cambian según tu elección.' },
  // Sopa de letras
  { target: 'ws-title', title: 'Título', text: 'Escribe el título que saldrá arriba de la hoja, por ejemplo «Los animales».', side: 'right' },
  { target: 'ws-words', title: 'Palabras a buscar', text: 'Una palabra por línea. Las tildes se quitan solas en la cuadrícula. Si alguna no cabe, te avisaremos.', side: 'right' },
  { target: 'ws-size', title: 'Tamaño', text: 'Una cuadrícula pequeña es más fácil y rápida. Una grande sirve para más palabras.', side: 'right' },
  { target: 'ws-difficulty', title: 'Dificultad', text: '«Fácil»: las palabras van de izquierda a derecha o de arriba abajo. «Difícil»: también en diagonal y al revés.', side: 'right' },
  { target: 'ws-answers', title: 'Hoja de respuestas', text: 'Agrega una segunda hoja con las palabras marcadas, para que puedas corregir.', side: 'right' },
  { target: 'ws-shuffle', title: 'Mezclar de nuevo', text: 'Cambia de lugar las palabras y las letras de relleno sin tocar nada más.', side: 'right' },
  // Laberinto
  { target: 'maze-title', title: 'Título e instrucción', text: 'Escribe el título de la hoja. Abajo se agrega solo la frase que explica qué hacer.', side: 'right' },
  { target: 'maze-size', title: 'Tamaño', text: 'Fácil para los más pequeños y difícil para quienes ya tienen práctica.', side: 'right' },
  { target: 'maze-pair', title: 'Personaje y destino', text: 'Elige quién empieza el camino y a dónde quiere llegar.', side: 'right' },
  { target: 'maze-answers', title: 'Hoja de respuestas', text: 'Agrega una segunda hoja con el camino correcto marcado.', side: 'right' },
  { target: 'maze-new', title: 'Otro laberinto', text: 'Crea un laberinto distinto con las mismas opciones. Cada uno es único.', side: 'right' },
  { target: 'preview', title: 'Vista previa', text: 'Así se verá la hoja. Si hiciste hoja de respuestas, cámbiala con «Siguiente».', side: 'left' },
  { target: 'export', title: 'Descargar', text: 'Descarga el PDF listo para imprimir o las hojas como imágenes.', side: 'top' },
];
