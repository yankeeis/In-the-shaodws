import type { BossId, EnemyType, HeroClassId } from './balance';

export type GearSlot = 'weapon' | 'helmet' | 'armor' | 'boots' | 'amulet';
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';
export type MaterialId = 'ore' | 'wood' | 'leather' | 'bone' | 'essence';
export type ResourceId = MaterialId | 'gold';

export const GEAR_SLOTS: readonly GearSlot[] = ['weapon', 'helmet', 'armor', 'boots', 'amulet'];
export const RARITIES: readonly Rarity[] = ['common', 'rare', 'epic', 'legendary'];
export const MATERIAL_IDS: readonly MaterialId[] = ['ore', 'wood', 'leather', 'bone', 'essence'];

export type WeaponKind = 'sword' | 'bow' | 'staff';
export const weaponKindForClass = (heroClass: HeroClassId): WeaponKind =>
  heroClass === 'archer' ? 'bow' : heroClass === 'mage' ? 'staff' : 'sword';

export interface GearItem {
  readonly id: string;
  readonly slot: GearSlot;
  readonly kind?: WeaponKind;
  readonly rarity: Rarity;
  readonly itemLevel: number;
  readonly damage: number;
  readonly maxHp: number;
  readonly armor: number;
  readonly critChance: number;
  readonly sellValue: number;
}

export const RARITY_POWER: Readonly<Record<Rarity, number>> = {
  common: 1,
  rare: 1.55,
  epic: 2.35,
  legendary: 3.5,
};

export const RARITY_COLOR: Readonly<Record<Rarity, string>> = {
  common: '#c9bce0',
  rare: '#5aa7e8',
  epic: '#b06ee8',
  legendary: '#F2BF4C',
};

const SLOT_BASE: Readonly<Record<GearSlot, { readonly damage: number; readonly maxHp: number; readonly armor: number; readonly critChance: number }>> = {
  weapon: { damage: 6, maxHp: 0, armor: 0, critChance: 0.01 },
  helmet: { damage: 0, maxHp: 14, armor: 2, critChance: 0 },
  armor: { damage: 0, maxHp: 26, armor: 5, critChance: 0 },
  boots: { damage: 1, maxHp: 10, armor: 2, critChance: 0.01 },
  amulet: { damage: 3, maxHp: 8, armor: 0, critChance: 0.03 },
};

export const makeGear = (id: string, slot: GearSlot, rarity: Rarity, itemLevel: number, kind?: WeaponKind): GearItem => {
  const level = Math.max(1, Math.floor(itemLevel));
  const power = RARITY_POWER[rarity] * (1 + (level - 1) * 0.32);
  const base = SLOT_BASE[slot];
  return {
    id,
    slot,
    ...(slot === 'weapon' ? { kind: kind ?? 'sword' } : {}),
    rarity,
    itemLevel: level,
    damage: Math.round(base.damage * power),
    maxHp: Math.round(base.maxHp * power),
    armor: Math.round(base.armor * power),
    critChance: Math.round(base.critChance * power * 1000) / 1000,
    sellValue: Math.max(3, Math.round((8 + level * 5) * RARITY_POWER[rarity])),
  };
};

export const starterSword = (): GearItem => makeGear('starter-sword', 'weapon', 'common', 1, 'sword');
export const starterWeapon = (heroClass: HeroClassId): GearItem =>
  makeGear(`starter-${weaponKindForClass(heroClass)}`, 'weapon', 'common', 1, weaponKindForClass(heroClass));

export interface Recipe {
  readonly id: string;
  readonly slot: GearSlot;
  readonly rarity: Rarity;
  readonly requiredLevel: number;
  readonly itemLevel: number;
  readonly cost: Readonly<Partial<Record<ResourceId, number>>>;
}

const RARITY_RECIPE: Readonly<Record<Rarity, { readonly requiredLevel: number; readonly itemLevel: number; readonly ore: number; readonly wood: number; readonly leather: number; readonly bone: number; readonly essence: number; readonly gold: number }>> = {
  common: { requiredLevel: 1, itemLevel: 2, ore: 4, wood: 3, leather: 0, bone: 0, essence: 0, gold: 10 },
  rare: { requiredLevel: 3, itemLevel: 4, ore: 9, wood: 6, leather: 4, bone: 2, essence: 0, gold: 45 },
  epic: { requiredLevel: 6, itemLevel: 7, ore: 16, wood: 10, leather: 8, bone: 6, essence: 3, gold: 130 },
  legendary: { requiredLevel: 10, itemLevel: 11, ore: 28, wood: 16, leather: 14, bone: 12, essence: 9, gold: 350 },
};

