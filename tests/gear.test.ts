import { describe, expect, it } from 'vitest';
import {
  GEAR_MAX_UPGRADE, bestTierForLevel, buyGear, emptyGearState, equipGear,
  equippedPiece, gearName, gearPieceStats, gearPower, gearPrice, gearRarity,
  gearTotals, gearUnlockLevel, parseGearState, sellGear, shopOffers,
  unequipGear, upgradeCost, upgradeGear,
} from '../src/game/gear';
import { CLASS_GROWTH, defaultStepAState, gainStepAXp, heroStats, xpNeededForLevel } from '../src/game/step-a';
import { unlocksAtLevel } from '../src/game/levelup';

describe('smith gear tiers unlock by level', () => {
  it('offers every slot, jewellery locked until its level', () => {
    const offers = shopOffers(emptyGearState(), 1);
    expect(offers.map((o) => o.slot)).toEqual(['weapon', 'hood', 'armor', 'boots', 'ring', 'amulet']);
    expect(offers.find((o) => o.slot === 'ring')).toMatchObject({ locked: true, unlockLevel: 3 });
    expect(offers.find((o) => o.slot === 'amulet')).toMatchObject({ locked: true, unlockLevel: 5 });
    expect(offers.find((o) => o.slot === 'weapon')).toMatchObject({ locked: false, tier: 1, nextTier: 2, nextUnlockLevel: 3 });
  });

  it('higher level unlocks stronger, pricier, rarer tiers', () => {
    expect(bestTierForLevel('weapon', 1)).toBe(1);
    expect(bestTierForLevel('weapon', 5)).toBe(3);
    expect(bestTierForLevel('weapon', 20)).toBe(7);
    expect(gearUnlockLevel('amulet', 1)).toBe(5);
    expect(gearRarity(1)).toBe('common');
    expect(gearRarity(3)).toBe('rare');
    expect(gearRarity(5)).toBe('epic');
    expect(gearRarity(7)).toBe('legendary');
    for (let tier = 2; tier <= 7; tier += 1) {
      expect(gearPrice('armor', tier)).toBeGreaterThan(gearPrice('armor', tier - 1));
      expect(gearPieceStats({ id: 'x', slot: 'armor', tier, upgrade: 0 }).maxHp)
        .toBeGreaterThan(gearPieceStats({ id: 'x', slot: 'armor', tier: tier - 1, upgrade: 0 }).maxHp);
    }
    expect(gearName('weapon', 1, 'archer')).not.toBe(gearName('weapon', 1, 'mage'));
  });

  it('buy checks level, gold and duplicates; equip/unequip/sell work', () => {
    const state = emptyGearState();
    expect(buyGear(state, 'ring', 1, 1, 999)).toEqual({ ok: false, reason: 'locked' });
    expect(buyGear(state, 'armor', 1, 1, 10)).toEqual({ ok: false, reason: 'gold' });
    const bought = buyGear(state, 'armor', 1, 1, 999);
    expect(bought.ok).toBe(true);
    expect(buyGear(state, 'armor', 1, 1, 999)).toEqual({ ok: false, reason: 'owned' });
    if (!bought.ok) throw new Error('buy failed');
    expect(gearTotals(state).maxHp).toBe(0); // in bag, not worn yet
    expect(equipGear(state, bought.piece.id)).toBe(true);
    expect(gearTotals(state).maxHp).toBeGreaterThan(0);
    expect(sellGear(state, bought.piece.id)).toBe(0); // worn pieces cannot be sold
    expect(unequipGear(state, 'armor')).toBe(true);
    expect(gearTotals(state).maxHp).toBe(0);
    expect(sellGear(state, bought.piece.id)).toBeGreaterThan(0);
    expect(state.owned).toHaveLength(0);
  });

  it('upgrades to +10 cost gold and ore and raise stats and power', () => {
    const state = emptyGearState();
    const bought = buyGear(state, 'weapon', 3, 5, 9999);
    if (!bought.ok) throw new Error('buy failed');
    equipGear(state, bought.piece.id);
    const before = gearTotals(state);
    for (let i = 0; i < GEAR_MAX_UPGRADE; i += 1) {
      const cost = upgradeCost(bought.piece);
      expect(cost).not.toBeNull();
      expect(upgradeGear(state, bought.piece.id, 99999, 99).ok).toBe(true);
    }
    expect(bought.piece.upgrade).toBe(10);
    expect(upgradeCost(bought.piece)).toBeNull();
    expect(upgradeGear(state, bought.piece.id, 99999, 99)).toEqual({ ok: false, reason: 'max' });
    const after = gearTotals(state);
    expect(after.damage).toBeGreaterThan(before.damage);
    expect(gearPower(after)).toBeGreaterThan(gearPower(before));
    const poor = buyGear(state, 'boots', 1, 5, 9999);
    if (!poor.ok) throw new Error('buy failed');
    expect(upgradeGear(state, poor.piece.id, 0, 99)).toEqual({ ok: false, reason: 'gold' });
    expect(upgradeGear(state, poor.piece.id, 99999, 0)).toEqual({ ok: false, reason: 'ore' });
  });

  it('migrates quest weapon and hood, preserves a gear save', () => {
    const migrated = parseGearState(null, { hasWeapon: true, weaponEquipped: true, hasHood: true });
    expect(equippedPiece(migrated, 'weapon')?.tier).toBe(1);
    expect(equippedPiece(migrated, 'hood')?.tier).toBe(2);
    const unequipped = parseGearState(null, { hasWeapon: true, weaponEquipped: false, hasHood: false });
    expect(equippedPiece(unequipped, 'weapon')).toBeNull();
    expect(unequipped.owned).toHaveLength(1);
    const roundTrip = parseGearState(JSON.stringify(migrated), { hasWeapon: false, weaponEquipped: true, hasHood: false });
    expect(roundTrip).toEqual(migrated);
    expect(parseGearState('{bad', { hasWeapon: false, weaponEquipped: true, hasHood: false }).owned).toEqual([]);
  });
});

