import type { SkillClass } from './skills';

// Dulkan the smith: gear tiers unlock as the hero levels, so coming back to
// Orutar stronger always shows something new to buy. Buying puts the piece in
// the bag; equipping is separate (bag / hero panel). Upgrades go to +10 and
// cost gold + ore, so mining stays useful.
export type GearSlotId = 'weapon' | 'hood' | 'armor' | 'boots' | 'ring' | 'amulet';
export type GearRarity = 'common' | 'rare' | 'epic' | 'legendary';

export const GEAR_SLOTS: readonly GearSlotId[] = ['weapon', 'hood', 'armor', 'boots', 'ring', 'amulet'];
export const GEAR_SLOT_NAMES: Record<GearSlotId, string> = {
  weapon: 'Ginklas', hood: 'Gobtuvas', armor: 'Šarvas', boots: 'Batai', ring: 'Žiedas', amulet: 'Amuletas',
};
/** Jewellery comes later, like in most RPGs: ring at 3, amulet at 5. */
export const GEAR_SLOT_UNLOCK: Record<GearSlotId, number> = {
  weapon: 1, hood: 1, armor: 1, boots: 1, ring: 3, amulet: 5,
};
export const RARITY_NAMES: Record<GearRarity, string> = {
  common: 'Paprastas', rare: 'Retas', epic: 'Epikas', legendary: 'Legendinis',
};

export const GEAR_TIER_UNLOCK_LEVELS = [1, 3, 5, 8, 12, 16, 20] as const;
export const GEAR_MAX_TIER = GEAR_TIER_UNLOCK_LEVELS.length;
export const GEAR_MAX_UPGRADE = 10;

const TIER_RARITY: readonly GearRarity[] = ['common', 'common', 'rare', 'rare', 'epic', 'epic', 'legendary'];
const TIER_POWER = [1, 1.7, 2.6, 3.8, 5.4, 7.6, 10.5] as const;
const TIER_PRICE = [1, 2.6, 5.5, 11, 22, 42, 80] as const;

interface SlotBase {
  price: number; damage: number; maxHp: number; armor: number; critChance: number; moveSpeedPct: number;
}
const SLOT_BASE: Record<GearSlotId, SlotBase> = {
  weapon: { price: 60, damage: 7, maxHp: 0, armor: 0, critChance: 0.01, moveSpeedPct: 0 },
  hood: { price: 35, damage: 0, maxHp: 14, armor: 1, critChance: 0.01, moveSpeedPct: 0 },
  armor: { price: 55, damage: 0, maxHp: 26, armor: 3, critChance: 0, moveSpeedPct: 0 },
  boots: { price: 40, damage: 0, maxHp: 10, armor: 1, critChance: 0, moveSpeedPct: 0.02 },
  ring: { price: 45, damage: 2, maxHp: 0, armor: 0, critChance: 0.03, moveSpeedPct: 0 },
  amulet: { price: 50, damage: 3, maxHp: 10, armor: 0, critChance: 0.01, moveSpeedPct: 0 },
};

const WEAPON_NAMES: Record<SkillClass, readonly string[]> = {
  assassin: ['Sena katana', 'Plieninė katana', 'Šešėlio katana', 'Keth katana', 'Nakties katana', 'Vardo katana', 'Lempos katana'],
  archer: ['Medinis lankas', 'Plieno lankas', 'Miško lankas', 'Keth lankas', 'Nakties lankas', 'Vardo lankas', 'Lempos lankas'],
  mage: ['Lazda su liepsna', 'Plieno lazda', 'Žarijos lazda', 'Keth lazda', 'Nakties lazda', 'Vardo lazda', 'Lempos lazda'],
};
const SLOT_NAMES: Record<Exclude<GearSlotId, 'weapon'>, readonly string[]> = {
  hood: ['Medkirčio gobtuvas', 'Odinis gobtuvas', 'Šešėlio gobtuvas', 'Keth gobtuvas', 'Nakties gobtuvas', 'Vardo gobtuvas', 'Lempos gobtuvas'],
  armor: ['Odinis šarvas', 'Kietintos odos šarvas', 'Plieninis šarvas', 'Keth šarvas', 'Nakties šarvas', 'Vardo šarvas', 'Lempos šarvas'],
  boots: ['Odiniai batai', 'Kelio batai', 'Miško batai', 'Keth batai', 'Nakties batai', 'Vardo batai', 'Lempos batai'],
  ring: ['Varinis žiedas', 'Sidabrinis žiedas', 'Šešėlio žiedas', 'Keth žiedas', 'Nakties žiedas', 'Vardo žiedas', 'Lempos žiedas'],
  amulet: ['Kaulinis amuletas', 'Sakų amuletas', 'Žiežirbos amuletas', 'Keth amuletas', 'Nakties amuletas', 'Vardo amuletas', 'Lempos amuletas'],
};