const BASE_RECIPES: readonly Recipe[] = GEAR_SLOTS.flatMap((slot) =>
  RARITIES.map((rarity): Recipe => {
    const tier = RARITY_RECIPE[rarity];
    const cost: Partial<Record<ResourceId, number>> = { ore: tier.ore, wood: tier.wood, gold: tier.gold };
    if (tier.leather > 0) cost.leather = tier.leather;
    if (tier.bone > 0) cost.bone = tier.bone;
    if (tier.essence > 0) cost.essence = tier.essence;
    return {
      id: `smith-${slot}-${rarity}`,
      slot,
      rarity,
      requiredLevel: tier.requiredLevel,
      itemLevel: tier.itemLevel,
      cost,
    };
  }),
);

const EXTRA_RECIPES: readonly Recipe[] = GEAR_SLOTS.flatMap((slot): Recipe[] => [
  {
    id: `cave-${slot}-epic`, slot, rarity: 'epic', requiredLevel: 7, itemLevel: 9,
    cost: { ore: 22, wood: 8, leather: 10, bone: 10, essence: 5, gold: 260 },
  },
  {
    id: `forest-${slot}-legendary`, slot, rarity: 'legendary', requiredLevel: 11, itemLevel: 14,
    cost: { ore: 36, wood: 20, leather: 18, bone: 16, essence: 13, gold: 620 },
  },
]);

export const RECIPES: readonly Recipe[] = [...BASE_RECIPES, ...EXTRA_RECIPES];

export const recipeById = (id: string | null): Recipe | null =>
  RECIPES.find((recipe) => recipe.id === id) ?? null;

export type TalentId =
  | 'keen-eye' | 'piercing-mastery' | 'deadeye' | 'storm-arrows'
  | 'light-step' | 'forest-heart' | 'wind-runner' | 'phoenix-feather'
  | 'swift-draw' | 'scavenger' | 'tracker' | 'quiver-master'
  | 'arcane-power' | 'ember-heart' | 'frost-mastery' | 'meteor-lord'
  | 'mana-shield' | 'sage-vitality' | 'arcane-regen' | 'archmage-heart'
  | 'quick-cast' | 'greed-mage' | 'essence-hunter' | 'potion-sage'
  | 'edge'
  | 'heavy-blade'
  | 'executioner'
  | 'shadow-strike'
  | 'iron-skin'
  | 'vitality'
  | 'second-wind'
  | 'stone-heart'
  | 'swift-hands'
  | 'greed'
  | 'hunter'
  | 'alchemist';

export interface Talent {
  readonly id: TalentId;
  readonly heroClass: HeroClassId;
  readonly column: number;
  readonly row: number;
  readonly maxRank: number;
  readonly requires: TalentId | null;
  readonly requiredPoints: number;
}

export const TALENTS: readonly Talent[] = [
  { id: 'edge', heroClass: 'assassin', column: 0, row: 0, maxRank: 3, requires: null, requiredPoints: 0 },
  { id: 'heavy-blade', heroClass: 'assassin', column: 0, row: 1, maxRank: 3, requires: 'edge', requiredPoints: 2 },
  { id: 'executioner', heroClass: 'assassin', column: 0, row: 2, maxRank: 2, requires: 'heavy-blade', requiredPoints: 5 },
  { id: 'shadow-strike', heroClass: 'assassin', column: 0, row: 3, maxRank: 1, requires: 'executioner', requiredPoints: 8 },
  { id: 'iron-skin', heroClass: 'assassin', column: 1, row: 0, maxRank: 3, requires: null, requiredPoints: 0 },
  { id: 'vitality', heroClass: 'assassin', column: 1, row: 1, maxRank: 3, requires: 'iron-skin', requiredPoints: 2 },
  { id: 'second-wind', heroClass: 'assassin', column: 1, row: 2, maxRank: 2, requires: 'vitality', requiredPoints: 5 },
  { id: 'stone-heart', heroClass: 'assassin', column: 1, row: 3, maxRank: 1, requires: 'second-wind', requiredPoints: 8 },
  { id: 'swift-hands', heroClass: 'assassin', column: 2, row: 0, maxRank: 3, requires: null, requiredPoints: 0 },
  { id: 'greed', heroClass: 'assassin', column: 2, row: 1, maxRank: 3, requires: 'swift-hands', requiredPoints: 2 },
  { id: 'hunter', heroClass: 'assassin', column: 2, row: 2, maxRank: 2, requires: 'greed', requiredPoints: 5 },
  { id: 'alchemist', heroClass: 'assassin', column: 2, row: 3, maxRank: 1, requires: 'hunter', requiredPoints: 8 },
];

