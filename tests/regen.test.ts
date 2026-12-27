import { describe, expect, it } from 'vitest';
import { applyRegen, isInCombat, regenPerSecond } from '../src/game/regen';

describe('automatic HP regeneration', () => {
  it('restores slowly out of combat, scaled by max HP', () => {
    const rate = regenPerSecond({ hp: 75, maxHp: 150, inCombat: false });
    expect(rate).toBeCloseTo(1.8, 5);
    // Half HP back to full takes roughly 40 seconds, not instantly.
    expect(applyRegen({ hp: 75, maxHp: 150, inCombat: false }, 10)).toBeCloseTo(93, 5);
    expect(regenPerSecond({ hp: 150, maxHp: 300, inCombat: false })).toBeCloseTo(3.6, 5);
  });

  it('is only a trickle in combat', () => {
    const out = regenPerSecond({ hp: 75, maxHp: 150, inCombat: false });
    const inside = regenPerSecond({ hp: 75, maxHp: 150, inCombat: true });
    expect(inside).toBeGreaterThan(0);
    expect(inside).toBeLessThan(out / 5);
    expect(applyRegen({ hp: 75, maxHp: 150, inCombat: true }, 10)).toBeLessThan(79);
  });

  it('never exceeds max HP and does not revive the dead', () => {
    expect(applyRegen({ hp: 149, maxHp: 150, inCombat: false }, 60)).toBe(150);
    expect(applyRegen({ hp: 0, maxHp: 150, inCombat: false }, 60)).toBe(0);
    expect(regenPerSecond({ hp: 150, maxHp: 150, inCombat: false })).toBe(0);
  });

  it('talent regen adds on top, reduced in combat', () => {
    const base = regenPerSecond({ hp: 75, maxHp: 150, inCombat: false });
    expect(regenPerSecond({ hp: 75, maxHp: 150, inCombat: false, talentRegenPerSec: 1.2 }))
      .toBeCloseTo(base + 1.2, 5);
    const baseCombat = regenPerSecond({ hp: 75, maxHp: 150, inCombat: true });
    expect(regenPerSecond({ hp: 75, maxHp: 150, inCombat: true, talentRegenPerSec: 1.2 }))
      .toBeCloseTo(baseCombat + 0.3, 5);
  });

  it('combat lingers a few seconds after the last hit', () => {
    expect(isInCombat(10000, 9000, false)).toBe(true);
    expect(isInCombat(14000, 9000, false)).toBe(false);
    expect(isInCombat(99999, 0, true)).toBe(true);
    expect(isInCombat(99999, 0, false)).toBe(false);
  });
});