export interface GearPiece {
  id: string;
  slot: GearSlotId;
  tier: number; // 1..7
  upgrade: number; // 0..10
  /** Unique name (boss weapons); absent pieces use the tier/class name. */
  name?: string;
  stored?: boolean;
}
export interface GearState {
  owned: GearPiece[];
  equipped: Record<GearSlotId, string | null>;
}
export interface GearStats {
  damage: number; maxHp: number; armor: number; critChance: number; moveSpeedPct: number;
}

export const MOTH_HEART_ID = 'moth-heart';

export const wearsMothHeart = (state: GearState): boolean => state.equipped.amulet === MOTH_HEART_ID;

export const grantMothHeart = (state: GearState): boolean => {
  if (state.owned.some((piece) => piece.id === MOTH_HEART_ID)) return false;
  state.owned.push({ id: MOTH_HEART_ID, slot: 'amulet', tier: 5, upgrade: 0, name: 'Kandies širdis' });
  state.equipped.amulet ??= MOTH_HEART_ID;
  return true;
};

export const gearPieceText = (piece: GearPiece): string =>
  piece.id === MOTH_HEART_ID
    ? `${gearStatsText(gearPieceStats(piece))} · +10 % žalos ir gyvybių · išgelbsti nuo mirties`
    : gearStatsText(gearPieceStats(piece));

export const emptyGearState = (): GearState => ({
  owned: [],
  equipped: { weapon: null, hood: null, armor: null, boots: null, ring: null, amulet: null },
});

export const gearName = (slot: GearSlotId, tier: number, heroClass: SkillClass): string => {
  const index = Math.min(GEAR_MAX_TIER, Math.max(1, tier)) - 1;
  return slot === 'weapon' ? (WEAPON_NAMES[heroClass][index] ?? 'Ginklas') : (SLOT_NAMES[slot][index] ?? GEAR_SLOT_NAMES[slot]);
};
/** Display name of an owned piece: its unique name, else tier/class. */
export const gearPieceName = (piece: GearPiece, heroClass: SkillClass): string =>
  piece.name ?? gearName(piece.slot, piece.tier, heroClass);
export const gearRarity = (tier: number): GearRarity =>
  TIER_RARITY[Math.min(GEAR_MAX_TIER, Math.max(1, tier)) - 1] ?? 'common';
export const gearUnlockLevel = (slot: GearSlotId, tier: number): number =>
  Math.max(GEAR_SLOT_UNLOCK[slot], GEAR_TIER_UNLOCK_LEVELS[Math.min(GEAR_MAX_TIER, Math.max(1, tier)) - 1] ?? 1);
export const gearPrice = (slot: GearSlotId, tier: number): number =>
  Math.round(SLOT_BASE[slot].price * (TIER_PRICE[Math.min(GEAR_MAX_TIER, Math.max(1, tier)) - 1] ?? 1));
export const gearSellValue = (piece: GearPiece): number =>
  Math.round(gearPrice(piece.slot, piece.tier) * 0.4) + piece.upgrade * 5;

export const gearPieceStats = (piece: GearPiece): GearStats => {
  const base = SLOT_BASE[piece.slot];
  const power = (TIER_POWER[Math.min(GEAR_MAX_TIER, Math.max(1, piece.tier)) - 1] ?? 1)
    * (1 + Math.min(GEAR_MAX_UPGRADE, Math.max(0, piece.upgrade)) * 0.08);
  return {
    damage: Math.round(base.damage * power),
    maxHp: Math.round(base.maxHp * power),
    armor: Math.round(base.armor * power * 10) / 10,
    critChance: Math.round(base.critChance * power * 1000) / 1000,
    moveSpeedPct: Math.round(base.moveSpeedPct * power * 1000) / 1000,
  };
};

export const gearTotals = (state: GearState): GearStats => {
  const totals: GearStats = { damage: 0, maxHp: 0, armor: 0, critChance: 0, moveSpeedPct: 0 };
  for (const slot of GEAR_SLOTS) {
    const piece = equippedPiece(state, slot);
    if (!piece) continue;
    const stats = gearPieceStats(piece);
    totals.damage += stats.damage;
    totals.maxHp += stats.maxHp;
    totals.armor += stats.armor;
    totals.critChance += stats.critChance;
    totals.moveSpeedPct += stats.moveSpeedPct;
  }
  totals.armor = Math.round(totals.armor * 10) / 10;
  return totals;
};

/** Rough single number so the player sees the hero getting stronger. */
export const gearPower = (stats: GearStats): number =>
  Math.round(stats.damage * 4 + stats.maxHp + stats.armor * 12 + stats.critChance * 400 + stats.moveSpeedPct * 300);

