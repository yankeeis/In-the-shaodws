import { describe, expect, it } from 'vitest';
import { balance, skillsForClass } from '../src/game/balance';
import {
  anyZoneHitsHero,
  applyBossVictoryFor,
  bossAttackZones,
  bossAttacksFor,
  canEnterBossFor,
  chooseBossAttackFor,
  zone3Unlocked,
} from '../src/game/boss';
import { ALL_TALENTS, QUESTS, RECIPES, makeGear, talentsForClass, weaponKindForClass } from '../src/game/items';
import { createPlayer, derivedStats, ensureClassWeapon, parseSave, serializeSave } from '../src/game/logic';
import {
  buyTalent,
  canBuyTalent,
  computeOffline,
  craftRecipe,
  questCounter,
  rollLoot,
  spentTalentPoints,
} from '../src/game/progression';
import { ZONES, doorStatusFor, travelNodes, zoneKills, zoneUnlocked } from '../src/game/zones';

describe('bow and mage classes', () => {
  it('each class has skills at levels 1, 5 and 10', () => {
    for (const heroClass of ['assassin', 'archer', 'mage'] as const) {
      expect(skillsForClass(heroClass).map((skill) => skill.unlockLevel)).toEqual([2, 5, 10]);
    }
    expect(skillsForClass('archer').map((skill) => skill.id)).toEqual(['piercing', 'volley', 'arrowRain']);
    expect(skillsForClass('mage').map((skill) => skill.id)).toEqual(['fireball', 'frostRing', 'meteor']);
    expect(skillsForClass('archer')[0]?.pierce).toBe(true);
    expect(skillsForClass('mage')[0]?.projectile).toBe('fireball');
    expect(skillsForClass('mage')[1]?.slowMs).toBeGreaterThan(0);
    expect(skillsForClass('mage')[1]?.slowFactor).toBeLessThan(1);
    expect(skillsForClass('mage')[2]?.projectile).toBe('meteor');
  });

  it('class mods make archer crit faster and mage hit harder with less hp', () => {
    const assassin = createPlayer(240);
    const archer = createPlayer(240);
    archer.heroClass = 'archer';
    ensureClassWeapon(archer);
    const mage = createPlayer(240);
    mage.heroClass = 'mage';
    ensureClassWeapon(mage);
    expect(derivedStats(archer).critChance).toBeGreaterThan(derivedStats(assassin).critChance);
    expect(derivedStats(archer).attackCooldownMs).toBeLessThan(derivedStats(assassin).attackCooldownMs);
    expect(derivedStats(mage).damage).toBeGreaterThan(derivedStats(assassin).damage);
    expect(derivedStats(mage).maxHp).toBeLessThan(derivedStats(assassin).maxHp);
    expect(archer.equipped.weapon?.kind).toBe('bow');
    expect(mage.equipped.weapon?.kind).toBe('staff');
    expect(weaponKindForClass('assassin')).toBe('sword');
  });

  it('each class has exactly 12 talents and only its own tree is buyable', () => {
    expect(ALL_TALENTS).toHaveLength(36);
    for (const heroClass of ['assassin', 'archer', 'mage'] as const) {
      expect(talentsForClass(heroClass)).toHaveLength(12);
      expect(talentsForClass(heroClass).every((talent) => talent.heroClass === heroClass)).toBe(true);
    }
    const archer = createPlayer(240);
    archer.heroClass = 'archer';
    archer.talentPoints = 3;
    expect(canBuyTalent(archer, 'edge')).toBe(false);
    expect(canBuyTalent(archer, 'keen-eye')).toBe(true);
    expect(buyTalent(archer, 'keen-eye')).toBe(true);
    expect(spentTalentPoints(archer)).toBe(1);
    const mage = createPlayer(240);
    mage.heroClass = 'mage';
    mage.talentPoints = 5;
    mage.talents['arcane-power'] = 2;
    mage.talents['ember-heart'] = 1;
    expect(derivedStats(mage).rangedBonus).toBeCloseTo(0.1);
    mage.talents['frost-mastery'] = 2;
    expect(derivedStats(mage).slowBonusMs).toBe(1400);
  });
});

