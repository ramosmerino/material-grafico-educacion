import { describe, expect, it } from 'vitest';
import { pageFilenames } from '../sheet';

describe('pageFilenames', () => {
  it('numera con ceros según la cantidad', () => {
    expect(pageFilenames('ficha', 3)).toEqual(['ficha-1.png', 'ficha-2.png', 'ficha-3.png']);
    expect(pageFilenames('ficha', 10)[0]).toBe('ficha-01.png');
  });
  it('respeta la extensión', () => {
    expect(pageFilenames('a', 1, 'jpg')).toEqual(['a-1.jpg']);
  });
});
