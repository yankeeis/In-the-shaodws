import { equippedPiece, pieceById } from './gear';
import type { GearPiece, GearState } from './gear';
import type { SkillClass } from './skills';

// Mini-bosses are repeatable: they come back after the hero leaves their
// sub-location, or after the 120 s respawn timer while the hero is away
// from the arena. MAIN bosses (Orunash, Gradul, Nashvei, Umbrakh) are
// killed ONCE only (Marius): afterwards only their skeleton/grave sprite
// remains in its location and the location stays walkable forever
// (bossLocationStatus in locations.ts). Quest rewards are claimed once
// through the quest system and are untouched here.
//
// First kill (per boss, tracked in its own save list so old saves that
// already defeated a boss still earn it on their next kill) grants a
// unique class weapon: Assassin daggers, Archer bow, Mage staff, at the
// gear tier of the boss's level. It is a normal GearPiece, so the bag,
// equipping, Dulkan's upgrades and selling all work on it. Repeat kills
// never duplicate the unique (even if it was sold): they give ore for
// the smith and reduced gold/XP instead.

export type EncounterBossKind =
  | 'kethtar' | 'orunash' | 'dulzigra' | 'gradul'
  | 'umgra' | 'nashvei' | 'oruzi' | 'shovei' | 'tarren';

export const ENCOUNTER_BOSS_KINDS: readonly EncounterBossKind[] = [
  'kethtar', 'orunash', 'dulzigra', 'gradul', 'umgra', 'nashvei', 'oruzi', 'shovei', 'tarren',
];

export const isEncounterBoss = (kind: string): kind is EncounterBossKind =>
  (ENCOUNTER_BOSS_KINDS as readonly string[]).includes(kind);

/** Main (zone) bosses: killed once, then only a grave remains. No global
 *  500/1000/1500 quest for them. Mini-bosses stay repeatable. */
export const MAIN_BOSS_KINDS = ['orunash', 'gradul', 'nashvei', 'shovei'] as const;
export type MainBossKind = typeof MAIN_BOSS_KINDS[number];
export const isMainBoss = (kind: string): kind is MainBossKind =>
  (MAIN_BOSS_KINDS as readonly string[]).includes(kind);
/** Distinct generated skeleton/grave sprite per main boss. */
export const bossGraveFile = (kind: MainBossKind): string =>
  `assets/boss-graves/${kind}.png`;
export const bossGraveKey = (kind: MainBossKind): string => `boss-grave-${kind}`;
/** A defeated main boss never respawns; its grave shows instead. */
export const mainBossGone = (kind: string, defeatedBosses: readonly string[]): boolean =>
  isMainBoss(kind) && defeatedBosses.includes(kind);

export interface BossRewardDef {
  kind: EncounterBossKind;
  name: string;
  mini: boolean;
  level: number;
  /** Gear tier of the unique weapon (best smith tier at the boss level). */
  tier: number;
  /** Weapon name prefix; the class noun is appended per hero class. */
  prefix: string;
}

export const BOSS_REWARDS: Record<EncounterBossKind, BossRewardDef> = {
  kethtar: { kind: 'kethtar', name: 'Kethtar', mini: true, level: 4, tier: 2, prefix: 'Kethtar ragų' },
  orunash: { kind: 'orunash', name: 'Orunash', mini: false, level: 5, tier: 3, prefix: 'Orunash žibinto' },
  dulzigra: { kind: 'dulzigra', name: 'Dulzigra', mini: true, level: 8, tier: 4, prefix: 'Dulzigra dantų' },
  gradul: { kind: 'gradul', name: 'Gradul', mini: false, level: 10, tier: 4, prefix: 'Gradul akmens' },
  umgra: { kind: 'umgra', name: 'Umgra', mini: true, level: 13, tier: 5, prefix: 'Umgra pelkės' },
  nashvei: { kind: 'nashvei', name: 'Nashvei', mini: false, level: 15, tier: 5, prefix: 'Nashvei varpo' },
  oruzi: { kind: 'oruzi', name: 'Oruzi', mini: true, level: 18, tier: 6, prefix: 'Oruzi fakelo' },
  shovei: { kind: 'shovei', name: 'Umbrakh', mini: false, level: 20, tier: 7, prefix: 'Umbrakh šešėlio' },
  tarren: { kind: 'tarren', name: 'Tarren', mini: true, level: 23, tier: 7, prefix: 'Tarren signalo' },
};

