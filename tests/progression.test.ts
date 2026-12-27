import { describe, expect, it } from 'vitest';
import { GEAR_SLOTS, QUESTS, RARITIES, RECIPES, TALENTS, makeGear } from '../src/game/items';
import {
  createPlayer,
  derivedStats,
  gainXp,
  parseSave,
  parseSaveDetailed,
  serializeSave,
  unlockedTabs,
  xpNeededForLevel,
} from '../src/game/logic';
import {
  OFFLINE_CAP_MS,
  applyOffline,
  buyPotion,
  buyTalent,
  canBuyTalent,
  canCraft,
  computeOffline,
  craftRecipe,
  equipItem,
  missingForRecipe,
  moveFromStash,
  moveToStash,
  pinRecipe,
  pinnedMissing,
  questProgress,
  respecTalents,
  rollLoot,
  sellAllCommon,
  sellItem,
  talentBadge,
  takeQuest,
  turnInQuest,
  unequipItem,
  useHealthPotion,
  usePowerPotion,
} from '../src/game/progression';

describe('gear', () => {
  it('has 5 slots and 4 rarities with stronger higher rarity', () => {
    expect(GEAR_SLOTS).toHaveLength(5);
    expect(RARITIES).toHaveLength(4);
    const common = makeGear('a', 'weapon', 'common', 3);
    const legendary = makeGear('b', 'weapon', 'legendary', 3);
    expect(legendary.damage).toBeGreaterThan(common.damage);
    expect(legendary.sellValue).toBeGreaterThan(common.sellValue);
  });

  it('equips, swaps, unequips and changes derived stats', () => {
    const player = createPlayer(240);
    const before = derivedStats(player).damage;
    player.inventory.push(makeGear('sword2', 'weapon', 'epic', 6));
    expect(equipItem(player, 'sword2')).toBe(true);
    expect(player.equipped.weapon?.id).toBe('sword2');
    expect(player.inventory.some((item) => item.id === 'starter-sword')).toBe(true);
    expect(derivedStats(player).damage).toBeGreaterThan(before);
    expect(unequipItem(player, 'weapon')).toBe(true);
    expect(player.equipped.weapon).toBeNull();
  });

  it('sells loot and moves items through the stash', () => {
    const player = createPlayer(240);
    player.inventory.push(makeGear('loot1', 'helmet', 'common', 2));
    player.inventory.push(makeGear('loot2', 'boots', 'rare', 2));
    expect(moveToStash(player, 'loot2')).toBe(true);
    expect(player.stash).toHaveLength(1);
    expect(moveFromStash(player, 'loot2')).toBe(true);
    const sold = sellAllCommon(player);
    expect(sold.count).toBe(1);
    expect(player.gold).toBe(sold.gold);
    expect(sellItem(player, 'loot2', 'bag')).toBeGreaterThan(0);
    expect(player.inventory).toHaveLength(0);
  });

  it('drops gear and materials deterministically', () => {
    const player = createPlayer(240);
    const rolls = [0.1, 0, 0, 0.5, 0.5];
    let index = 0;
    const loot = rollLoot(player, 'skeleton', () => rolls[index++] ?? 0.5, 'drop1');
    expect(loot.material).toBe('bone');
    expect(player.bone).toBe(1);
    expect(loot.gear?.id).toBe('drop1');
    expect(player.inventory).toHaveLength(1);
    const none = rollLoot(player, 'goblin', () => 0.99, 'drop2');
    expect(none.gear).toBeNull();
  });
});

