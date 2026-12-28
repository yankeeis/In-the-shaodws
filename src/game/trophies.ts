import { GEAR_SLOT_UNLOCK, gearPrice, ownsTier } from './gear';
import type { GearPiece, GearSlotId, GearState } from './gear';

export const MANUAL_BOSSES: ReadonlySet<string> = new Set<string>();

export const TROPHY_TIERS = [4, 5, 6, 7] as const;
export type TrophyTier = (typeof TROPHY_TIERS)[number];
export type Trophies = Readonly<Record<TrophyTier, number>>;

export const TROPHY_NAMES: Readonly<Record<TrophyTier, string>> = {
  4: 'Miško trofėjus', 5: 'Šachtos trofėjus', 6: 'Pelkės trofėjus', 7: 'Lempos trofėjus',
};
export const TROPHY_ICONS: Readonly<Record<TrophyTier, string>> = {
  4: 'antler', 5: 'crystal', 6: 'black-pearl', 7: 'essence',
};

interface TrophyDrop { readonly tier: TrophyTier; readonly count: number }
const DROPS: Readonly<Record<string, TrophyDrop>> = {
  kethtar: { tier: 4, count: 1 },
  orunash: { tier: 4, count: 2 },
  dulzigra: { tier: 5, count: 1 },
  gradul: { tier: 5, count: 3 },
  umgra: { tier: 6, count: 1 },
  nashvei: { tier: 6, count: 3 },
  oruzi: { tier: 6, count: 1 },
  shovei: { tier: 7, count: 2 },
  tarren: { tier: 7, count: 1 },
};

export const FORGE_PRICE_SHARE = 0.35;
export const SMITH_MAX_TIER: Readonly<Record<string, number>> = { Dulkan: 4, Duloru: 7 };

export const emptyTrophies = (): Trophies => ({ 4: 0, 5: 0, 6: 0, 7: 0 });
export const trophyDrop = (kind: string): TrophyDrop | null => DROPS[kind] ?? null;
export const trophyLabel = ({ tier, count }: TrophyDrop): string =>
  count > 1 ? `${TROPHY_NAMES[tier]} ×${count}` : TROPHY_NAMES[tier];

export const addTrophies = (trophies: Trophies, kind: string): Trophies => {
  const drop = trophyDrop(kind);
  return drop ? { ...trophies, [drop.tier]: trophies[drop.tier] + drop.count } : trophies;
};

export const parseTrophies = (raw: string | null, defeated: readonly string[]): Trophies => {
  if (raw === null) return defeated.reduce(addTrophies, emptyTrophies());
  try {
    const parsed: unknown = JSON.parse(raw);
    const record = typeof parsed === 'object' && parsed !== null ? parsed as Readonly<Record<string, unknown>> : {};
    const count = (tier: TrophyTier): number => {
      const value = Math.floor(Number(record[tier]));
      return Number.isFinite(value) && value > 0 ? value : 0;
    };
    return { 4: count(4), 5: count(5), 6: count(6), 7: count(7) };
  } catch {
    return emptyTrophies();
  }
};

export const forgePrice = (slot: GearSlotId, tier: TrophyTier): number =>
  Math.round(gearPrice(slot, tier) * FORGE_PRICE_SHARE);

export type ForgeResult =
  | { readonly ok: true; readonly piece: GearPiece; readonly trophies: Trophies }
  | { readonly ok: false; readonly reason: 'locked' | 'owned' | 'trophy' | 'gold' };

export const forgeGear = (
  gear: GearState, trophies: Trophies, slot: GearSlotId, tier: TrophyTier, level: number, gold: number, price: number,
): ForgeResult => {
  if (level < GEAR_SLOT_UNLOCK[slot]) return { ok: false, reason: 'locked' };
  if (ownsTier(gear, slot, tier)) return { ok: false, reason: 'owned' };
  if (trophies[tier] < 1) return { ok: false, reason: 'trophy' };
  if (gold < price) return { ok: false, reason: 'gold' };
  const piece: GearPiece = { id: `${slot}-t${tier}`, slot, tier, upgrade: 0 };
  gear.owned.push(piece);
  return { ok: true, piece, trophies: { ...trophies, [tier]: trophies[tier] - 1 } };
};