const CLASS_WEAPON_NOUN: Record<SkillClass, string> = {
  assassin: 'katana',
  archer: 'lankas',
  mage: 'lazda',
};

/** Distinct weapon name for the hero's current class. */
export const bossWeaponName = (kind: EncounterBossKind, heroClass: SkillClass): string =>
  `${BOSS_REWARDS[kind].prefix} ${CLASS_WEAPON_NOUN[heroClass]}`;

export const bossWeaponId = (kind: EncounterBossKind): string => `boss-${kind}-weapon`;

/** Ore a repeat kill drops (smith upgrade material); mini < main. */
export const repeatBossOre = (kind: EncounterBossKind): number =>
  BOSS_REWARDS[kind].mini ? 2 : 3;

/** Repeat kills pay a quarter of the first kill's gold/XP. */
export const REPEAT_BOSS_REWARD_FRACTION = 0.25;
export const repeatBossAmount = (amount: number): number =>
  Math.max(1, Math.round(amount * REPEAT_BOSS_REWARD_FRACTION));

export type BossRewardResult =
  | { type: 'unique'; piece: GearPiece; name: string; ore: 0 }
  | { type: 'repeat'; ore: number }
  | { type: 'bag-full'; ore: number };

/**
 * Grant the boss-kill reward, mutating gear + claimed list like buyGear.
 * The unique is claimed once per boss ever; a full bag defers it (the
 * claimed list is not touched, so a later kill after freeing space
 * still grants it) and pays the repeat ore meanwhile.
 */
export const grantBossReward = (
  gear: GearState,
  claimed: string[],
  kind: EncounterBossKind,
  heroClass: SkillClass,
  bagFull: boolean,
): BossRewardResult => {
  const id = bossWeaponId(kind);
  if (claimed.includes(kind) || pieceById(gear, id)) {
    if (!claimed.includes(kind)) claimed.push(kind); // repair a lost list
    return { type: 'repeat', ore: repeatBossOre(kind) };
  }
  if (bagFull) return { type: 'bag-full', ore: repeatBossOre(kind) };
  const def = BOSS_REWARDS[kind];
  const name = bossWeaponName(kind, heroClass);
  const piece: GearPiece = { id, slot: 'weapon', tier: def.tier, upgrade: 0, name };
  gear.owned.push(piece);
  claimed.push(kind);
  const current = equippedPiece(gear, 'weapon');
  if (!current || current.tier < def.tier) gear.equipped.weapon = id;
  return { type: 'unique', piece, name, ore: 0 };
};

/** Claimed-unique list from its own save key; old saves have none. */
export const parseClaimedBossRewards = (raw: string | null): EncounterBossKind[] => {
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter(
      (value): value is EncounterBossKind => typeof value === 'string' && isEncounterBoss(value),
    ))];
  } catch { return []; }
};

// --- Respawn ---------------------------------------------------------------

/** Within this distance (about a phone screen) the boss never reappears. */
export const BOSS_NEARBY_PX = 260;

export interface BossRespawnInput {
  now: number;
  /** When the 120 s timer completes (kill time + BOSS_RESPAWN_MS). */
  respawnAt: number;
  heroX: number;
  homeX: number;
  arenaFromX: number;
  arenaToX: number;
  heroLocationId: string;
  bossLocationId: string;
}

/**
 * A defeated boss is back when the hero has left its sub-location
 * (walking or travelling out and re-entering finds it alive again), or
 * when the 120 s timer has elapsed while the hero is away from the
 * arena. Standing in/near the arena blocks both, so the boss never
 * materialises next to the hero — walk out, or wait away from it.
 */
export const bossRespawnReady = (input: BossRespawnInput): boolean => {
  const inArena = input.heroX >= input.arenaFromX && input.heroX <= input.arenaToX;
  if (inArena || Math.abs(input.heroX - input.homeX) <= BOSS_NEARBY_PX) return false;
  if (input.heroLocationId !== input.bossLocationId) return true;
  return input.now >= input.respawnAt;
};
