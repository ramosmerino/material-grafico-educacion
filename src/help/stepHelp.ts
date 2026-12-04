import { getTopic, GENERAL_ASK } from './topics';
import { helpHref } from './route';

/** Qué tema de ayuda acompaña a cada paso de las guías (se busca por el nombre del elemento). */
export const STEP_HELP: Record<string, string> = {
  // Diplomas
  'start-cards': 'plantilla', presets: 'plantilla', 'saved-templates': 'guardar', 'template-name': 'plantilla',
  save: 'guardar', 'save-copy': 'plantilla', 'close-template': 'guardar', 'undo-redo': 'deshacer',
  'add-field': 'campo', 'add-signature': 'campo', 'add-decoration': 'arrastrar', canvas: 'arrastrar', properties: 'arrastrar',
  'signature-label': 'campo', 'signature-image': 'transparencia', 'decoration-look': 'transparencia', 'decoration-order': 'capas',
  'field-enabled': 'campo', 'field-box': 'porcentaje', 'field-font': 'tipografia', 'field-style': 'tipografia', 'field-autofit': 'tipografia',
  educator: 'campo', year: 'plantilla', 'name-case': 'mayusculas', students: 'copiar-pegar',
  summary: 'generar', 'generate-btn': 'generar', downloads: 'zip', gallery: 'png', 'edit-diploma': 'png',
  'edit-preview': 'vista-previa', 'edit-name': 'campo', 'edit-size': 'tipografia', 'edit-save': 'guardar',
  // Caligrafía
  'cal-words': 'copiar-pegar', 'cal-style': 'imprimir', 'cal-font': 'tipografia', 'cal-case': 'mayusculas', 'cal-size': 'tamano-hoja', 'cal-options': 'imprimir',
  // Tarjetas
  'card-orientation': 'orientacion', 'card-presets': 'plantilla', 'card-saved': 'guardar', 'card-name': 'guardar', 'card-save': 'guardar',
  'card-close': 'guardar', 'card-texts': 'campo', 'card-add-text': 'campo',
  // Sopas de letras y laberintos
  'puz-kind': 'imprimir', 'ws-title': 'vista-previa', 'ws-words': 'copiar-pegar', 'ws-size': 'tamano-hoja', 'ws-difficulty': 'imprimir', 'ws-answers': 'imprimir', 'ws-shuffle': 'vista-previa',
  'maze-title': 'vista-previa', 'maze-size': 'tamano-hoja', 'maze-pair': 'vista-previa', 'maze-answers': 'imprimir', 'maze-new': 'vista-previa',
  // Carteles
  'post-kind': 'tamano-hoja', 'let-text': 'mayusculas', 'let-style': 'imprimir', 'let-font': 'tipografia', 'let-color': 'transparencia', 'let-orient': 'orientacion', 'let-case': 'mayusculas',
  'til-content': 'formato', 'til-text': 'tipografia', 'til-image': 'resolucion', 'til-grid': 'tamano-hoja', 'til-orient': 'orientacion', 'til-colors': 'tipografia', 'til-map': 'imprimir',
  // Compartidos
  preview: 'vista-previa', export: 'pdf',
};

export interface StepHelp { text: string; href: string }

/** Pie de ayuda de un paso: «¿No entiendes qué es X? Haz click aquí» + enlace a las preguntas frecuentes. */
export function helpFor(target: string | null): StepHelp {
  const topic = target ? getTopic(STEP_HELP[target] ?? '') : undefined;
  if (!topic) return { text: `¿No entiendes ${GENERAL_ASK}? Haz click aquí`, href: helpHref() };
  return { text: `¿No entiendes ${topic.ask}? Haz click aquí`, href: helpHref(topic.id) };
}