export const equippedPiece = (state: GearState, slot: GearSlotId): GearPiece | null =>
  state.owned.find((piece) => piece.id === state.equipped[slot]) ?? null;
export const pieceById = (state: GearState, id: string): GearPiece | null =>
  state.owned.find((piece) => piece.id === id) ?? null;
export const ownsTier = (state: GearState, slot: GearSlotId, tier: number): boolean =>
  state.owned.some((piece) => piece.slot === slot && piece.tier >= tier && !piece.id.startsWith('set-') && piece.id !== MOTH_HEART_ID);

/** Highest tier the hero may buy right now (0 = slot still locked). */
export const bestTierForLevel = (slot: GearSlotId, level: number): number => {
  let best = 0;
  for (let tier = 1; tier <= GEAR_MAX_TIER; tier += 1) {
    if (level >= gearUnlockLevel(slot, tier)) best = tier;
  }
  return best;
};

export interface ShopOffer {
  slot: GearSlotId;
  tier: number;
  unlockLevel: number;
  locked: boolean;
  owned: boolean;
  price: number;
  /** Next tier after this offer, for the "what unlocks next" line. */
  nextTier: number | null;
  nextUnlockLevel: number | null;
}
/** One row per slot: best buyable tier, or the locked first tier. */
export const shopOffers = (state: GearState, level: number, maxTier: number = GEAR_MAX_TIER): ShopOffer[] =>
  GEAR_SLOTS.map((slot) => {
    const best = Math.min(maxTier, bestTierForLevel(slot, level));
    const tier = Math.max(1, best);
    const nextTier = tier < maxTier ? tier + 1 : null;
    return {
      slot,
      tier,
      unlockLevel: gearUnlockLevel(slot, tier),
      locked: best === 0,
      owned: ownsTier(state, slot, tier),
      price: gearPrice(slot, tier),
      nextTier,
      nextUnlockLevel: nextTier ? gearUnlockLevel(slot, nextTier) : null,
    };
  });

export type BuyResult =
  | { ok: true; piece: GearPiece }
  | { ok: false; reason: 'locked' | 'owned' | 'gold' };
export const buyGear = (
  state: GearState, slot: GearSlotId, tier: number, level: number, gold: number,
): BuyResult => {
  if (level < gearUnlockLevel(slot, tier)) return { ok: false, reason: 'locked' };
  if (ownsTier(state, slot, tier)) return { ok: false, reason: 'owned' };
  if (gold < gearPrice(slot, tier)) return { ok: false, reason: 'gold' };
  const piece: GearPiece = { id: `${slot}-t${tier}`, slot, tier, upgrade: 0 };
  state.owned.push(piece);
  return { ok: true, piece };
};

export const equipGear = (state: GearState, pieceId: string): boolean => {
  const piece = pieceById(state, pieceId);
  if (!piece || piece.stored) return false;
  state.equipped[piece.slot] = piece.id;
  return true;
};
export const unequipGear = (state: GearState, slot: GearSlotId): boolean => {
  if (!state.equipped[slot]) return false;
  state.equipped[slot] = null;
  return true;
};
export const sellGear = (state: GearState, pieceId: string): number => {
  const piece = pieceById(state, pieceId);
  if (!piece || piece.stored || piece.id === MOTH_HEART_ID || state.equipped[piece.slot] === piece.id) return 0;
  state.owned = state.owned.filter((entry) => entry.id !== piece.id);
  return gearSellValue(piece);
};

export interface UpgradeCost { gold: number; ore: number }
export const upgradeCost = (piece: GearPiece): UpgradeCost | null => {
  if (piece.upgrade >= GEAR_MAX_UPGRADE) return null;
  const power = TIER_POWER[Math.min(GEAR_MAX_TIER, Math.max(1, piece.tier)) - 1] ?? 1;
  return {
    gold: Math.round(15 * power * (1 + piece.upgrade * 0.9)),
    ore: 1 + Math.floor(piece.upgrade / 3),
  };
};
export type UpgradeResult =
  | { ok: true; cost: UpgradeCost }
  | { ok: false; reason: 'max' | 'gold' | 'ore' | 'unknown' };
export const upgradeGear = (
  state: GearState, pieceId: string, gold: number, ore: number,
): UpgradeResult => {
  const piece = pieceById(state, pieceId);
  if (!piece) return { ok: false, reason: 'unknown' };
  const cost = upgradeCost(piece);
  if (!cost) return { ok: false, reason: 'max' };
  if (gold < cost.gold) return { ok: false, reason: 'gold' };
  if (ore < cost.ore) return { ok: false, reason: 'ore' };
  piece.upgrade += 1;
  return { ok: true, cost };
};

export const STASH_CAPACITY = 40;

export const storedPieces = (state: GearState): readonly GearPiece[] => state.owned.filter((piece) => piece.stored === true);

