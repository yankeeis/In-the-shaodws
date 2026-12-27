import { describe, expect, it } from 'vitest';
import { balance } from '../src/game/balance';
import {
  DoubleTapTracker,
  contextualAction,
  createPlayer,
  gainXp,
  goalProgress,
  maxHpForLevel,
  parseSave,
  pickAutoTarget,
  rollDamage,
  rollGold,
  serializeSave,
  skillUnlocked,
  xpNeededForLevel,
} from '../src/game/logic';
import { enemyPlacements, resolveSpawn, resourcePlacements, spawnPoints } from '../src/game/zone1';

describe('progression', () => {
  it('levels up with overflow xp and heals', () => {
    const player = createPlayer(240);
    player.hp = 10;
    const gained = gainXp(player, xpNeededForLevel(1) + 5);
    expect(gained).toBe(1);
    expect(player.level).toBe(2);
    expect(player.xp).toBe(5);
    expect(player.hp).toBeGreaterThan(10);
    expect(maxHpForLevel(2)).toBeGreaterThan(maxHpForLevel(1));
  });

  it('rolls crit and normal damage deterministically', () => {
    const crit = rollDamage(1, 1, () => 0);
    const normal = rollDamage(1, 1, () => 0.99);
    expect(crit.crit).toBe(true);
    expect(normal.crit).toBe(false);
    expect(crit.amount).toBeGreaterThan(0);
  });

  it('rolls gold inside enemy range', () => {
    expect(rollGold('goblin', () => 0)).toBe(balance.enemies.goblin.goldMin);
    expect(rollGold('skeleton', () => 0.999)).toBe(balance.enemies.skeleton.goldMax);
  });

  it('unlocks skills at levels 2, 5 and 10', () => {
    expect(balance.skills.map((skill) => skill.unlockLevel)).toEqual([2, 5, 10]);
    expect(skillUnlocked(balance.skills[0]!, 1)).toBe(false);
    expect(skillUnlocked(balance.skills[0]!, 2)).toBe(true);
    expect(skillUnlocked(balance.skills[1]!, 4)).toBe(false);
    expect(skillUnlocked(balance.skills[1]!, 5)).toBe(true);
    expect(skillUnlocked(balance.skills[2]!, 10)).toBe(true);
  });

  it('tracks goal progress', () => {
    const player = createPlayer(240);
    player.kills = balance.goalKills + 3;
    expect(goalProgress(player)).toEqual({ done: balance.goalKills, total: balance.goalKills, complete: true });
  });
});

describe('decisions', () => {
  it('resolves contextual action priority', () => {
    expect(contextualAction({ enemy: true, ore: true, wood: true, npc: true, door: true })).toBe('attack');
    expect(contextualAction({ enemy: false, ore: true, wood: true, npc: true, door: true })).toBe('enter');
    expect(contextualAction({ enemy: false, ore: true, wood: true, npc: true, door: false })).toBe('talk');
    expect(contextualAction({ enemy: false, ore: true, wood: true, npc: false, door: false })).toBe('mine');
    expect(contextualAction({ enemy: false, ore: false, wood: true, npc: false, door: false })).toBe('chop');
    expect(contextualAction({ enemy: false, ore: false, wood: false, npc: false, door: false })).toBe('attack');
  });

  it('auto target prefers enemies and skips dead or far candidates', () => {
    const target = pickAutoTarget(1000, [
      { id: 'wood', kind: 'wood', x: 1040, alive: true },
      { id: 'goblin', kind: 'enemy', x: 1180, alive: true },
      { id: 'dead', kind: 'enemy', x: 1010, alive: false },
      { id: 'far', kind: 'enemy', x: 3000, alive: true },
    ], 1050, 760);
    expect(target?.id).toBe('goblin');
    expect(pickAutoTarget(0, [{ id: 'x', kind: 'ore', x: 900, alive: true }], 1050, 760)).toBeNull();
  });

  it('detects double tap only same direction inside window', () => {
    const tracker = new DoubleTapTracker();
    expect(tracker.tap(1, 1000)).toBe(false);
    expect(tracker.tap(1, 1200)).toBe(true);
    expect(tracker.tap(-1, 1300)).toBe(false);
    expect(tracker.tap(-1, 1900)).toBe(false);
  });
});

describe('save', () => {
  it('round trips versioned save', () => {
    const player = createPlayer(500);
    player.level = 6;
    player.gold = 123;
    player.ore = 7;
    player.lastSeenAt = 42;
    const raw = serializeSave(player, 42);
    expect(JSON.parse(raw).version).toBe(3);
    expect(parseSave(raw, 240)).toEqual(player);
  });

  it('migrates v0 and clamps hostile values', () => {
    const migrated = parseSave(JSON.stringify({ version: 0, level: 3, gold: 50 }), 240);
    expect(migrated?.level).toBe(3);
    expect(migrated?.gold).toBe(50);
    expect(migrated?.autoMode).toBe(false); // Auto off by default
    const clamped = parseSave(JSON.stringify({ version: 1, level: -5, gold: -100, heroX: 999999, hp: 999999 }), 240);
    expect(clamped?.level).toBe(1);
    expect(clamped?.gold).toBe(0);
    expect(clamped?.heroX).toBe(balance.zoneWidth - 60);
    expect(clamped?.hp).toBe(maxHpForLevel(1));
  });

  it('rejects invalid saves', () => {
    expect(parseSave('not json', 240)).toBeNull();
    expect(parseSave(JSON.stringify({ version: 99 }), 240)).toBeNull();
    expect(parseSave(JSON.stringify([1, 2]), 240)).toBeNull();
  });
});

describe('zone 1 layout', () => {
  it('places all four enemy types, not waves, plus ore and wood', () => {
    expect(new Set(enemyPlacements.map((enemy) => enemy.type))).toEqual(new Set(['goblin', 'slime', 'skeleton', 'eye']));
    expect(enemyPlacements.length).toBeGreaterThanOrEqual(10);
    expect(resourcePlacements.some((resource) => resource.type === 'ore')).toBe(true);
    expect(resourcePlacements.some((resource) => resource.type === 'wood')).toBe(true);
    const xs = enemyPlacements.map((enemy) => enemy.x);
    expect([...xs].sort((a, b) => a - b)).toEqual(xs);
  });

  it('enemies are tougher than one or two hero hits', () => {
    for (const enemy of Object.values(balance.enemies)) {
      expect(enemy.maxHp).toBeGreaterThan(balance.hero.baseDamage * 3);
      expect(enemy.damage).toBeGreaterThan(0);
      expect(enemy.aggroRange).toBeGreaterThan(enemy.attackRange);
    }
    expect(balance.hitStopMs).toBe(50);
  });

  it('spawns in zone 1 while town spawn hook stays disabled; village is its own scene', () => {
    expect(resolveSpawn().id).toBe('zone1');
    expect(spawnPoints.find((spawn) => spawn.id === 'town')?.enabled).toBe(false);
  });
});