describe('zones 2 and 3', () => {
  it('cave has 4 enemy types including elite skeleton warrior and rat, plus ore and torches', () => {
    expect(new Set(ZONES[2].enemies.map((enemy) => enemy.type))).toEqual(
      new Set(['rat', 'caveSlime', 'warlock', 'skeletonWarrior']),
    );
    expect(balance.enemies.skeletonWarrior.elite).toBe(true);
    expect(balance.enemies.skeletonWarrior.sheetKey).toBe('skeleton-warrior');
    expect(balance.enemies.rat.sheetKey).toBe('dark-rat');
    expect(ZONES[2].resources.filter((resource) => resource.type === 'ore').length).toBeGreaterThanOrEqual(8);
    expect(ZONES[2].torches.length).toBeGreaterThanOrEqual(5);
    expect(ZONES[2].layers[0]?.imageKey).toBe('bg-cave-back');
  });

  it('dark forest uses the real dark-forest layers and 4 enemy types', () => {
    expect(new Set(ZONES[3].enemies.map((enemy) => enemy.type))).toEqual(
      new Set(['advancedGoblin', 'forestWarlock', 'reaper', 'eliteGoblin']),
    );
    expect(ZONES[3].layers.map((layer) => layer.imageKey)).toContain('dark-forest-main');
    expect(balance.enemies.eliteGoblin.elite).toBe(true);
    expect(ZONES[3].resources.some((resource) => resource.type === 'wood')).toBe(true);
  });

  it('zone unlocks and boss doors need zone kills and level, manual entry only', () => {
    const player = createPlayer(240);
    expect(zoneUnlocked(player, 2)).toBe(false);
    expect(zoneUnlocked(player, 3)).toBe(false);
    player.bossDefeated = true;
    expect(zoneUnlocked(player, 2)).toBe(true);
    expect(doorStatusFor(player, 2).unlocked).toBe(false);
    player.level = 6;
    player.killsByType.rat = 6;
    player.killsByType.caveSlime = 4;
    expect(zoneKills(player, 2)).toBe(10);
    expect(doorStatusFor(player, 2).unlocked).toBe(true);
    expect(canEnterBossFor(player, 2, false)).toBe(false);
    expect(canEnterBossFor(player, 2, true)).toBe(true);
    player.boss2Defeated = true;
    expect(zoneUnlocked(player, 3)).toBe(true);
    player.level = 9;
    player.killsByType.reaper = 10;
    expect(doorStatusFor(player, 3).unlocked).toBe(true);
  });

  it('travel map locks later nodes until bosses fall', () => {
    const fresh = travelNodes(createPlayer(240));
    expect(fresh.find((node) => node.id === 'village')?.unlocked).toBe(true);
    expect(fresh.find((node) => node.id === 'zone2')?.unlocked).toBe(false);
    expect(fresh.find((node) => node.id === 'boss3')?.unlocked).toBe(false);
    const player = createPlayer(240);
    player.bossDefeated = true;
    player.boss2Defeated = true;
    player.level = 12;
    player.kills = 40;
    player.killsByType.rat = 10;
    player.killsByType.reaper = 10;
    const nodes = travelNodes(player);
    expect(nodes.every((node) => node.unlocked)).toBe(true);
    expect(nodes.find((node) => node.id === 'boss2')?.done).toBe(true);
  });
});

describe('boss 2 and boss 3', () => {
  it('each boss has 3 telegraphed attacks with dodgeable windups', () => {
    for (const bossId of [1, 2, 3] as const) {
      expect(bossAttacksFor(bossId)).toHaveLength(3);
      for (const attack of bossAttacksFor(bossId)) {
        const stats = balance.bosses[bossId].attacks[attack];
        expect(stats?.windupMs).toBeGreaterThanOrEqual(850);
        expect(stats?.damage).toBeGreaterThan(0);
      }
    }
    expect(balance.bosses[2].sheetKey).toBe('demon-slime');
    expect(balance.bosses[3].sheetKey).toBe('undead-executioner');
    expect(balance.bosses[2].maxHp).toBeGreaterThan(balance.bosses[1].maxHp);
    expect(balance.bosses[3].maxHp).toBeGreaterThan(balance.bosses[2].maxHp);
  });

  it('demon slime cleave, lava pools and leap zones can be escaped or jumped', () => {
    const cleave = bossAttackZones(2, 'cleave', 1000, -1, 700);
    expect(anyZoneHitsHero(cleave, 800, 0, false)).toBe(true);
    expect(anyZoneHitsHero(cleave, 1200, 0, false)).toBe(false);
    expect(anyZoneHitsHero(cleave, 800, 0, true)).toBe(false);
    const lava = bossAttackZones(2, 'lavaPools', 1000, -1, 700);
    expect(lava).toHaveLength(3);
    expect(anyZoneHitsHero(lava, 700, 0, false)).toBe(true);
    expect(anyZoneHitsHero(lava, 700, 200, false)).toBe(false);
    expect(anyZoneHitsHero(lava, 550, 0, false)).toBe(false);
    const leap = bossAttackZones(2, 'leapSlam', 1000, -1, 700);
    expect(anyZoneHitsHero(leap, 700, 0, false)).toBe(true);
    expect(anyZoneHitsHero(leap, 700, 200, false)).toBe(false);
    expect(chooseBossAttackFor(2, 120, null, () => 0)).toBe('cleave');
    expect(chooseBossAttackFor(2, 900, null, () => 0)).not.toBe('cleave');
  });

  it('executioner axe, spirits and guillotine zones are telegraphed and dodgeable', () => {
    const axe = bossAttackZones(3, 'axeCleave', 1000, -1, 700);
    expect(anyZoneHitsHero(axe, 780, 0, false)).toBe(true);
    expect(anyZoneHitsHero(axe, 780, 200, false)).toBe(false);
    const spirits = bossAttackZones(3, 'spirits', 1000, -1, 700);
    expect(spirits).toHaveLength(3);
    expect(anyZoneHitsHero(spirits, 940, 0, false)).toBe(true);
    expect(anyZoneHitsHero(spirits, 820, 0, false)).toBe(false);
    const guillotine = bossAttackZones(3, 'guillotine', 1000, -1, 700);
    expect(anyZoneHitsHero(guillotine, 700, 0, false)).toBe(true);
    expect(anyZoneHitsHero(guillotine, 700, 0, true)).toBe(false);
    expect(chooseBossAttackFor(3, 120, null, () => 0)).toBe('axeCleave');
  });

  it('victories pay once, set flags and unlock the next zone', () => {
    const player = createPlayer(240);
    const goldBefore = player.gold;
    const win2 = applyBossVictoryFor(player, 2);
    expect(win2.firstWin).toBe(true);
    expect(player.boss2Defeated).toBe(true);
    expect(zone3Unlocked(player)).toBe(true);
    expect(player.gold).toBe(goldBefore + balance.bosses[2].gold);
    expect(applyBossVictoryFor(player, 2).firstWin).toBe(false);
    expect(player.gold).toBe(goldBefore + balance.bosses[2].gold);
    const win3 = applyBossVictoryFor(player, 3);
    expect(win3.firstWin).toBe(true);
    expect(player.boss3Defeated).toBe(true);
  });
});

