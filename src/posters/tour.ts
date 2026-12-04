import type { TourStep } from '../core/tourSteps';

export const POSTERS_TOUR_STEPS: TourStep[] = [
  { target: 'post-kind', title: '¿Qué quieres hacer?', text: '«Letras grandes» imprime una letra por hoja, ideal para carteles de bienvenida. «Cartel grande» reparte un solo dibujo o texto en varias hojas que luego se pegan.' },
  // Letras
  { target: 'let-text', title: 'Palabra o frase', text: 'Escribe lo que dirá el cartel, por ejemplo «BIENVENIDOS». Se imprime una hoja por cada letra; los espacios no cuentan.', side: 'right' },
  { target: 'let-style', title: 'Relleno o contorno', text: '«Relleno» imprime la letra de color. «Contorno» imprime solo el borde para que los niños la pinten.', side: 'right' },
  { target: 'let-font', title: 'Tipo de letra', text: 'Elige el estilo de las letras del cartel.', side: 'right' },
  { target: 'let-color', title: 'Color', text: 'Elige el color de las letras.', side: 'right' },
  { target: 'let-orient', title: 'Hoja vertical u horizontal', text: 'Vertical sirve para letras altas y angostas; horizontal para letras anchas. Pruébalas y mira la vista previa.', side: 'right' },
  { target: 'let-case', title: 'Mayúsculas', text: 'Activa «todo en mayúsculas» para que todas las letras tengan el mismo alto.', side: 'right' },
  // Cartel
  { target: 'til-content', title: 'Contenido del cartel', text: 'Elige si el cartel será un texto o una imagen que tú subes (un dibujo, una foto o un mapa).', side: 'right' },
  { target: 'til-text', title: 'Texto', text: 'Escribe las líneas del cartel. El texto se agranda solo para llenar todo el espacio.', side: 'right' },
  { target: 'til-image', title: 'Imagen', text: 'Sube la imagen que quieres agrandar. Mientras más grande sea el archivo, mejor se verá impresa.', side: 'right' },
  { target: 'til-grid', title: 'Cantidad de hojas', text: 'Elige cuántas hojas A4 usarás. Más hojas, cartel más grande. El dibujito de abajo muestra cómo se arma.', side: 'right' },
  { target: 'til-orient', title: 'Hojas verticales u horizontales', text: 'Elige cómo se pondrá cada hoja al imprimir. Cambia la forma final del cartel.', side: 'right' },
  { target: 'til-colors', title: 'Colores y letra', text: 'Cambia el color de fondo, el del texto y el tipo de letra.', side: 'right' },
  { target: 'til-map', title: 'Así queda armado', text: 'Este dibujo muestra el cartel completo con las líneas donde se unen las hojas.', side: 'right' },
  { target: 'preview', title: 'Vista previa', text: 'Así se verá cada hoja. Usa «Anterior» y «Siguiente» para revisarlas. Cada hoja tiene su número y marcas de corte.', side: 'left' },
  { target: 'export', title: 'Descargar', text: 'Descarga el PDF y imprímelo. Recorta el borde blanco de cada hoja y pégalas siguiendo la numeración (fila y columna).', side: 'top' },
];
