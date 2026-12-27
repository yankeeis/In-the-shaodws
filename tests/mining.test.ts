import { describe, expect, it } from 'vitest';
import { MINE_IMPACT_T, crackStage, mineImpactAllowed, parseOreCount, pickaxeAngle, resolveContextAction } from '../src/game/mining';

describe('mining context', () => {
  it('shows pickaxe at ore and never attacks from range', () => {
    expect(resolveContextAction(false, true, null)).toBe('mine');
    expect(resolveContextAction(false, true, 240)).toBe('mine');
    expect(resolveContextAction(false, true, 81)).toBe('mine');
  });

  it('enemy on top of hero or npc takes priority', () => {
    expect(resolveContextAction(false, true, 40)).toBe('attack');
    expect(resolveContextAction(true, true, null)).toBe('talk');
    expect(resolveContextAction(false, false, 240)).toBe('attack');
  });

  it('enemy in attack range beats ore, pickaxe only with no foe in range', () => {
    // Assassin range 86 next to a crystal: attack, not mine (screenshot bug).
    expect(resolveContextAction(false, true, 86, 86)).toBe('attack');
    expect(resolveContextAction(false, true, 60, 86)).toBe('attack');
    expect(resolveContextAction(false, true, 87, 86)).toBe('mine');
    // Archer/mage range 300.
    expect(resolveContextAction(false, true, 250, 300)).toBe('attack');
    expect(resolveContextAction(false, true, 301, 300)).toBe('mine');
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

describe('mining impact and saved ore', () => {
  it('pickaxe only lands while alive, present and next to the ore', () => {
    expect(mineImpactAllowed(3, 100, 150, false)).toBe(true);
    expect(mineImpactAllowed(3, 100, 190, false)).toBe(true);
    expect(mineImpactAllowed(3, 100, 191, false)).toBe(false); // pulled away
    expect(mineImpactAllowed(3, 100, 150, true)).toBe(false); // dead/travelling
    expect(mineImpactAllowed(0, 100, 150, false)).toBe(false); // already mined out
  });

  it('saved ore count is clamped without changing the save format', () => {
    expect(parseOreCount('12')).toBe(12);
    expect(parseOreCount(null)).toBe(0);
    expect(parseOreCount('-5')).toBe(0);
    expect(parseOreCount('3.9')).toBe(3);
    expect(parseOreCount('junk')).toBe(0);
  });
});