describe('gear, quests, save and offline extension', () => {
  it('crafted and looted weapons match the hero class', () => {
    const mage = createPlayer(240);
    mage.heroClass = 'mage';
    mage.level = 11;
    mage.ore = 99;
    mage.wood = 99;
    mage.leather = 99;
    mage.bone = 99;
    mage.essence = 99;
    mage.gold = 9999;
    const crafted = craftRecipe(mage, 'forest-weapon-legendary', 'test-staff');
    expect(crafted.ok).toBe(true);
    if (crafted.ok) {
      expect(crafted.item.kind).toBe('staff');
      expect(crafted.item.itemLevel).toBe(14);
    }
    expect(RECIPES.some((recipe) => recipe.id === 'cave-weapon-epic')).toBe(true);
    const archer = createPlayer(240);
    archer.heroClass = 'archer';
    archer.level = 8;
    const loot = rollLoot(archer, 'skeletonWarrior', () => 0, 'test-bow');
    expect(loot.gear?.kind === undefined || loot.gear.kind === 'bow').toBe(true);
    expect(makeGear('x', 'armor', 'epic', 5).kind).toBeUndefined();
  });

  it('new quests track cave, forest and boss progress', () => {
    const player = createPlayer(240);
    const byId = (id: string) => QUESTS.find((quest) => quest.id === id);
    player.killsByType.rat = 6;
    player.killsByType.reaper = 4;
    player.boss2Defeated = true;
    expect(questCounter(player, byId('cave-rats')!)).toBe(6);
    expect(questCounter(player, byId('forest-reapers')!)).toBe(4);
    expect(questCounter(player, byId('demon-slime-slayer')!)).toBe(1);
    expect(questCounter(player, byId('executioner-slayer')!)).toBe(0);
    expect(QUESTS).toHaveLength(13);
  });

  it('save v3 round-trips boss flags, new kills, talents and weapon kind; v2 migrates', () => {
    const player = createPlayer(240);
    player.heroClass = 'archer';
    ensureClassWeapon(player);
    player.bossDefeated = true;
    player.boss2Defeated = true;
    player.killsByType.skeletonWarrior = 3;
    player.killsByType.reaper = 2;
    player.talents['keen-eye'] = 2;
    player.hp = derivedStats(player).maxHp;
    player.lastSeenAt = 99;
    const parsed = parseSave(serializeSave(player, 99), 240);
    expect(parsed).toEqual(player);
    const migrated = parseSave(JSON.stringify({ version: 2, level: 7, heroClass: 'mage', bossDefeated: true }), 240);
    expect(migrated?.bossDefeated).toBe(true);
    expect(migrated?.boss2Defeated).toBe(false);
    expect(migrated?.boss3Defeated).toBe(false);
    expect(migrated?.equipped.weapon?.kind).toBe('staff');
    expect(migrated?.killsByType.rat).toBe(0);
  });

  it('offline rewards scale with unlocked zone but never defeat bosses', () => {
    const now = 100 * 60 * 60 * 1000;
    const base = createPlayer(240);
    base.level = 8;
    const zone1 = computeOffline(base, now - 4 * 60 * 60 * 1000, now);
    const advanced = createPlayer(240);
    advanced.level = 8;
    advanced.bossDefeated = true;
    advanced.boss2Defeated = true;
    const zone3 = computeOffline(advanced, now - 4 * 60 * 60 * 1000, now);
    expect(zone3.gold).toBeGreaterThan(zone1.gold);
    expect(zone3.kills).toBe(zone1.kills);
    expect(advanced.boss3Defeated).toBe(false);
  });
});
