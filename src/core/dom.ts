/** Primer elemento con data-tour=<target> que esté visible (hay herramientas ocultas con los mismos nombres). */
export function findVisibleTarget(target: string): Element | null {
  const all = document.querySelectorAll(`[data-tour="${target}"]`);
  for (const el of all) if (el.getClientRects().length > 0) return el;
  return null;
}