export const storeGear = (state: GearState, pieceId: string): boolean => {
  const piece = pieceById(state, pieceId);
  if (!piece || piece.stored || state.equipped[piece.slot] === piece.id || storedPieces(state).length >= STASH_CAPACITY) return false;
  piece.stored = true;
  return true;
};

export const takeGear = (state: GearState, pieceId: string): boolean => {
  const piece = pieceById(state, pieceId);
  if (!piece?.stored) return false;
  delete piece.stored;
  return true;
};

export const gearStatsText = (stats: GearStats): string => {
  const parts: string[] = [];
  if (stats.damage > 0) parts.push(`+${stats.damage} žala`);
  if (stats.maxHp > 0) parts.push(`+${stats.maxHp} gyvybės`);
  if (stats.armor > 0) parts.push(`+${stats.armor} šarvas`);
  if (stats.critChance > 0) parts.push(`+${Math.round(stats.critChance * 100)} % kritinis`);
  if (stats.moveSpeedPct > 0) parts.push(`+${Math.round(stats.moveSpeedPct * 100)} % greitis`);
  return parts.join(' · ') || 'Be priedų';
};

export interface GearStatDiff {
  readonly text: string;
  readonly better: boolean;
}

const DIFF_STATS: readonly { readonly key: keyof GearStats; readonly label: string; readonly percent: boolean }[] = [
  { key: 'damage', label: 'žala', percent: false },
  { key: 'maxHp', label: 'gyvybės', percent: false },
  { key: 'armor', label: 'šarvas', percent: false },
  { key: 'critChance', label: '% kritinis', percent: true },
  { key: 'moveSpeedPct', label: '% greitis', percent: true },
];

export const gearStatDiffs = (next: GearStats, current: GearStats | null): readonly GearStatDiff[] =>
  DIFF_STATS.flatMap(({ key, label, percent }) => {
    const scale = percent ? 100 : 1;
    const delta = Math.round((next[key] - (current?.[key] ?? 0)) * scale * 10) / 10;
    if (delta === 0) return [];
    return [{ text: `${delta > 0 ? '+' : '−'}${Math.abs(delta)} ${label}`, better: delta > 0 }];
  });

/**
 * Parse the gear save; when there is none yet, migrate the old quest items:
 * Dulkan's quest weapon becomes the tier-1 weapon, the woodcutters' hood the
 * tier-2 hood. Nothing the player already had is lost.
 */
export const parseGearState = (
  raw: string | null,
  legacy: { hasWeapon: boolean; weaponEquipped: boolean; hasHood: boolean },
): GearState => {
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as { owned?: unknown; equipped?: unknown };
      const state = emptyGearState();
      const seen = new Set<string>();
      if (Array.isArray(parsed.owned)) {
        for (const entry of parsed.owned) {
          if (!entry || typeof entry !== 'object') continue;
          const record = entry as Record<string, unknown>;
          const slot = record['slot'];
          if (typeof slot !== 'string' || !(GEAR_SLOTS as readonly string[]).includes(slot)) continue;
          const tier = Math.min(GEAR_MAX_TIER, Math.max(1, Math.floor(Number(record['tier']) || 1)));
          const id = typeof record['id'] === 'string' && record['id'] ? record['id'] : `${slot}-t${tier}`;
          if (seen.has(id)) continue;
          seen.add(id);
          const name = typeof record['name'] === 'string' && record['name'].trim()
            ? record['name'].trim().slice(0, 60).replace(/durklai$/, 'katana') : undefined;
          state.owned.push({
            id,
            slot: slot as GearSlotId,
            tier,
            upgrade: Math.min(GEAR_MAX_UPGRADE, Math.max(0, Math.floor(Number(record['upgrade']) || 0))),
            ...(name ? { name } : {}),
            ...(record['stored'] === true ? { stored: true } : {}),
          });
        }
      }
      if (parsed.equipped && typeof parsed.equipped === 'object') {
        const equipped = parsed.equipped as Record<string, unknown>;
        for (const slot of GEAR_SLOTS) {
          const id = equipped[slot];
          const piece = typeof id === 'string' ? pieceById(state, id) : null;
          state.equipped[slot] = piece && piece.slot === slot && !piece.stored ? piece.id : null;
        }
      }
      return state;
    } catch { /* fall through to migration */ }
  }
  const state = emptyGearState();
  if (legacy.hasWeapon) {
    state.owned.push({ id: 'weapon-t1', slot: 'weapon', tier: 1, upgrade: 0 });
    if (legacy.weaponEquipped) state.equipped.weapon = 'weapon-t1';
  }
  if (legacy.hasHood) {
    state.owned.push({ id: 'hood-t2', slot: 'hood', tier: 2, upgrade: 0 });
    state.equipped.hood = 'hood-t2';
  }
  return state;
};
