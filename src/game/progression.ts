import { balance } from './balance';
import type { EnemyType } from './balance';
import {
  BAG_CAPACITY,
  POTION_PRICES,
  QUESTS,
  RECIPES,
  RESPEC_COST,
  STASH_CAPACITY,
  TALENTS,
  makeGear,
  talentsForClass,
  weaponKindForClass,
  questById,
  recipeById,
  talentById,
} from './items';
import type { GearItem, GearSlot, MaterialId, Quest, Rarity, Recipe, ResourceId, TalentId } from './items';
import { addMaterial, derivedStats, gainXp, materialCount, talentRank } from './logic';
import type { PlayerState } from './logic';

export const resourceCount = (player: PlayerState, resource: ResourceId): number =>
  resource === 'gold' ? player.gold : materialCount(player, resource);

export const addResource = (player: PlayerState, resource: ResourceId, amount: number): void => {
  if (resource === 'gold') player.gold = Math.max(0, player.gold + Math.floor(amount));
  else addMaterial(player, resource, amount);
};

export interface MissingMaterial {
  readonly resource: ResourceId;
  readonly needed: number;
  readonly have: number;
  readonly missing: number;
}

export const missingForRecipe = (player: PlayerState, recipe: Recipe): MissingMaterial[] => {
  const missing: MissingMaterial[] = [];
  for (const [resource, needed] of Object.entries(recipe.cost) as [ResourceId, number][]) {
    const have = resourceCount(player, resource);
    if (have < needed) missing.push({ resource, needed, have, missing: needed - have });
  }
  return missing;
};

export const canCraft = (player: PlayerState, recipe: Recipe): boolean =>
  player.level >= recipe.requiredLevel &&
  missingForRecipe(player, recipe).length === 0 &&
  player.inventory.length < BAG_CAPACITY;

export type CraftResult =
  | { readonly ok: true; readonly item: GearItem }
  | { readonly ok: false; readonly reason: 'level' | 'materials' | 'bag-full' | 'unknown' };

