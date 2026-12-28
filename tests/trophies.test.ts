import { describe, expect, it } from 'vitest';
import { emptyGearState, shopOffers } from '../src/game/gear';
import { SMITH_MAX_TIER, addTrophies, emptyTrophies, forgeGear, forgePrice, parseTrophies } from '../src/game/trophies';

describe('boss trophies', () => {
  it('drop by zone, and older saves get them for bosses already beaten', () => {
    expect(addTrophies(emptyTrophies(), 'gradul')).toEqual({ 4: 0, 5: 3, 6: 0, 7: 0 });
    expect(addTrophies(emptyTrophies(), 'shoilk')).toEqual(emptyTrophies());
    expect(parseTrophies(null, ['kethtar', 'orunash', 'dulzigra'])).toEqual({ 4: 3, 5: 1, 6: 0, 7: 0 });
    expect(parseTrophies('{"4":0,"5":2,"6":-3,"7":"x"}', ['kethtar'])).toEqual({ 4: 0, 5: 2, 6: 0, 7: 0 });
    for (const raw of ['', 'null', '[]', '{']) expect(parseTrophies(raw, ['kethtar'])).toEqual(emptyTrophies());
  });
  it('forge one piece for one trophy, never twice', () => {
    const gear = emptyGearState();
    const price = forgePrice('armor', 5);
    const have = { ...emptyTrophies(), 5: 2 };
    expect(forgeGear(gear, have, 'armor', 5, 9, price - 1, price)).toEqual({ ok: false, reason: 'gold' });
    expect(forgeGear(gear, have, 'armor', 6, 9, 99999, price)).toEqual({ ok: false, reason: 'trophy' });
    expect(forgeGear(gear, have, 'amulet', 5, 4, 99999, price)).toEqual({ ok: false, reason: 'locked' });
    const made = forgeGear(gear, have, 'armor', 5, 9, price, price);
    expect(made).toMatchObject({ ok: true, trophies: { 5: 1 }, piece: { tier: 5, slot: 'armor' } });
    expect(forgeGear(gear, have, 'armor', 5, 9, 99999, price)).toEqual({ ok: false, reason: 'owned' });
  });
  it('Dulkan sells nothing above rare', () => {
    for (const offer of shopOffers(emptyGearState(), 24, SMITH_MAX_TIER['Dulkan'])) expect(offer).toMatchObject({ tier: 4, nextTier: null });
    expect(shopOffers(emptyGearState(), 24).every((offer) => offer.tier === 7)).toBe(true);
  });
});
