import { driver, type DriveStep } from 'driver.js';
import 'driver.js/dist/driver.css';
import { findVisibleTarget } from './dom';
import { helpFor } from '../help/stepHelp';
import { resolveSteps, type TourStep } from './tourSteps';

export type { TourStep };

export interface TourClosing {
  title: string;
  description: string;
}

/** Agrega al pie del recuadro el enlace «¿No entiendes …? Haz click aquí». Se abre en otra pestaña para no perder el trabajo. */
function addHelpFooter(wrapper: HTMLElement, target: string | null) {
  const { text, href } = helpFor(target);
  const box = document.createElement('div');
  box.className = 'tour-help';
  const a = document.createElement('a');
  a.href = href;
  a.target = '_blank';
  a.rel = 'noopener';
  a.textContent = text;
  box.appendChild(a);
  wrapper.appendChild(box);
}

/** Inicia una guía paso a paso con los pasos visibles en la pantalla actual. */
export function runTour(steps: TourStep[], closing?: () => TourClosing) {
  const visible = resolveSteps<Element>(
    steps,
    findVisibleTarget,
    () => true,
  );
  if (visible.length === 0) return;
  const drive: DriveStep[] = visible.map(({ step, el }) => ({
    element: el,
    popover: { title: step.title, description: step.text, side: step.side, onPopoverRender: (p) => addHelpFooter(p.wrapper, step.target) },
  }));
  if (closing) drive.push({ popover: { ...closing(), onPopoverRender: (p) => addHelpFooter(p.wrapper, null) } });

  driver({
    showProgress: true,
    allowClose: true,
    nextBtnText: 'Siguiente',
    prevBtnText: 'Anterior',
    doneBtnText: 'Terminar',
    progressText: '{{current}} de {{total}}',
    steps: drive,
  }).drive();
}
