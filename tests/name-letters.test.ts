import { describe, expect, it } from 'vitest';
import {
  POWER_IDS, emptyLetters, letterCost, markedPrice, maskName, offerCount, parseLetters, powerEffects, restoreLetters, sellPower,
} from '../src/game/name-letters';
import type { LetterState } from '../src/game/name-letters';

const sellAll = (name: string): LetterState =>
  POWER_IDS.reduce<LetterState>((state, power) => sellPower(name, state, power) ?? state, emptyLetters());

describe('name letters', () => {
  it.each([['Jo', 2], ['Marius', 4], ['Abcdefghijklmnop', 4]])('sells every letter of %s', (name, offers) => {
    const state = sellAll(name);
    expect(state.sold).toHaveLength(offers);
    expect(maskName(name, state)).toBe('_'.repeat(name.length));
    expect(letterCost(name, state).nameless).toBe(true);
  });

  it('keeps the first letter until the last sale and ignores separators', () => {
    let state = emptyLetters();
    for (const power of POWER_IDS.slice(0, 3)) state = sellPower('Ana-Marija', state, power) ?? state;
    expect(maskName('Ana-Marija', state).startsWith('A')).toBe(true);
    expect(maskName('Ana-Marija', sellAll('Ana-Marija'))).toBe('___-______');
    expect(offerCount('A-b')).toBe(2);
  });

  it('never sells the same power twice', () => {
    const state = sellPower('Marius', emptyLetters(), 'blade') ?? emptyLetters();
    expect(sellPower('Marius', state, 'blade')).toBeNull();
  });

  it('raises the price with the sold share', () => {
    const one = sellPower('Marius', emptyLetters(), 'blade') ?? emptyLetters();
    expect(letterCost('Marius', one)).toEqual({ priceMultiplier: 1.1, halfCampfire: false, nameless: false });
    const two = sellPower('Marius', one, 'blood') ?? one;
    expect(letterCost('Marius', two).halfCampfire).toBe(true);
    expect(markedPrice(135, 'Marius', two)).toBe(149);
    expect(markedPrice(135, 'Marius', emptyLetters())).toBe(135);
  });

  it('returns one part per person and keeps the power', () => {
    const sold = sellAll('Marius');
    const back = restoreLetters('Marius', sold, 'Orume') ?? sold;
    expect(maskName('Marius', back)).toBe('M_____');
    expect(restoreLetters('Marius', back, 'Orume')).toBeNull();
    expect(powerEffects(back).damagePct).toBe(0.15);
    expect(restoreLetters('Marius', emptyLetters(), 'Orume')).toBeNull();
  });

  it('treats a missing or broken save as nothing sold', () => {
    for (const raw of [null, '', '{', 'null', '5', '[]', '{"sold":"blade"}']) expect(parseLetters(raw)).toEqual(emptyLetters());
    const state = sellAll('Marius');
    expect(parseLetters(JSON.stringify(state))).toEqual(state);
  });
});
