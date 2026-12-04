import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { buildZip } from '../export/download';
import type { GeneratedDiploma } from '../types';

describe('buildZip', () => {
  it('incluye un archivo por diploma con su nombre', async () => {
    const mk = (n: string): GeneratedDiploma => ({ id: n, student: n, filename: `diploma-${n}.png`, blob: new Blob([n]), thumbUrl: '', overflow: false });
    const blob = await buildZip([mk('ana'), mk('luis')]);
    const zip = await JSZip.loadAsync(await blob.arrayBuffer());
    expect(Object.keys(zip.files).sort()).toEqual(['diploma-ana.png', 'diploma-luis.png']);
    expect(await zip.file('diploma-ana.png')!.async('string')).toBe('ana');
  });
});
