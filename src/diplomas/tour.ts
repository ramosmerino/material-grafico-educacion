import { driver, type DriveStep } from 'driver.js';
import 'driver.js/dist/driver.css';

interface TourStep {
  /** Valor del atributo data-tour del elemento a destacar. */
  target: string;
  title: string;
  text: string;
  side?: 'top' | 'bottom' | 'left' | 'right';
}

const STEPS: TourStep[] = [
  // Paso 1: elegir punto de partida
  { target: 'start-cards', title: 'Elige cómo empezar', text: '«Crear diploma desde cero» te da un diseño editable con fondo, marco, insignia y textos. «Usar una imagen PNG» sirve si ya tienes el diploma diseñado: solo marcas dónde van los datos.' },
  { target: 'saved-templates', title: 'Plantillas guardadas', text: 'Aquí quedan tus plantillas en este dispositivo. Con «Abrir» continúas editando, «Duplicar» crea una copia y «Eliminar» la borra para siempre.' },

  // Paso 1: editor
  { target: 'template-name', title: 'Nombre de la plantilla', text: 'Ponle un nombre para reconocerla después. Es obligatorio para poder guardarla.' },
  { target: 'save', title: 'Guardar', text: 'Guarda la plantilla en tu navegador, incluido el año. Los cambios no se conservan hasta que pulses este botón.' },
  { target: 'save-copy', title: 'Guardar como copia', text: 'Crea otra plantilla a partir de esta. Útil para preparar el diploma del próximo año sin perder el anterior.' },
  { target: 'close-template', title: 'Cerrar plantilla', text: 'Vuelve a la pantalla de inicio. Si hay cambios sin guardar, te preguntará antes.' },
  { target: 'add-field', title: 'Agregar campos', text: 'Suma los datos variables del diploma: alumno, educadora, técnico, año o un texto fijo. Cada campo (salvo el texto fijo) se puede agregar una sola vez.', side: 'bottom' },
  { target: 'canvas', title: 'Lienzo del diploma', text: 'Es una vista previa con datos de ejemplo. Haz clic en un campo para editarlo, arrástralo para moverlo y usa los puntos de las esquinas para cambiar su tamaño.', side: 'right' },
  { target: 'properties', title: 'Panel de propiedades', text: 'Cambia según lo que selecciones. Sin selección muestra el diseño general: color y imagen de fondo, marco e insignia. Con un campo seleccionado muestra sus opciones.', side: 'left' },
  { target: 'field-enabled', title: 'Mostrar en el diploma', text: 'Oculta el campo sin eliminarlo. Así puedes quitar el técnico o el año cuando no corresponden.', side: 'left' },
  { target: 'field-box', title: 'Posición y tamaño', text: 'Ajusta con precisión dónde va el campo y cuánto espacio ocupa, en porcentaje del diploma.', side: 'left' },
  { target: 'field-font', title: 'Tipografía', text: 'Elige el estilo de letra. Todas están incluidas y funcionan sin conexión.', side: 'left' },
  { target: 'field-style', title: 'Alineación y estilo', text: 'Alinea el texto a la izquierda, al centro o a la derecha, y aplica negrita (N) o cursiva (K).', side: 'left' },
  { target: 'field-autofit', title: 'Ajustar texto automáticamente', text: 'Reduce la letra cuando un nombre es largo para que quepa en el recuadro, entre el tamaño mínimo y el máximo que definas.', side: 'left' },

  // Paso 2
  { target: 'educator', title: 'Educadora y técnico', text: 'Escribe los nombres que irán en todos los diplomas. Puedes dejarlos vacíos si no corresponden.', side: 'right' },
  { target: 'year', title: 'Año de graduación', text: 'Se imprime en el diploma si el campo «Año» está activo. En plantillas nuevas se sugiere el año actual.', side: 'right' },
  { target: 'name-case', title: 'Formato de los nombres', text: 'Elige entre Proper Case, MAYÚSCULAS o minúsculas. Se aplica a alumnos, educadora y técnico.', side: 'right' },
  { target: 'students', title: 'Lista de alumnos', text: 'Escribe o pega un nombre por línea (por ejemplo, desde una planilla). Se generará un diploma por cada uno y avisaremos si hay repetidos.', side: 'left' },

  // Paso 3 y 4
  { target: 'summary', title: 'Resumen', text: 'Revisa que la plantilla, los datos y la cantidad de diplomas sean correctos antes de generar.' },
  { target: 'generate-btn', title: 'Generar diplomas', text: 'Crea todos los diplomas en tu dispositivo y muestra el avance. Si el botón está desactivado, revisa los avisos amarillos: indican qué falta.' },
  { target: 'downloads', title: 'Descargar', text: 'Baja todos los diplomas en un ZIP de imágenes PNG o en un PDF con una página A4 por diploma.' },
  { target: 'gallery', title: 'Galería', text: 'Cada diploma se puede descargar por separado en PNG o PDF. Si aparece ⚠️, el nombre no cupo: amplía el campo o baja el tamaño mínimo y vuelve a generar.' },
];

const isVisible = (el: Element) => el.getClientRects().length > 0;

/** Inicia la guía con los pasos cuyo elemento está visible en la pantalla actual. */
export function startTour() {
  const steps: DriveStep[] = [];
  for (const st of STEPS) {
    const el = document.querySelector(`[data-tour="${st.target}"]`);
    if (!el || !isVisible(el)) continue;
    steps.push({ element: el, popover: { title: st.title, description: st.text, side: st.side } });
  }
  if (steps.length === 0) return;

  const hasEditor = !!document.querySelector('[data-tour="canvas"]');
  steps.push({
    popover: {
      title: hasEditor ? '¡Listo!' : 'Empieza aquí',
      description: hasEditor
        ? 'Puedes repetir esta guía cuando quieras con «Ver guía paso a paso». Algunos pasos aparecen solo si tienes un campo seleccionado o ya generaste diplomas.'
        : 'Elige una opción para comenzar. Cuando abras o crees una plantilla, vuelve a pulsar «Ver guía paso a paso» para conocer el editor.',
    },
  });

  driver({
    showProgress: true,
    allowClose: true,
    nextBtnText: 'Siguiente',
    prevBtnText: 'Anterior',
    doneBtnText: 'Terminar',
    progressText: '{{current}} de {{total}}',
    steps,
  }).drive();
}
