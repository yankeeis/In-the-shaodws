import { describe, expect, it } from 'vitest';
import {
  FLOW_ENEMIES, MAIN_QUESTS, SIDE_QUESTS, ZONES, enemyStatsAt, enemyXp,
  guaranteedXpThroughMainQuest, levelFromTotalXp, sideXpAvailableBeforeMainQuest, unlockedZonesAfterMainQuest, validateFlow,
} from '../src/data/flow';

describe('full game flow data', () => {
  it('has no deadlocks: every target in an unlocked zone, unlock chain intact', () => {
    expect(validateFlow()).toEqual([]);
  });
  it('records 24 normal enemies + 4 mini-bosses + 4 bosses, 27 main and 14 side quests', () => {
    expect(FLOW_ENEMIES.filter((e) => e.kind === 'normal')).toHaveLength(24);
    expect(FLOW_ENEMIES.filter((e) => e.kind === 'mini-boss')).toHaveLength(4);
    expect(FLOW_ENEMIES.filter((e) => e.kind === 'boss')).toHaveLength(4);
    expect(MAIN_QUESTS).toHaveLength(27);
    expect(SIDE_QUESTS).toHaveLength(14);
    for (const zone of ZONES.slice(1)) {
      expect(FLOW_ENEMIES.filter((e) => e.zone === zone.id && e.kind === 'normal')).toHaveLength(6);
    }
  });
  it('zones unlock only after the previous boss quest', () => {
    expect(unlockedZonesAfterMainQuest(0)).toEqual(['orutar', 'shoketh']);
    expect(unlockedZonesAfterMainQuest(7)).not.toContain('umdul');
    expect(unlockedZonesAfterMainQuest(8)).toContain('umdul');
    expect(unlockedZonesAfterMainQuest(13)).not.toContain('nashum');
    expect(unlockedZonesAfterMainQuest(14)).toContain('nashum');
    expect(unlockedZonesAfterMainQuest(20)).not.toContain('veinash');
    expect(unlockedZonesAfterMainQuest(21)).toContain('veinash');
  });
  it('enemy scaling follows 75 HP / 9 damage, x1.18 / x1.12, multipliers, XP rule', () => {
    const shoilk = FLOW_ENEMIES.find((e) => e.id === 'shoilk')!;
    expect(enemyStatsAt(shoilk, 1)).toEqual({ hp: 60, damage: 7 });
    const kethgra = FLOW_ENEMIES.find((e) => e.id === 'kethgra')!;
    expect(enemyStatsAt(kethgra, 5).hp).toBe(Math.round(75 * 1.18 ** 4 * 2.5));
    expect(enemyXp(5, 5)).toBe(26);
    expect(enemyXp(1, 5)).toBe(2); // 4 levels weaker: 25% of 10
    expect(enemyXp(2, 5)).toBe(14); // only 3 levels weaker: full
  });
  it('main-chain XP floor keeps the hero within reach of each boss level', () => {
    // Quest rewards + mandatory kills alone (no side quests, no free hunting)
    // plus available side quests must land no more than 3 levels below the next boss; side quests S1-S14
    // and hunting close the rest. Guards against an XP wall deadlock.
    for (const quest of MAIN_QUESTS) {
      const levelBefore = levelFromTotalXp(
        guaranteedXpThroughMainQuest(quest.n - 1) + sideXpAvailableBeforeMainQuest(quest.n));
      expect(quest.suggestedLevel - levelBefore, `quest ${quest.n} ${quest.title}`).toBeLessThanOrEqual(3);
    }
    expect(levelFromTotalXp(guaranteedXpThroughMainQuest(27))).toBeGreaterThanOrEqual(15);
  });
  it('every main quest carries giver, line, reward and what it unlocks', () => {
    for (const quest of MAIN_QUESTS) {
      expect(quest.giver.length).toBeGreaterThan(0);
      expect(quest.line.length).toBeGreaterThan(0);
      expect(quest.unlocks.length).toBeGreaterThan(0);
      expect(quest.xp).toBeGreaterThan(0);
    }
  });
});
