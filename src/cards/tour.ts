import type { TourStep } from '../core/tourSteps';

export const CARDS_TOUR_STEPS: TourStep[] = [
  { target: 'card-orientation', title: 'Horizontal o vertical', text: 'Elige la forma de la tarjeta antes de escoger un diseño. Tamaño final: media hoja (A5).' },
  { target: 'card-presets', title: 'Diseños listos', text: 'Elige uno según la ocasión. Después cambias todos los textos como quieras.' },
  { target: 'card-saved', title: 'Mis tarjetas', text: 'Las tarjetas que guardes quedan en este dispositivo para usarlas otra vez.' },
  { target: 'card-name', title: 'Nombre de la tarjeta', text: 'Ponle un nombre para encontrarla después. Es obligatorio para guardarla.' },
  { target: 'card-save', title: 'Guardar', text: 'Guarda la tarjeta en tu navegador. Si no guardas, los cambios se pierden al cerrar.' },
  { target: 'undo-redo', title: 'Deshacer y rehacer', text: '¿Te equivocaste? Vuelve atrás con «Deshacer». También funciona Ctrl+Z (Cmd+Z en Mac).' },
  { target: 'card-close', title: 'Cerrar tarjeta', text: 'Vuelve al inicio para elegir otro diseño. Te preguntará si hay cambios sin guardar.' },
  { target: 'card-texts', title: 'Escribe tus textos', text: 'Cada casilla es una línea de la tarjeta. Cámbiala por tu mensaje, con la fecha, el lugar y los nombres.', side: 'right' },
  { target: 'card-add-text', title: 'Más textos', text: 'Agrega otra línea si necesitas más espacio. Con «Quitar» eliminas una línea que no uses.', side: 'right' },
  { target: 'add-decoration', title: 'Adornos', text: 'Pon dibujitos, formas de color o tu propia imagen para decorar la tarjeta.', side: 'bottom' },
  { target: 'add-signature', title: 'Firma', text: 'Agrega una línea de firma con un texto debajo, por ejemplo el nombre de quien invita.', side: 'bottom' },
  { target: 'canvas', title: 'Tu tarjeta', text: 'Haz clic en cualquier elemento para editarlo, arrástralo para moverlo y usa los puntos para cambiar su tamaño.', side: 'right' },
  { target: 'properties', title: 'Panel de opciones', text: 'Muestra las opciones del elemento elegido: letra, color, posición y más. Sin nada elegido, cambia el fondo y el marco.', side: 'left' },
  { target: 'export', title: 'Descargar', text: 'Descarga un PDF listo para imprimir (media hoja A5 con la forma de tu tarjeta) o la imagen para enviarla por mensaje.', side: 'top' },
];
