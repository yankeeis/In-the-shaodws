import { describe, expect, it } from 'vitest';
import { ALL_MOB_PLACEMENTS, mobStats } from '../src/data/enemies';
import { GEAR_SLOTS, GEAR_SLOT_UNLOCK, GEAR_TIER_UNLOCK_LEVELS, gearPieceStats } from '../src/game/gear';
import { damageAfterArmor, rawDamageFor } from '../src/game/step-a';

const bestArmorAt = (level: number): number => {
  const tier = GEAR_TIER_UNLOCK_LEVELS.filter((unlock) => unlock <= level).length;
  return GEAR_SLOTS.filter((slot) => GEAR_SLOT_UNLOCK[slot] <= level)
    .reduce((sum, slot) => sum + gearPieceStats({ id: slot, slot, tier, upgrade: 10 }).armor, 0);
};

describe('armor', () => {
  it('softens hits, more armor always helps, nothing is free', () => {
    expect(damageAfterArmor(85, 0)).toBe(85);
    expect(damageAfterArmor(85, 95)).toBe(40);
    expect(damageAfterArmor(85, 200)).toBeLessThan(damageAfterArmor(85, 95));
    expect(damageAfterArmor(1, 500)).toBe(1);
  });
  it('keeps every enemy dangerous against fully upgraded gear of its level', () => {
    for (const [kind, x] of ALL_MOB_PLACEMENTS) {
      const mob = mobStats(kind, x);
      const taken = damageAfterArmor(mob.damage, bestArmorAt(mob.level));
      expect(taken, `${kind} ${mob.level}`).toBeGreaterThan(1);
      expect(taken / mob.damage, `${kind} ${mob.level}`).toBeGreaterThan(0.25);
    }
  });
  it('finds the hit that lands as the wanted damage', () => {
    for (const armor of [0, 9, 53, 95]) expect(Math.abs(damageAfterArmor(rawDamageFor(120, armor), armor) - 120)).toBeLessThanOrEqual(1);
  });
  it('makes the second chapter hit harder than the end of the first', () => {
    expect(mobStats('tarren', 19300).damage).toBeGreaterThan(mobStats('shovei', 15000).damage);
  });
});
