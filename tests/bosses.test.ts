import { describe, expect, it } from 'vitest';
import {
  BOSS_STATS, KETHTAR_CHOP_MS, KETHTAR_TELEGRAPH_MS, KETHTAR_TIRED_MS,
  kethtarPhaseAt, orunashChargeSpeed, orunashMove, orunashPhase,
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
    expect(BOSS_STATS.orunash.maxHp).toBe(Math.round(75 * 1.18 ** 4 * 20));
    expect(BOSS_STATS.orunash.maxHp).toBeGreaterThan(BOSS_STATS.kethtar.maxHp * 2);
  });

  it('Kethtar: three telegraphed chops, then tired 2 s, then done', () => {
    const step = KETHTAR_TELEGRAPH_MS + KETHTAR_CHOP_MS;
    expect(KETHTAR_TELEGRAPH_MS).toBeGreaterThanOrEqual(600);
    expect(kethtarPhaseAt(0)).toEqual({ phase: 'telegraph', chop: 1 });
    expect(kethtarPhaseAt(KETHTAR_TELEGRAPH_MS)).toEqual({ phase: 'chop', chop: 1 });
    expect(kethtarPhaseAt(step)).toEqual({ phase: 'telegraph', chop: 2 });
    expect(kethtarPhaseAt(step * 2 + KETHTAR_TELEGRAPH_MS)).toEqual({ phase: 'chop', chop: 3 });
    expect(kethtarPhaseAt(step * 3)).toEqual({ phase: 'tired', chop: 3 });
    expect(kethtarPhaseAt(step * 3 + KETHTAR_TIRED_MS - 1).phase).toBe('tired');
    expect(kethtarPhaseAt(step * 3 + KETHTAR_TIRED_MS).phase).toBe('done');
  });

  it('Orunash phase 2 starts at 50% HP: lanterns out, faster charge', () => {
    expect(orunashPhase(501, 1000)).toBe(1);
    expect(orunashPhase(500, 1000)).toBe(2);
    expect([0, 1, 2, 3].map((step) => orunashMove(1, step))).toEqual(['charge', 'wave', 'gore', 'charge']);
    expect([0, 1, 2, 3, 4].map((step) => orunashMove(2, step))).toEqual(['charge', 'charge', 'wave', 'wave', 'gore']);
    expect(orunashChargeSpeed(2)).toBeGreaterThan(orunashChargeSpeed(1));
  });
});