const talentTree = (
  heroClass: HeroClassId,
  ids: readonly (readonly [TalentId, TalentId, TalentId, TalentId])[],
): Talent[] =>
  ids.flatMap((columnIds, column) =>
    columnIds.map((id, row): Talent => ({
      id,
      heroClass,
      column,
      row,
      maxRank: row === 3 ? 1 : row === 2 ? 2 : 3,
      requires: row === 0 ? null : (columnIds[row - 1] ?? null),
      requiredPoints: row === 0 ? 0 : row === 1 ? 2 : row === 2 ? 5 : 8,
    })),
  );

export const ARCHER_TALENTS: readonly Talent[] = talentTree('archer', [
  ['keen-eye', 'piercing-mastery', 'deadeye', 'storm-arrows'],
  ['light-step', 'forest-heart', 'wind-runner', 'phoenix-feather'],
  ['swift-draw', 'scavenger', 'tracker', 'quiver-master'],
]);

export const MAGE_TALENTS: readonly Talent[] = talentTree('mage', [
  ['arcane-power', 'ember-heart', 'frost-mastery', 'meteor-lord'],
  ['mana-shield', 'sage-vitality', 'arcane-regen', 'archmage-heart'],
  ['quick-cast', 'greed-mage', 'essence-hunter', 'potion-sage'],
]);

export const ALL_TALENTS: readonly Talent[] = [...TALENTS, ...ARCHER_TALENTS, ...MAGE_TALENTS];

export const talentsForClass = (heroClass: HeroClassId): readonly Talent[] =>
  heroClass === 'archer' ? ARCHER_TALENTS : heroClass === 'mage' ? MAGE_TALENTS : TALENTS;

export const talentById = (id: string): Talent | null =>
  ALL_TALENTS.find((talent) => talent.id === id) ?? null;

export type QuestKind = 'kills' | 'gather' | 'craft' | 'level' | 'boss' | 'enemy';

export interface Quest {
  readonly id: string;
  readonly kind: QuestKind;
  readonly target: number;
  readonly enemyType: EnemyType | null;
  readonly bossId?: BossId;
  readonly rewardGold: number;
  readonly rewardXp: number;
  readonly rewardPotions: number;
}

export const QUESTS: readonly Quest[] = [
  { id: 'first-blood', kind: 'kills', target: 5, enemyType: null, rewardGold: 40, rewardXp: 30, rewardPotions: 1 },
  { id: 'gather-wood-ore', kind: 'gather', target: 8, enemyType: null, rewardGold: 50, rewardXp: 35, rewardPotions: 0 },
  { id: 'forest-cleanup', kind: 'kills', target: 15, enemyType: null, rewardGold: 110, rewardXp: 80, rewardPotions: 1 },
  { id: 'first-craft', kind: 'craft', target: 1, enemyType: null, rewardGold: 80, rewardXp: 60, rewardPotions: 0 },
  { id: 'skeleton-hunter', kind: 'enemy', target: 4, enemyType: 'skeleton', rewardGold: 160, rewardXp: 120, rewardPotions: 2 },
  { id: 'reach-level-5', kind: 'level', target: 5, enemyType: null, rewardGold: 200, rewardXp: 0, rewardPotions: 2 },
  { id: 'golem-slayer', kind: 'boss', target: 1, enemyType: null, bossId: 1, rewardGold: 400, rewardXp: 150, rewardPotions: 3 },
  { id: 'cave-rats', kind: 'enemy', target: 6, enemyType: 'rat', rewardGold: 320, rewardXp: 220, rewardPotions: 2 },
  { id: 'elite-skeleton', kind: 'enemy', target: 2, enemyType: 'skeletonWarrior', rewardGold: 520, rewardXp: 340, rewardPotions: 2 },
  { id: 'demon-slime-slayer', kind: 'boss', target: 1, enemyType: null, bossId: 2, rewardGold: 900, rewardXp: 450, rewardPotions: 3 },
  { id: 'forest-reapers', kind: 'enemy', target: 4, enemyType: 'reaper', rewardGold: 800, rewardXp: 520, rewardPotions: 3 },
  { id: 'reach-level-10', kind: 'level', target: 10, enemyType: null, rewardGold: 700, rewardXp: 0, rewardPotions: 3 },
  { id: 'executioner-slayer', kind: 'boss', target: 1, enemyType: null, bossId: 3, rewardGold: 1600, rewardXp: 800, rewardPotions: 5 },
];

export const questById = (id: string): Quest | null =>
  QUESTS.find((quest) => quest.id === id) ?? null;

export const POTION_PRICES = {
  health: 30,
  power: 60,
} as const;

export const BAG_CAPACITY = 30;
export const STASH_CAPACITY = 60;
export const RESPEC_COST = 50;