let itemCounter = 0;
export const nextItemId = (prefix: string): string => {
  itemCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${itemCounter}`;
};

export const craftRecipe = (player: PlayerState, recipeId: string, id: string = nextItemId('crafted')): CraftResult => {
  const recipe = recipeById(recipeId);
  if (!recipe) return { ok: false, reason: 'unknown' };
  if (player.level < recipe.requiredLevel) return { ok: false, reason: 'level' };
  if (player.inventory.length >= BAG_CAPACITY) return { ok: false, reason: 'bag-full' };
  if (missingForRecipe(player, recipe).length > 0) return { ok: false, reason: 'materials' };
  for (const [resource, needed] of Object.entries(recipe.cost) as [ResourceId, number][]) {
    addResource(player, resource, -needed);
  }
  const item = makeGear(id, recipe.slot, recipe.rarity, recipe.itemLevel, weaponKindForClass(player.heroClass));
  player.inventory.push(item);
  player.crafted += 1;
  return { ok: true, item };
};

export const pinRecipe = (player: PlayerState, recipeId: string | null): boolean => {
  if (recipeId !== null && !recipeById(recipeId)) return false;
  player.pinnedRecipeId = player.pinnedRecipeId === recipeId ? null : recipeId;
  return true;
};

export const pinnedMissing = (player: PlayerState): MissingMaterial[] => {
  const recipe = recipeById(player.pinnedRecipeId);
  return recipe ? missingForRecipe(player, recipe) : [];
};

export const equipItem = (player: PlayerState, itemId: string): boolean => {
  const index = player.inventory.findIndex((item) => item.id === itemId);
  if (index < 0) return false;
  const item = player.inventory[index];
  if (!item) return false;
  player.inventory.splice(index, 1);
  const previous = player.equipped[item.slot];
  player.equipped[item.slot] = item;
  if (previous) player.inventory.push(previous);
  player.hp = Math.min(player.hp, derivedStats(player).maxHp);
  return true;
};

export const unequipItem = (player: PlayerState, slot: GearSlot): boolean => {
  const item = player.equipped[slot];
  if (!item || player.inventory.length >= BAG_CAPACITY) return false;
  player.equipped[slot] = null;
  player.inventory.push(item);
  player.hp = Math.min(player.hp, derivedStats(player).maxHp);
  return true;
};

export const sellItem = (player: PlayerState, itemId: string, from: 'bag' | 'stash'): number => {
  const list = from === 'bag' ? player.inventory : player.stash;
  const index = list.findIndex((item) => item.id === itemId);
  if (index < 0) return 0;
  const item = list[index];
  if (!item) return 0;
  list.splice(index, 1);
  player.gold += item.sellValue;
  return item.sellValue;
};

export const sellAllCommon = (player: PlayerState): { readonly count: number; readonly gold: number } => {
  const commons = player.inventory.filter((item) => item.rarity === 'common');
  const gold = commons.reduce((sum, item) => sum + item.sellValue, 0);
  player.inventory = player.inventory.filter((item) => item.rarity !== 'common');
  player.gold += gold;
  return { count: commons.length, gold };
};

export const moveToStash = (player: PlayerState, itemId: string): boolean => {
  if (player.stash.length >= STASH_CAPACITY) return false;
  const index = player.inventory.findIndex((item) => item.id === itemId);
  if (index < 0) return false;
  const item = player.inventory[index];
  if (!item) return false;
  player.inventory.splice(index, 1);
  player.stash.push(item);
  return true;
};

export const moveFromStash = (player: PlayerState, itemId: string): boolean => {
  if (player.inventory.length >= BAG_CAPACITY) return false;
  const index = player.stash.findIndex((item) => item.id === itemId);
  if (index < 0) return false;
  const item = player.stash[index];
  if (!item) return false;
  player.stash.splice(index, 1);
  player.inventory.push(item);
  return true;
};

export const addLootToBag = (player: PlayerState, item: GearItem): 'bag' | 'sold' => {
  if (player.inventory.length >= BAG_CAPACITY) {
    player.gold += item.sellValue;
    return 'sold';
  }
  player.inventory.push(item);
  return 'bag';
};

const LOOT_CHANCE: Readonly<Record<EnemyType, number>> = {
  goblin: 0.16,
  slime: 0.18,
  skeleton: 0.28,
  eye: 0.24,
  rat: 0.2,
  caveSlime: 0.24,
  warlock: 0.3,
  skeletonWarrior: 0.85,
  advancedGoblin: 0.28,
  forestWarlock: 0.34,
  reaper: 0.4,
  eliteGoblin: 0.95,
};

const MATERIAL_DROP: Readonly<Record<EnemyType, { readonly material: MaterialId; readonly chance: number }>> = {
  goblin: { material: 'leather', chance: 0.35 },
  slime: { material: 'essence', chance: 0.14 },
  skeleton: { material: 'bone', chance: 0.45 },
  eye: { material: 'essence', chance: 0.3 },
  rat: { material: 'leather', chance: 0.45 },
  caveSlime: { material: 'essence', chance: 0.3 },
  warlock: { material: 'essence', chance: 0.5 },
  skeletonWarrior: { material: 'bone', chance: 0.9 },
  advancedGoblin: { material: 'leather', chance: 0.5 },
  forestWarlock: { material: 'essence', chance: 0.55 },
  reaper: { material: 'bone', chance: 0.6 },
  eliteGoblin: { material: 'leather', chance: 0.9 },
};

export interface LootResult {
  readonly gear: GearItem | null;
  readonly material: MaterialId | null;
}

export const rollRarity = (playerLevel: number, rng: () => number): Rarity => {
  const legendary = 0.01 + Math.min(0.04, playerLevel * 0.003);
  const epic = 0.07 + Math.min(0.1, playerLevel * 0.008);
  const rare = 0.3;
  const roll = rng();
  if (roll < legendary) return 'legendary';
  if (roll < legendary + epic) return 'epic';
  if (roll < legendary + epic + rare) return 'rare';
  return 'common';
};

export const rollLoot = (
  player: PlayerState,
  enemyType: EnemyType,
  rng: () => number,
  id: string = nextItemId('loot'),
): LootResult => {
  const materialDrop = MATERIAL_DROP[enemyType];
  const material = rng() < materialDrop.chance ? materialDrop.material : null;
  if (material) addMaterial(player, material, 1);
  const chance = LOOT_CHANCE[enemyType] + derivedStats(player).lootBonus;
  if (rng() >= chance) return { gear: null, material };
  const slots: readonly GearSlot[] = ['weapon', 'helmet', 'armor', 'boots', 'amulet'];
  const slot = slots[Math.min(slots.length - 1, Math.floor(rng() * slots.length))] ?? 'weapon';
  const rarity = rollRarity(player.level, rng);
  const tierBonus = balance.enemies[enemyType].elite ? 3 : enemyType === 'reaper' || enemyType === 'forestWarlock' ? 2 : enemyType === 'rat' || enemyType === 'caveSlime' || enemyType === 'warlock' ? 1 : 0;
  const itemLevel = Math.max(1, player.level + tierBonus + Math.floor(rng() * 3) - 1);
  const gear = makeGear(id, slot, rarity, itemLevel, weaponKindForClass(player.heroClass));
  addLootToBag(player, gear);
  return { gear, material };
};

export const spentTalentPoints = (player: PlayerState): number =>
  talentsForClass(player.heroClass).reduce((sum, talent) => sum + talentRank(player, talent.id), 0);

export const canBuyTalent = (player: PlayerState, talentId: TalentId): boolean => {
  const talent = talentById(talentId);
  if (!talent || talent.heroClass !== player.heroClass) return false;
  if (player.talentPoints <= 0) return false;
  if (talentRank(player, talentId) >= talent.maxRank) return false;
  if (spentTalentPoints(player) < talent.requiredPoints) return false;
  if (talent.requires && talentRank(player, talent.requires) <= 0) return false;
  return true;
};

export const buyTalent = (player: PlayerState, talentId: TalentId): boolean => {
  if (!canBuyTalent(player, talentId)) return false;
  player.talentPoints -= 1;
  player.talents[talentId] = talentRank(player, talentId) + 1;
  player.hp = Math.min(player.hp, derivedStats(player).maxHp);
  return true;
};

export const respecTalents = (player: PlayerState): boolean => {
  const spent = spentTalentPoints(player);
  if (spent === 0 || player.gold < RESPEC_COST) return false;
  player.gold -= RESPEC_COST;
  for (const talent of talentsForClass(player.heroClass)) player.talents[talent.id] = 0;
  player.talentPoints += spent;
  player.hp = Math.min(player.hp, derivedStats(player).maxHp);
  return true;
};

export const talentBadge = (player: PlayerState): number => player.talentPoints;

export const questCounter = (player: PlayerState, quest: Quest): number => {
  if (quest.kind === 'kills') return player.kills;
  if (quest.kind === 'gather') return player.gathered;
  if (quest.kind === 'craft') return player.crafted;
  if (quest.kind === 'level') return player.level;
  if (quest.kind === 'boss') return (quest.bossId === 2 ? player.boss2Defeated : quest.bossId === 3 ? player.boss3Defeated : player.bossDefeated) ? 1 : 0;
  return quest.enemyType ? player.killsByType[quest.enemyType] : 0;
};

export const questProgress = (player: PlayerState, quest: Quest): { readonly done: number; readonly target: number; readonly ready: boolean } => {
  const status = player.questStatus[quest.id] ?? 'available';
  if (status === 'done') return { done: quest.target, target: quest.target, ready: false };
  const baseline = quest.kind === 'level' || quest.kind === 'boss' ? 0 : (player.questBaseline[quest.id] ?? questCounter(player, quest));
  const done = Math.max(0, Math.min(quest.target, questCounter(player, quest) - baseline));
  return { done, target: quest.target, ready: status === 'active' && done >= quest.target };
};

export const questUnlocked = (player: PlayerState, quest: Quest): boolean => {
  const index = QUESTS.findIndex((entry) => entry.id === quest.id);
  if (index <= 0) return true;
  const previous = QUESTS[index - 1];
  return previous ? player.questStatus[previous.id] === 'done' : true;
};

export const takeQuest = (player: PlayerState, questId: string): boolean => {
  const quest = questById(questId);
  if (!quest || !questUnlocked(player, quest)) return false;
  if ((player.questStatus[questId] ?? 'available') !== 'available') return false;
  player.questStatus[questId] = 'active';
  player.questBaseline[questId] = questCounter(player, quest);
  return true;
};

export interface QuestReward {
  readonly gold: number;
  readonly xp: number;
  readonly potions: number;
  readonly levelsGained: number;
}

export const turnInQuest = (player: PlayerState, questId: string): QuestReward | null => {
  const quest = questById(questId);
  if (!quest || !questProgress(player, quest).ready) return null;
  player.questStatus[questId] = 'done';
  player.gold += quest.rewardGold;
  player.healthPotions += quest.rewardPotions;
  const levelsGained = gainXp(player, quest.rewardXp);
  return { gold: quest.rewardGold, xp: quest.rewardXp, potions: quest.rewardPotions, levelsGained };
};

export const activeQuest = (player: PlayerState): Quest | null =>
  QUESTS.find((quest) => player.questStatus[quest.id] === 'active') ?? null;

export const readyQuest = (player: PlayerState): Quest | null =>
  QUESTS.find((quest) => questProgress(player, quest).ready) ?? null;

export const availableQuest = (player: PlayerState): Quest | null =>
  QUESTS.find(
    (quest) => (player.questStatus[quest.id] ?? 'available') === 'available' && questUnlocked(player, quest),
  ) ?? null;

export type PotionKind = 'health' | 'power';

export const buyPotion = (player: PlayerState, kind: PotionKind): boolean => {
  const price = POTION_PRICES[kind];
  if (player.gold < price) return false;
  player.gold -= price;
  if (kind === 'health') player.healthPotions += 1;
  else player.powerPotions += 1;
  return true;
};

export const useHealthPotion = (player: PlayerState): number => {
  const maxHp = derivedStats(player).maxHp;
  if (player.healthPotions <= 0 || player.hp >= maxHp) return 0;
  player.healthPotions -= 1;
  const healed = Math.min(maxHp - player.hp, Math.ceil(maxHp * derivedStats(player).potionHealFraction));
  player.hp += healed;
  return healed;
};

export const usePowerPotion = (player: PlayerState): boolean => {
  if (player.powerPotions <= 0) return false;
  player.powerPotions -= 1;
  player.powerHits += 20;
  return true;
};

export const OFFLINE_CAP_MS = 8 * 60 * 60 * 1000;
export const OFFLINE_MIN_MS = 2 * 60 * 1000;
export const CLOCK_SKEW_MS = 5 * 60 * 1000;

export interface OfflineRewards {
  readonly status: 'none' | 'ready' | 'clock';
  readonly elapsedMs: number;
  readonly cappedMs: number;
  readonly kills: number;
  readonly gold: number;
  readonly xp: number;
  readonly ore: number;
  readonly wood: number;
  readonly leather: number;
  readonly bone: number;
  readonly essence: number;
}

const emptyOffline = (status: OfflineRewards['status'], elapsedMs: number): OfflineRewards => ({
  status,
  elapsedMs,
  cappedMs: 0,
  kills: 0,
  gold: 0,
  xp: 0,
  ore: 0,
  wood: 0,
  leather: 0,
  bone: 0,
  essence: 0,
});

export const computeOffline = (player: PlayerState, lastSeenAt: number, now: number): OfflineRewards => {
  if (!Number.isFinite(lastSeenAt) || !Number.isFinite(now) || lastSeenAt <= 0) return emptyOffline('none', 0);
  const elapsedMs = now - lastSeenAt;
  if (elapsedMs < -CLOCK_SKEW_MS) return emptyOffline('clock', elapsedMs);
  if (elapsedMs < OFFLINE_MIN_MS) return emptyOffline('none', Math.max(0, elapsedMs));
  const cappedMs = Math.min(elapsedMs, OFFLINE_CAP_MS);
  const minutes = cappedMs / 60000;
  const zoneFactor = player.boss2Defeated ? 2.4 : player.bossDefeated ? 1.6 : 1;
  const kills = Math.floor(minutes * (0.38 + player.level * 0.03));
  const goldPerKill = (7 + player.level * 1.6) * zoneFactor;
  const xpPerKill = (11 + player.level * 2.2) * zoneFactor;
  return {
    status: 'ready',
    elapsedMs,
    cappedMs,
    kills,
    gold: Math.floor(kills * goldPerKill * (1 + derivedStats(player).goldBonus)),
    xp: Math.floor(kills * xpPerKill * (1 + derivedStats(player).xpBonus)),
    ore: Math.floor(minutes / 14),
    wood: Math.floor(minutes / 12),
    leather: Math.floor(kills / 6),
    bone: Math.floor(kills / 9),
    essence: Math.floor(kills / 16),
  };
};

export const applyOffline = (player: PlayerState, rewards: OfflineRewards): number => {
  if (rewards.status !== 'ready') return 0;
  player.gold += rewards.gold;
  addMaterial(player, 'ore', rewards.ore);
  addMaterial(player, 'wood', rewards.wood);
  addMaterial(player, 'leather', rewards.leather);
  addMaterial(player, 'bone', rewards.bone);
  addMaterial(player, 'essence', rewards.essence);
  return gainXp(player, rewards.xp);
};

export const enemyKillRewards = (
  player: PlayerState,
  enemyType: EnemyType,
): { readonly xp: number } => ({
  xp: Math.round(balance.enemies[enemyType].xp * (1 + derivedStats(player).xpBonus)),
});

export { RECIPES, TALENTS, QUESTS };