describe('smith', () => {
  it('has 30 recipes covering every slot and rarity plus cave and forest tiers', () => {
    expect(RECIPES).toHaveLength(30);
    for (const slot of GEAR_SLOTS) {
      for (const rarity of RARITIES) {
        expect(RECIPES.some((recipe) => recipe.slot === slot && recipe.rarity === rarity)).toBe(true);
      }
    }
  });

  it('reports missing materials for a pinned recipe and crafts when stocked', () => {
    const player = createPlayer(240);
    expect(pinRecipe(player, 'smith-weapon-common')).toBe(true);
    const missing = pinnedMissing(player);
    expect(missing.map((entry) => entry.resource)).toContain('ore');
    expect(missing.find((entry) => entry.resource === 'ore')?.missing).toBe(4);
    const recipe = RECIPES.find((entry) => entry.id === 'smith-weapon-common');
    expect(recipe).toBeDefined();
    if (!recipe) return;
    expect(canCraft(player, recipe)).toBe(false);
    player.ore = 10;
    player.wood = 10;
    player.gold = 50;
    expect(missingForRecipe(player, recipe)).toHaveLength(0);
    expect(canCraft(player, recipe)).toBe(true);
    const crafted = craftRecipe(player, recipe.id, 'crafted1');
    expect(crafted.ok).toBe(true);
    expect(player.crafted).toBe(1);
    expect(player.ore).toBe(6);
    expect(player.inventory.some((item) => item.id === 'crafted1')).toBe(true);
    expect(pinRecipe(player, recipe.id)).toBe(true);
    expect(player.pinnedRecipeId).toBeNull();
  });

  it('blocks crafting above player level', () => {
    const player = createPlayer(240);
    player.ore = 999;
    player.wood = 999;
    player.leather = 999;
    player.bone = 999;
    player.essence = 999;
    player.gold = 9999;
    const result = craftRecipe(player, 'smith-weapon-legendary', 'nope');
    expect(result).toEqual({ ok: false, reason: 'level' });
  });
});

describe('talents', () => {
  it('has 12 sword talents and grants a point per level with a badge count', () => {
    expect(TALENTS).toHaveLength(12);
    const player = createPlayer(240);
    expect(talentBadge(player)).toBe(0);
    gainXp(player, xpNeededForLevel(1));
    expect(player.level).toBe(2);
    expect(player.talentPoints).toBe(1);
    expect(talentBadge(player)).toBe(1);
  });

  it('enforces requirements, applies effects and respecs', () => {
    const player = createPlayer(240);
    player.talentPoints = 3;
    player.gold = 100;
    expect(canBuyTalent(player, 'heavy-blade')).toBe(false);
    const damageBefore = derivedStats(player).damage;
    expect(buyTalent(player, 'edge')).toBe(true);
    expect(buyTalent(player, 'edge')).toBe(true);
    expect(derivedStats(player).damage).toBeGreaterThanOrEqual(damageBefore);
    expect(canBuyTalent(player, 'heavy-blade')).toBe(true);
    expect(buyTalent(player, 'heavy-blade')).toBe(true);
    expect(player.talentPoints).toBe(0);
    expect(respecTalents(player)).toBe(true);
    expect(player.talentPoints).toBe(3);
    expect(player.gold).toBe(50);
  });
});

describe('tabs unlock', () => {
  it('shows tabs only when unlocked', () => {
    const player = createPlayer(240);
    expect(unlockedTabs(player)).toEqual(['hero']);
    player.kills = 1;
    expect(unlockedTabs(player)).toEqual(['hero', 'bag', 'monsters']);
    player.level = 2;
    expect(unlockedTabs(player)).toEqual(['hero', 'bag', 'talents', 'monsters']);
  });
});

describe('quests and shop', () => {
  it('takes, progresses and turns in a village quest once', () => {
    const player = createPlayer(240);
    player.kills = 3;
    expect(takeQuest(player, 'gather-wood-ore')).toBe(false);
    expect(takeQuest(player, 'first-blood')).toBe(true);
    const quest = QUESTS[0];
    expect(quest).toBeDefined();
    if (!quest) return;
    expect(questProgress(player, quest).done).toBe(0);
    player.kills = 8;
    expect(questProgress(player, quest).ready).toBe(true);
    const goldBefore = player.gold;
    const reward = turnInQuest(player, 'first-blood');
    expect(reward?.gold).toBe(40);
    expect(player.gold).toBe(goldBefore + 40);
    expect(turnInQuest(player, 'first-blood')).toBeNull();
    expect(takeQuest(player, 'gather-wood-ore')).toBe(true);
  });

  it('buys and uses potions', () => {
    const player = createPlayer(240);
    player.gold = 100;
    player.healthPotions = 0;
    expect(buyPotion(player, 'health')).toBe(true);
    expect(buyPotion(player, 'power')).toBe(true);
    expect(player.gold).toBe(10);
    expect(buyPotion(player, 'power')).toBe(false);
    player.hp = 10;
    expect(useHealthPotion(player)).toBeGreaterThan(0);
    expect(usePowerPotion(player)).toBe(true);
    expect(player.powerHits).toBe(20);
  });
});

