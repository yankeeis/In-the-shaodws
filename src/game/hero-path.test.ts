import { describe, expect, it } from 'vitest';
import { loadPath } from './hero-path';

describe('hero path', () => {
  it('stays a shadow until the first boss', () => {
    expect(loadPath(null, [])).toBeNull();
    expect(loadPath('junk', [])).toBeNull();
  });
  it('treats stored choice and old saves as samurai', () => {
    expect(loadPath('samurai', [])).toBe('samurai');
    expect(loadPath(null, ['kethtar'])).toBe('samurai');
  });
});
