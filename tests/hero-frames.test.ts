import { describe, expect, it } from 'vitest';
import { DOUBLE_JUMP_FLIP_MS, assassinJumpFrame, rollFrame } from '../src/game/animation-state';

describe('assassin frames', () => {
  it('plays the somersault only right after the second jump', () => {
    expect(assassinJumpFrame(-600, DOUBLE_JUMP_FLIP_MS)).toBe(5);
    expect(assassinJumpFrame(-400, 100)).toBe(6);
    expect(assassinJumpFrame(-600, -5)).toBe(1);
    expect(assassinJumpFrame(300, 0)).toBe(4);
  });

  it('keeps roll frames inside the strip', () => {
    expect(rollFrame(260, 260)).toBe(0);
    expect(rollFrame(0, 260)).toBe(5);
    expect(rollFrame(900, 260)).toBe(0);
  });
});
