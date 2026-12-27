import { ENEMY_TYPES, balance } from './balance';
import type { EnemyType, SkillBalance } from './balance';
import { ALL_TALENTS, GEAR_SLOTS, MATERIAL_IDS, QUESTS, RARITIES, recipeById, starterWeapon, talentById, weaponKindForClass } from './items';
import type { GearItem, GearSlot, MaterialId, Rarity, TalentId, WeaponKind } from './items';

export type QuestStatus = 'available' | 'active' | 'done';
export type HeroClass = 'assassin' | 'mage' | 'archer';
export type TabId = 'hero' | 'bag' | 'talents' | 'monsters';

export interface PlayerState {
  level: number;
  xp: number;
  hp: number;
  gold: number;
  ore: number;
  wood: number;
  leather: number;
  bone: number;
  essence: number;
  kills: number;
  killsByType: Record<EnemyType, number>;
  gathered: number;
  crafted: number;
  heroX: number;
  autoMode: boolean;
  goalRewarded: boolean;
  bossDefeated: boolean;
  boss2Defeated: boolean;
  boss3Defeated: boolean;
  inventory: GearItem[];
  stash: GearItem[];
  equipped: Record<GearSlot, GearItem | null>;
  healthPotions: number;
  powerPotions: number;
  powerHits: number;
  talentPoints: number;
  talents: Record<TalentId, number>;
  pinnedRecipeId: string | null;
  questStatus: Record<string, QuestStatus>;
  questBaseline: Record<string, number>;
  lastSeenAt: number;
  heroClass: HeroClass;
}

export interface SaveDataV2 extends PlayerState {
  readonly version: 3;
  readonly savedAt: number;
}

export const SAVE_KEY = 'in-the-shadows-save-v1';
export const SAVE_BACKUP_KEY = 'in-the-shadows-save-corrupt-backup';
export const SAVE_VERSION = 3;

export const emptyTalents = (): Record<TalentId, number> => {
  const talents = {} as Record<TalentId, number>;
  for (const talent of ALL_TALENTS) talents[talent.id] = 0;
  return talents;
};

export const emptyEquipped = (heroClass: HeroClass = 'assassin'): Record<GearSlot, GearItem | null> => ({
  weapon: starterWeapon(heroClass),
  helmet: null,
  armor: null,
  boots: null,
  amulet: null,
});

const emptyQuestStatus = (): Record<string, QuestStatus> => {
  const status: Record<string, QuestStatus> = {};
  for (const quest of QUESTS) status[quest.id] = 'available';
  return status;
};

export const maxHpForLevel = (level: number): number =>
  balance.hero.baseMaxHp + (Math.max(1, level) - 1) * balance.hero.hpPerLevel;

export const damageForLevel = (level: number): number =>
  balance.hero.baseDamage + (Math.max(1, level) - 1) * balance.hero.damagePerLevel;

export const xpNeededForLevel = (level: number): number =>
  55 + (Math.max(1, level) - 1) * 48 + Math.floor(Math.pow(Math.max(1, level) - 1, 1.6) * 6);

export interface DerivedStats {
  readonly maxHp: number;
  readonly damage: number;
  readonly armor: number;
  readonly critChance: number;
  readonly critMultiplier: number;
  readonly attackCooldownMs: number;
  readonly dodgeCooldownMs: number;
  readonly regenPerSecond: number;
  readonly goldBonus: number;
  readonly xpBonus: number;
  readonly lootBonus: number;
  readonly skillBonus: number;
  readonly rangedBonus: number;
  readonly slowBonusMs: number;
  readonly potionHealFraction: number;
}

export const talentRank = (player: PlayerState, id: TalentId): number => player.talents[id] ?? 0;

