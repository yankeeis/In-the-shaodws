import { describe, expect, it } from 'vitest';
import { MINE_IMPACT_T, crackStage, pickaxeAngle, resolveContextAction } from '../src/game/mining';

describe('mining context', () => {
  it('shows pickaxe at ore and never attacks from range', () => {
    expect(resolveContextAction(false, true, null)).toBe('mine');
    expect(resolveContextAction(false, true, 240)).toBe('mine');
    expect(resolveContextAction(false, true, 80)).toBe('mine');
  });

  it('enemy on top of hero or npc takes priority', () => {
    expect(resolveContextAction(false, true, 40)).toBe('attack');
    expect(resolveContextAction(true, true, null)).toBe('talk');
    expect(resolveContextAction(false, false, 240)).toBe('attack');
  });
});

describe('pickaxe swing', () => {
  it('raises behind head then strikes down at impact', () => {
    expect(pickaxeAngle(0.35, 1)).toBeCloseTo(-1.9);
    expect(pickaxeAngle(MINE_IMPACT_T, 1)).toBeCloseTo(0.95);
    expect(pickaxeAngle(1, 1)).toBeCloseTo(-0.5);
  });

  it('mirrors when facing left', () => {
    expect(pickaxeAngle(MINE_IMPACT_T, -1)).toBeCloseTo(-0.95);
    expect(pickaxeAngle(0.35, -1)).toBeCloseTo(1.9);
  });
});

describe('ore cracks', () => {
  it('grows as hp drops', () => {
    expect(crackStage(3, 3)).toBe(0);
    expect(crackStage(2, 3)).toBe(1);
    expect(crackStage(1, 3)).toBe(2);
  });
});
