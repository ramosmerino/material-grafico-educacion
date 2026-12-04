import { runTour, type TourClosing, type TourStep } from './tour';

/** Botón «Ver guía paso a paso» que usan todas las herramientas. */
export function TourButton({ steps, closing }: { steps: TourStep[]; closing?: () => TourClosing }) {
  return (
    <button className="btn btn-small" onClick={() => runTour(steps, closing)}>
      ❓ Ver guía paso a paso
    </button>
  );
}
