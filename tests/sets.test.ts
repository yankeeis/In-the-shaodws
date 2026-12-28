import { describe, expect, it } from 'vitest';
import { emptyGearState, equipGear, ownsTier, parseGearState } from '../src/game/gear';
import { rollSetDrop, setPiecesWorn } from '../src/game/sets';

describe('boss sets', () => {
  it('gives the helmet first, then no duplicates, with a pity drop', () => {
    const gear = emptyGearState();
    expect(rollSetDrop(gear, 'kethtar', 0, false, () => 0.99).piece?.slot).toBe('hood');
    let misses = 0;
    for (let i = 0; i < 4; i += 1) {
      const drop = rollSetDrop(gear, 'kethtar', misses, false, () => 0.99);
      expect(drop.piece).toBeNull();
      misses = drop.misses;
    }
    expect(rollSetDrop(gear, 'kethtar', misses, false, () => 0.99).piece).not.toBeNull();
    expect(rollSetDrop(gear, 'kethtar', 0, false, () => 0).piece).not.toBeNull();
    expect(rollSetDrop(gear, 'kethtar', 0, false, () => 0).piece).toBeNull();
    expect(new Set(gear.owned.map((p) => p.id)).size).toBe(3);
    for (const piece of gear.owned) equipGear(gear, piece.id);
    expect(setPiecesWorn(gear, 'kethtar')).toBe(3);
    expect(ownsTier(gear, 'hood', 4)).toBe(false);
    const saved = parseGearState(JSON.stringify(gear), { hasWeapon: false, weaponEquipped: false, hasHood: false });
    expect(setPiecesWorn(saved, 'kethtar')).toBe(3);
  });
});