export const derivedStats = (player: PlayerState): DerivedStats => {
  let gearDamage = 0;
  let gearHp = 0;
  let gearArmor = 0;
  let gearCrit = 0;
  for (const slot of GEAR_SLOTS) {
    const item = player.equipped[slot];
    if (!item) continue;
    gearDamage += item.damage;
    gearHp += item.maxHp;
    gearArmor += item.armor;
    gearCrit += item.critChance;
  }
  const rank = (id: TalentId): number => talentRank(player, id);
  const mods = balance.classMods[player.heroClass];
  const damagePercent =
    rank('edge') * 0.06 + rank('heavy-blade') * 0.08 + rank('shadow-strike') * 0.2 +
    rank('keen-eye') * 0.06 + rank('storm-arrows') * 0.2 +
    rank('arcane-power') * 0.06 + rank('meteor-lord') * 0.2;
  const hpPercent =
    (rank('vitality') + rank('forest-heart') + rank('sage-vitality')) * 0.08 +
    (rank('stone-heart') + rank('phoenix-feather') + rank('archmage-heart')) * 0.2;
  const speedRanks = rank('swift-hands') + rank('swift-draw') + rank('quick-cast');
  return {
    maxHp: Math.round((maxHpForLevel(player.level) + gearHp) * (1 + hpPercent) * mods.maxHp),
    damage: Math.round((damageForLevel(player.level) + gearDamage) * (1 + damagePercent) * mods.damage),
    armor:
      gearArmor +
      (rank('iron-skin') + rank('light-step') + rank('mana-shield')) * 4 +
      (rank('stone-heart') + rank('phoenix-feather') + rank('archmage-heart')) * 12,
    critChance: Math.min(
      0.75,
      balance.hero.critChance + mods.critChance + gearCrit +
        rank('executioner') * 0.05 + rank('shadow-strike') * 0.08 +
        rank('deadeye') * 0.06 + rank('frost-mastery') * 0.05,
    ),
    critMultiplier: balance.hero.critMultiplier + (rank('executioner') + rank('deadeye')) * 0.25,
    attackCooldownMs: Math.round(balance.hero.attackCooldownMs * mods.attackCooldown * (1 - speedRanks * 0.07)),
    dodgeCooldownMs: Math.round(balance.hero.dodgeCooldownMs * (1 - speedRanks * 0.08)),
    regenPerSecond: balance.hero.regenPerSecond + (rank('second-wind') + rank('wind-runner') + rank('arcane-regen')) * 2.5,
    goldBonus: (rank('greed') + rank('scavenger') + rank('greed-mage')) * 0.12,
    xpBonus: (rank('hunter') + rank('tracker') + rank('essence-hunter')) * 0.1,
    lootBonus: (rank('hunter') + rank('tracker') + rank('essence-hunter')) * 0.05,
    skillBonus: (rank('shadow-strike') + rank('storm-arrows') + rank('meteor-lord')) * 0.25,
    rangedBonus: (rank('piercing-mastery') + rank('ember-heart')) * 0.1,
    slowBonusMs: rank('frost-mastery') * 700,
    potionHealFraction: 0.45 + (rank('alchemist') + rank('quiver-master') + rank('potion-sage')) * 0.3,
  };
};

export const ensureClassWeapon = (player: PlayerState): void => {
  const kind = weaponKindForClass(player.heroClass);
  const weapon = player.equipped.weapon;
  if (!weapon) {
    player.equipped.weapon = starterWeapon(player.heroClass);
    return;
  }
  if ((weapon.kind ?? 'sword') !== kind) {
    player.equipped.weapon = { ...weapon, kind };
  }
};

export const emptyKillsByType = (): Record<EnemyType, number> => {
  const kills = {} as Record<EnemyType, number>;
  for (const type of ENEMY_TYPES) kills[type] = 0;
  return kills;
};

export const createPlayer = (heroX: number): PlayerState => {
  const player: PlayerState = {
    level: 1,
    xp: 0,
    hp: maxHpForLevel(1),
    gold: 0,
    ore: 0,
    wood: 0,
    leather: 0,
    bone: 0,
    essence: 0,
    kills: 0,
    killsByType: emptyKillsByType(),
    gathered: 0,
    crafted: 0,
    heroX,
    autoMode: false,
    goalRewarded: false,
    bossDefeated: false,
    boss2Defeated: false,
    boss3Defeated: false,
    inventory: [],
    stash: [],
    equipped: emptyEquipped(),
    healthPotions: 2,
    powerPotions: 0,
    powerHits: 0,
    talentPoints: 0,
    talents: emptyTalents(),
    pinnedRecipeId: null,
    questStatus: emptyQuestStatus(),
    questBaseline: {},
    lastSeenAt: 0,
    heroClass: 'assassin',
  };
  player.hp = derivedStats(player).maxHp;
  return player;
};

export const gainXp = (player: PlayerState, amount: number): number => {
  let levelsGained = 0;
  player.xp += Math.max(0, Math.floor(amount));
  while (player.xp >= xpNeededForLevel(player.level)) {
    player.xp -= xpNeededForLevel(player.level);
    player.level += 1;
    levelsGained += 1;
    player.talentPoints += 1;
    const maxHp = derivedStats(player).maxHp;
    player.hp = Math.min(maxHp, player.hp + Math.floor(maxHp * 0.5));
  }
  return levelsGained;
};

