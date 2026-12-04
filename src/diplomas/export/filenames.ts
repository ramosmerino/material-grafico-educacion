export function slugify(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Nombres de archivo únicos: diploma-ana-perez.png, diploma-ana-perez-2.png… */
export function uniqueFilenames(names: string[], prefix = 'diploma', ext = 'png'): string[] {
  const used = new Map<string, number>();
  return names.map((n) => {
    const base = `${prefix}-${slugify(n) || 'alumno'}`;
    const count = (used.get(base) ?? 0) + 1;
    used.set(base, count);
    return count === 1 ? `${base}.${ext}` : `${base}-${count}.${ext}`;
  });
}
