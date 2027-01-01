import { describe, expect, it } from 'vitest';
import { BOW_PRICE, bowRaw, buyBow, parseBow } from '../src/game/bow';
import { emptyStats, statEffects } from '../src/game/stats';

describe('bow', () => {
  it('is bought once and equipped right away', () => {
    const bought = buyBow(parseBow(null), BOW_PRICE + 5);
    expect(bought).toEqual({ ok: true, gold: 5, bow: { owned: true, equipped: true } });
    expect(buyBow({ owned: true, equipped: false }, 999)).toEqual({ ok: false, reason: 'owned' });
    expect(buyBow(parseBow(null), BOW_PRICE - 1)).toEqual({ ok: false, reason: 'gold' });
  });

  it('survives saving', () => {
    for (const raw of ['', 'owned', 'equipped']) expect(bowRaw(parseBow(raw))).toBe(raw);
  });

  it('scales with agility instead of strength', () => {
    const stats = { ...emptyStats(), strength: 5, agility: 3 };
    expect(statEffects(stats, true).damageFlat).toBe(6);
    expect(statEffects(stats).damageFlat).toBe(10);
  });
});
