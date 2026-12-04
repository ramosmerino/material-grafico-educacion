const PREFIX = '#/ayuda';

/** Enlace (relativo a la página actual) a las preguntas frecuentes, opcionalmente a un tema. */
export const helpHref = (topic?: string) => (topic ? `${PREFIX}/${encodeURIComponent(topic)}` : PREFIX);

export interface HelpRoute { open: boolean; topic: string | null }

export function parseHelpHash(hash: string): HelpRoute {
  const m = /^#\/ayuda(?:\/([^/?#]+))?\/?$/.exec(hash);
  if (!m) return { open: false, topic: null };
  return { open: true, topic: m[1] ? decodeURIComponent(m[1]) : null };
}