describe('level-up system', () => {
  it('XP curve is 40 * level^1.5 and multi-level gains count', () => {
    expect(xpNeededForLevel(1)).toBe(40);
    expect(xpNeededForLevel(2)).toBe(113);
    expect(xpNeededForLevel(5)).toBe(447);
    const state = defaultStepAState();
    expect(gainStepAXp(state, 39)).toBe(0);
    expect(gainStepAXp(state, 1)).toBe(1);
    expect(state).toMatchObject({ level: 2, xp: 0 });
    expect(gainStepAXp(state, 113 + 208)).toBe(2);
    expect(state.level).toBe(4);
  });

  it('classes grow differently', () => {
    expect(heroStats(10, 'mage').damage).toBeGreaterThan(heroStats(10, 'assassin').damage);
    expect(heroStats(10, 'mage').maxHp).toBeLessThan(heroStats(10, 'archer').maxHp);
    expect(heroStats(10, 'archer').critChance).toBeGreaterThan(heroStats(10, 'mage').critChance);
    for (const heroClass of ['assassin', 'archer', 'mage'] as const) {
      expect(heroStats(6, heroClass).maxHp - heroStats(5, heroClass).maxHp)
        .toBe(CLASS_GROWTH[heroClass].hpPerLevel);
      expect(heroStats(6, heroClass).damage - heroStats(5, heroClass).damage)
        .toBe(CLASS_GROWTH[heroClass].damagePerLevel);
    }
  });

  it('unlock notices name skills, jewellery and new smith tiers', () => {
    expect(unlocksAtLevel(2, 'assassin').join(' ')).toContain('Šešėlio šuolis');
    expect(unlocksAtLevel(3, 'archer').join(' ')).toContain('žiedas');
    expect(unlocksAtLevel(5, 'mage').join(' ')).toContain('amuletas');
    expect(unlocksAtLevel(5, 'mage').join(' ')).toContain('Dulkan');
    expect(unlocksAtLevel(4, 'assassin')).toEqual([]);
  });
});
