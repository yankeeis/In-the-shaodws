import { describe, expect, it } from 'vitest';
import { MOTH_HEART_ID, emptyGearState, grantMothHeart, equipGear, ownsTier, parseGearState, sellGear, storeGear, storedPieces, takeGear, unequipGear, wearsMothHeart } from '../src/game/gear';

describe('moth heart', () => {
  it('is granted once and worn only in an empty amulet slot', () => {
    const state = emptyGearState();
    expect(grantMothHeart(state)).toBe(true);
    expect(grantMothHeart(state)).toBe(false);
    expect(wearsMothHeart(state)).toBe(true);
    unequipGear(state, 'amulet');
    expect(wearsMothHeart(state)).toBe(false);
    expect(sellGear(state, MOTH_HEART_ID)).toBe(0);
    expect(ownsTier(state, 'amulet', 1)).toBe(false);
  });

  it('keeps the amulet the hero already wears', () => {
    const state = emptyGearState();
    state.owned.push({ id: 'amulet-t1', slot: 'amulet', tier: 1, upgrade: 0 });
    state.equipped.amulet = 'amulet-t1';
    grantMothHeart(state);
    expect(state.equipped.amulet).toBe('amulet-t1');
  });
});

describe('town chest', () => {
  it('stores only unworn pieces and survives saving', () => {
    const state = emptyGearState();
    grantMothHeart(state);
    expect(storeGear(state, MOTH_HEART_ID)).toBe(false);
    unequipGear(state, 'amulet');
    expect(storeGear(state, MOTH_HEART_ID)).toBe(true);
    expect(equipGear(state, MOTH_HEART_ID)).toBe(false);
    expect(grantMothHeart(state)).toBe(false);
    const loaded = parseGearState(JSON.stringify(state), { hasWeapon: false, weaponEquipped: false, hasHood: false });
    expect(storedPieces(loaded)).toHaveLength(1);
    expect(takeGear(loaded, MOTH_HEART_ID)).toBe(true);
    expect(equipGear(loaded, MOTH_HEART_ID)).toBe(true);
  });
});
