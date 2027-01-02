import { describe, expect, it } from 'vitest';
import { UMBRAKH_FATE_OPTIONS, parseUmbrakhFate } from '../src/game/umbrakh-fate';

describe('umbrakh fate', () => {
  it('reads only known choices', () => {
    expect(parseUmbrakhFate(null)).toBeNull();
    expect(parseUmbrakhFate('x')).toBeNull();
    for (const option of UMBRAKH_FATE_OPTIONS) expect(parseUmbrakhFate(option.fate)).toBe(option.fate);
  });
});