export interface DamageRoll {
  readonly amount: number;
  readonly crit: boolean;
}

export const rollDamage = (level: number, multiplier: number, rng: () => number): DamageRoll => {
  const crit = rng() < balance.hero.critChance;
  const variance = 0.88 + rng() * 0.24;
  const raw = damageForLevel(level) * multiplier * variance * (crit ? balance.hero.critMultiplier : 1);
  return { amount: Math.max(1, Math.round(raw)), crit };
};

export const rollDamageForPlayer = (player: PlayerState, multiplier: number, rng: () => number): DamageRoll => {
  const stats = derivedStats(player);
  const crit = rng() < stats.critChance;
  const variance = 0.88 + rng() * 0.24;
  const power = player.powerHits > 0 ? 1.3 : 1;
  const raw = stats.damage * multiplier * variance * power * (crit ? stats.critMultiplier : 1);
  return { amount: Math.max(1, Math.round(raw)), crit };
};

export const reducedDamage = (player: PlayerState, amount: number): number => {
  const armor = derivedStats(player).armor;
  return Math.max(1, Math.round((amount * 100) / (100 + armor)));
};

export const rollGold = (type: EnemyType, rng: () => number): number => {
  const enemy = balance.enemies[type];
  return enemy.goldMin + Math.floor(rng() * (enemy.goldMax - enemy.goldMin + 1));
};

export const skillUnlocked = (skill: SkillBalance, level: number): boolean => level >= skill.unlockLevel;

export type ContextAction = 'attack' | 'mine' | 'chop' | 'talk' | 'enter';

export interface ContextNear {
  readonly enemy: boolean;
  readonly ore: boolean;
  readonly wood: boolean;
  readonly npc: boolean;
  readonly door: boolean;
}

export const contextualAction = (near: ContextNear): ContextAction => {
  if (near.enemy) return 'attack';
  if (near.door) return 'enter';
  if (near.npc) return 'talk';
  if (near.ore) return 'mine';
  if (near.wood) return 'chop';
  return 'attack';
};

export type AutoCandidateKind = 'enemy' | 'ore' | 'wood';

export interface AutoCandidate {
  readonly id: string;
  readonly kind: AutoCandidateKind;
  readonly x: number;
  readonly alive: boolean;
}

export const pickAutoTarget = (
  heroX: number,
  candidates: readonly AutoCandidate[],
  enemySeekRange: number,
  resourceSeekRange: number,
): AutoCandidate | null => {
  let best: AutoCandidate | null = null;
  let bestScore = Number.POSITIVE_INFINITY;
  for (const candidate of candidates) {
    if (!candidate.alive) continue;
    const distance = Math.abs(candidate.x - heroX);
    const limit = candidate.kind === 'enemy' ? enemySeekRange : resourceSeekRange;
    if (distance > limit) continue;
    const score = candidate.kind === 'enemy' ? distance : distance + 260;
    if (score < bestScore) {
      bestScore = score;
      best = candidate;
    }
  }
  return best;
};

export class DoubleTapTracker {
  private lastDirection = 0;
  private lastAt = -10000;

  tap(direction: number, now: number, windowMs = 320): boolean {
    const isDouble = direction !== 0 && direction === this.lastDirection && now - this.lastAt <= windowMs;
    this.lastDirection = direction;
    this.lastAt = now;
    return isDouble;
  }
}

export const unlockedTabs = (player: PlayerState): TabId[] => {
  const tabs: TabId[] = ['hero'];
  if (player.kills >= 1 || player.inventory.length > 0 || player.stash.length > 0) tabs.push('bag');
  if (player.level >= 2 || player.talentPoints > 0) tabs.push('talents');
  if (player.kills >= 1) tabs.push('monsters');
  return tabs;
};

