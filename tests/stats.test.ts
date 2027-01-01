import { describe, expect, it } from 'vitest';
import * as S from '../src/game/stats';

describe('stats', () => {
  it('spends only the points the level gives', () => {
    const stats = S.emptyStats();
    expect(S.freeStatPoints(stats, 1)).toBe(2);
    expect(S.addStatPoint(stats, 'strength', 1)).toBe(true);
    expect(S.addStatPoint(stats, 'agility', 1)).toBe(true);
    expect(S.addStatPoint(stats, 'mind', 1)).toBe(false);
    expect(S.statEffects(stats).damageFlat).toBe(2);
  });

  it('survives broken saves', () => {
    expect(S.loadStats('{')).toEqual(S.emptyStats());
    expect(S.loadStats('{"strength":-3,"mind":"4"}')).toEqual({ ...S.emptyStats(), mind: 4 });
  });

  it('refunds talent gold only before stats exist', () => {
    expect(S.talentGoldRefund(null, '{"spent":120}')).toBe(120);
    expect(S.talentGoldRefund('{}', '{"spent":120}')).toBe(0);
    expect(S.talentGoldRefund(null, null)).toBe(0);
  });
});
