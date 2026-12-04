import type { TourStep } from '../core/tourSteps';

export const CALLIGRAPHY_TOUR_STEPS: TourStep[] = [
  { target: 'cal-words', title: 'Palabras', text: 'Escribe una palabra, un nombre o una frase corta por línea. Se hace una hoja por cada una.', side: 'right' },
  { target: 'cal-style', title: 'Cómo repasar', text: '«Punteadas» muestra la letra hecha de puntitos para unirlos con lápiz. «Grises» muestra la letra en gris claro para repasarla encima.', side: 'right' },
  { target: 'cal-font', title: 'Tipo de letra', text: 'Elige letra de imprenta o cursiva, según lo que estén aprendiendo.', side: 'right' },
  { target: 'cal-case', title: 'Mayúsculas y minúsculas', text: 'Puedes mostrar la palabra tal como la escribiste, toda en mayúsculas o toda en minúsculas.', side: 'right' },
  { target: 'cal-size', title: 'Tamaño de las letras', text: 'Más grande es mejor para empezar. Con letras más pequeñas caben más renglones en la hoja.', side: 'right' },
  { target: 'cal-options', title: 'Renglones y nombre', text: 'Los renglones guía ayudan a escribir derecho y del mismo tamaño. También puedes agregar una línea para que cada niño escriba su nombre.', side: 'right' },
  { target: 'preview', title: 'Vista previa', text: 'Así se verá la hoja. La primera línea es el modelo, las siguientes son para repasar y las últimas quedan vacías para escribir solos.', side: 'left' },
  { target: 'export', title: 'Descargar', text: 'Descarga un PDF listo para imprimir (A4) o las hojas como imágenes. Si hay varias palabras, usa «Anterior» y «Siguiente» para revisarlas.', side: 'top' },
];