describe('offline progress', () => {
  it('caps at 8 hours and never touches kills or the boss', () => {
    const player = createPlayer(240);
    player.level = 5;
    const now = 100 * 3600000;
    const rewards = computeOffline(player, now - 40 * 3600000, now);
    expect(rewards.status).toBe('ready');
    expect(rewards.cappedMs).toBe(OFFLINE_CAP_MS);
    expect(rewards.gold).toBeGreaterThan(0);
    const killsBefore = player.kills;
    applyOffline(player, rewards);
    expect(player.kills).toBe(killsBefore);
    expect(player.bossDefeated).toBe(false);
    expect(player.gold).toBe(rewards.gold);
  });

  it('ignores short absences and detects a backwards clock', () => {
    const player = createPlayer(240);
    const now = 100 * 3600000;
    expect(computeOffline(player, now - 60000, now).status).toBe('none');
    expect(computeOffline(player, now + 3600000, now).status).toBe('clock');
    expect(computeOffline(player, 0, now).status).toBe('none');
  });
});

describe('save v3', () => {
  it('round trips gear, talents, quests, class and timestamps', () => {
    const player = createPlayer(500);
    player.level = 6;
    player.heroClass = 'mage';
    if (player.equipped.weapon) player.equipped.weapon = { ...player.equipped.weapon, kind: 'staff' };
    player.inventory.push(makeGear('keep', 'amulet', 'epic', 6));
    player.talents.edge = 2;
    player.talentPoints = 1;
    player.pinnedRecipeId = 'smith-armor-rare';
    player.questStatus['first-blood'] = 'done';
    player.lastSeenAt = 123456789;
    const raw = serializeSave(player, 123456999);
    expect(JSON.parse(raw).version).toBe(3);
    expect(parseSave(raw, 240)).toEqual(player);
  });

  it('migrates v1 with starter gear and talent points for levels', () => {
    const migrated = parseSave(JSON.stringify({ version: 1, level: 4, gold: 50, savedAt: 777 }), 240);
    expect(migrated?.level).toBe(4);
    expect(migrated?.equipped.weapon?.id).toBe('starter-sword');
    expect(migrated?.talentPoints).toBe(3);
    expect(migrated?.lastSeenAt).toBe(777);
    expect(migrated?.healthPotions).toBe(2);
  });

  it('flags corrupt saves and sanitizes hostile nested data', () => {
    expect(parseSaveDetailed('not json', 240).status).toBe('corrupt');
    expect(parseSaveDetailed(JSON.stringify({ version: 99 }), 240).status).toBe('corrupt');
    expect(parseSaveDetailed(null, 240).status).toBe('empty');
    const hostile = parseSave(
      JSON.stringify({
        version: 2,
        level: 3,
        inventory: [
          { id: 'ok', slot: 'weapon', rarity: 'rare', itemLevel: 2, damage: 999999, maxHp: 0, armor: 0, critChance: 9, sellValue: 10 },
          { id: 'bad', slot: 'gun', rarity: 'rare' },
          'junk',
        ],
        talents: { edge: 99, unknown: 5 },
        pinnedRecipeId: 'nope',
        heroClass: 'samurai',
      }),
      240,
    );
    expect(hostile?.inventory).toHaveLength(1);
    expect(hostile?.inventory[0]?.damage).toBe(100000);
    expect(hostile?.inventory[0]?.critChance).toBe(0.5);
    expect(hostile?.talents.edge).toBe(3);
    expect(hostile?.pinnedRecipeId).toBeNull();
    expect(hostile?.heroClass).toBe('assassin');
  });
});
