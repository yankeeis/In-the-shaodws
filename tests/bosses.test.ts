import { describe, expect, it } from 'vitest';
import {
  BOSS_STATS, orunashChargeSpeed, orunashMove, orunashPhase,
} from '../src/game/bosses';

describe('Shoketh bosses', () => {
  it('Kethtar is Lv 4 mini-boss, Orunash Lv 5 boss, at the end of Shoketh', () => {
    expect(BOSS_STATS.kethtar.level).toBe(4);
    expect(BOSS_STATS.orunash.level).toBe(5);
    expect(BOSS_STATS.kethtar.height).toBe(85);
    expect(BOSS_STATS.orunash.height).toBe(140);
    expect(BOSS_STATS.kethtar.homeX).toBeLessThan(BOSS_STATS.orunash.homeX);
    // Boss HP kept ~394 / ~1164 against the stronger 75 HP normal base
    expect(BOSS_STATS.kethtar.maxHp).toBe(Math.round(75 * 1.18 ** 3 * 3.2));
    expect(BOSS_STATS.orunash.maxHp).toBe(Math.round(75 * 1.18 ** 4 * 17));
    expect(BOSS_STATS.orunash.maxHp).toBeGreaterThan(BOSS_STATS.kethtar.maxHp * 2);
  });

  it('Orunash phase 2 starts at 50% HP: lanterns out, faster charge', () => {
    expect(orunashPhase(501, 1000)).toBe(1);
    expect(orunashPhase(500, 1000)).toBe(2);
    expect([0, 1, 2, 3].map((step) => orunashMove(1, step))).toEqual(['charge', 'wave', 'fire', 'charge']);
    expect([0, 1, 2, 3, 4].map((step) => orunashMove(2, step))).toEqual(['charge', 'charge', 'wave', 'wave', 'fire']);
    expect(orunashChargeSpeed(2)).toBeGreaterThan(orunashChargeSpeed(1));
  });
});