export const serializeSave = (player: PlayerState, now: number): string => {
  const data: SaveDataV2 = { ...player, lastSeenAt: player.lastSeenAt > 0 ? player.lastSeenAt : now, version: SAVE_VERSION, savedAt: now };
  return JSON.stringify(data);
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const readNumber = (record: Record<string, unknown>, key: string, fallback: number, min: number, max: number): number => {
  const value = record[key];
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
};

const readBoolean = (record: Record<string, unknown>, key: string, fallback: boolean): boolean => {
  const value = record[key];
  return typeof value === 'boolean' ? value : fallback;
};

const clampInt = (value: unknown, fallback: number, min: number, max: number): number => {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.floor(Math.min(max, Math.max(min, value)));
};

const parseGearItem = (value: unknown): GearItem | null => {
  if (!isRecord(value)) return null;
  const id = value['id'];
  const slot = value['slot'];
  const rarity = value['rarity'];
  if (typeof id !== 'string' || id.length === 0 || id.length > 80) return null;
  if (typeof slot !== 'string' || !(GEAR_SLOTS as readonly string[]).includes(slot)) return null;
  if (typeof rarity !== 'string' || !(RARITIES as readonly string[]).includes(rarity)) return null;
  const kindRaw = value['kind'];
  const kind: WeaponKind | undefined =
    kindRaw === 'bow' || kindRaw === 'staff' || kindRaw === 'sword' ? kindRaw : undefined;
  return {
    id,
    slot: slot as GearSlot,
    ...(slot === 'weapon' ? { kind: kind ?? 'sword' } : {}),
    rarity: rarity as Rarity,
    itemLevel: clampInt(value['itemLevel'], 1, 1, 999),
    damage: clampInt(value['damage'], 0, 0, 100000),
    maxHp: clampInt(value['maxHp'], 0, 0, 1000000),
    armor: clampInt(value['armor'], 0, 0, 100000),
    critChance:
      typeof value['critChance'] === 'number' && Number.isFinite(value['critChance'])
        ? Math.min(0.5, Math.max(0, value['critChance']))
        : 0,
    sellValue: clampInt(value['sellValue'], 1, 0, 1000000),
  };
};

const parseGearList = (value: unknown, capacity: number): GearItem[] => {
  if (!Array.isArray(value)) return [];
  const items: GearItem[] = [];
  const seen = new Set<string>();
  for (const entry of value) {
    const item = parseGearItem(entry);
    if (!item || seen.has(item.id)) continue;
    seen.add(item.id);
    items.push(item);
    if (items.length >= capacity) break;
  }
  return items;
};

const parseEquipped = (value: unknown): Record<GearSlot, GearItem | null> => {
  const equipped = emptyEquipped();
  if (!isRecord(value)) return equipped;
  for (const slot of GEAR_SLOTS) {
    const raw = value[slot];
    if (raw === null) {
      equipped[slot] = null;
      continue;
    }
    const item = parseGearItem(raw);
    if (item && item.slot === slot) equipped[slot] = item;
  }
  return equipped;
};

export type SaveStatus = 'ok' | 'empty' | 'corrupt';

export interface ParsedSave {
  readonly status: SaveStatus;
  readonly player: PlayerState | null;
  readonly savedAt: number;
  readonly migratedFrom: number | null;
}

export const parseSaveDetailed = (raw: string | null, defaultHeroX: number): ParsedSave => {
  if (raw === null || raw.trim() === '') return { status: 'empty', player: null, savedAt: 0, migratedFrom: null };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    return { status: 'corrupt', player: null, savedAt: 0, migratedFrom: null };
  }
  if (!isRecord(parsed)) return { status: 'corrupt', player: null, savedAt: 0, migratedFrom: null };
  const version = parsed['version'];
  if (version !== 0 && version !== 1 && version !== 2 && version !== 3) {
    return { status: 'corrupt', player: null, savedAt: 0, migratedFrom: null };
  }
  const level = Math.floor(readNumber(parsed, 'level', 1, 1, 999));
  const talents = emptyTalents();
  const rawTalents = parsed['talents'];
  if (isRecord(rawTalents)) {
    for (const talent of ALL_TALENTS) {
      talents[talent.id] = clampInt(rawTalents[talent.id], 0, 0, talent.maxRank);
    }
  }
  const spentTalents = ALL_TALENTS.reduce((sum, talent) => sum + (talents[talent.id] ?? 0), 0);
  const questStatus = emptyQuestStatus();
  const rawQuestStatus = parsed['questStatus'];
  if (isRecord(rawQuestStatus)) {
    for (const quest of QUESTS) {
      const value = rawQuestStatus[quest.id];
      if (value === 'available' || value === 'active' || value === 'done') questStatus[quest.id] = value;
    }
  }
  const questBaseline: Record<string, number> = {};
  const rawBaseline = parsed['questBaseline'];
  if (isRecord(rawBaseline)) {
    for (const quest of QUESTS) {
      const value = rawBaseline[quest.id];
      if (typeof value === 'number' && Number.isFinite(value)) {
        questBaseline[quest.id] = Math.floor(Math.min(100000000, Math.max(0, value)));
      }
    }
  }
  const killsByType: Record<EnemyType, number> = emptyKillsByType();
  const rawKills = parsed['killsByType'];
  if (isRecord(rawKills)) {
    for (const type of Object.keys(killsByType) as EnemyType[]) {
      killsByType[type] = clampInt(rawKills[type], 0, 0, 100000000);
    }
  }
  const pinnedRaw = parsed['pinnedRecipeId'];
  const savedAt = clampInt(parsed['savedAt'], 0, 0, Number.MAX_SAFE_INTEGER);
  const lastSeenRaw = clampInt(parsed['lastSeenAt'], 0, 0, Number.MAX_SAFE_INTEGER);
  const player: PlayerState = {
    level,
    xp: Math.floor(readNumber(parsed, 'xp', 0, 0, 100000000)),
    hp: 1,
    gold: Math.floor(readNumber(parsed, 'gold', 0, 0, 100000000)),
    ore: Math.floor(readNumber(parsed, 'ore', 0, 0, 100000000)),
    wood: Math.floor(readNumber(parsed, 'wood', 0, 0, 100000000)),
    leather: Math.floor(readNumber(parsed, 'leather', 0, 0, 100000000)),
    bone: Math.floor(readNumber(parsed, 'bone', 0, 0, 100000000)),
    essence: Math.floor(readNumber(parsed, 'essence', 0, 0, 100000000)),
    kills: Math.floor(readNumber(parsed, 'kills', 0, 0, 100000000)),
    killsByType,
    gathered: Math.floor(readNumber(parsed, 'gathered', 0, 0, 100000000)),
    crafted: Math.floor(readNumber(parsed, 'crafted', 0, 0, 100000000)),
    heroX: readNumber(parsed, 'heroX', defaultHeroX, 60, balance.zoneWidth - 60),
    autoMode: readBoolean(parsed, 'autoMode', false),
    goalRewarded: readBoolean(parsed, 'goalRewarded', false),
    bossDefeated: readBoolean(parsed, 'bossDefeated', false),
    boss2Defeated: readBoolean(parsed, 'boss2Defeated', false),
    boss3Defeated: readBoolean(parsed, 'boss3Defeated', false),
    inventory: parseGearList(parsed['inventory'], 30),
    stash: parseGearList(parsed['stash'], 60),
    equipped: parseEquipped(parsed['equipped']),
    healthPotions: clampInt(parsed['healthPotions'], version >= 2 ? 0 : 2, 0, 9999),
    powerPotions: clampInt(parsed['powerPotions'], 0, 0, 9999),
    powerHits: clampInt(parsed['powerHits'], 0, 0, 9999),
    talentPoints:
      version >= 2
        ? clampInt(parsed['talentPoints'], 0, 0, 9999)
        : Math.max(0, level - 1 - spentTalents),
    talents,
    pinnedRecipeId: typeof pinnedRaw === 'string' && recipeById(pinnedRaw) ? pinnedRaw : null,
    questStatus,
    questBaseline,
    lastSeenAt: lastSeenRaw > 0 ? lastSeenRaw : savedAt,
    heroClass:
      parsed['heroClass'] === 'mage' || parsed['heroClass'] === 'archer' ? parsed['heroClass'] : 'assassin',
  };
  ensureClassWeapon(player);
  const maxHp = derivedStats(player).maxHp;
  player.hp = readNumber(parsed, 'hp', maxHp, 1, maxHp);
  return { status: 'ok', player, savedAt, migratedFrom: version === SAVE_VERSION ? null : version };
};

export const parseSave = (raw: string, defaultHeroX: number): PlayerState | null =>
  parseSaveDetailed(raw, defaultHeroX).player;

export const goalProgress = (player: PlayerState): { readonly done: number; readonly total: number; readonly complete: boolean } => ({
  done: Math.min(player.kills, balance.goalKills),
  total: balance.goalKills,
  complete: player.kills >= balance.goalKills,
});

export const materialCount = (player: PlayerState, material: MaterialId): number => player[material];

export const addMaterial = (player: PlayerState, material: MaterialId, amount: number): void => {
  player[material] = Math.max(0, player[material] + Math.floor(amount));
};

export const allMaterials = (player: PlayerState): readonly { readonly id: MaterialId; readonly count: number }[] =>
  MATERIAL_IDS.map((id) => ({ id, count: player[id] }));

export const isTalentId = (value: string): value is TalentId => talentById(value) !== null;
