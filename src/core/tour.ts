import { driver, type DriveStep } from 'driver.js';
import 'driver.js/dist/driver.css';
import { resolveSteps, type TourStep } from './tourSteps';

export type { TourStep };

export interface TourClosing {
  title: string;
  description: string;
}

/** Inicia una guía paso a paso con los pasos visibles en la pantalla actual. */
export function runTour(steps: TourStep[], closing?: () => TourClosing) {
  const visible = resolveSteps<Element>(
    steps,
    (t) => document.querySelector(`[data-tour="${t}"]`),
    (el) => el.getClientRects().length > 0,
  );
  if (visible.length === 0) return;
  const drive: DriveStep[] = visible.map(({ step, el }) => ({
    element: el,
    popover: { title: step.title, description: step.text, side: step.side },
  }));
  if (closing) drive.push({ popover: closing() });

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
