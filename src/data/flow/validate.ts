import { FLOW_ENEMIES, enemyById, enemyXp } from './enemies';
import { MAIN_QUESTS, SIDE_QUESTS } from './quests';
import { ZONES, zoneById, zoneOrder, type ZoneId } from './zones';
// Deadlock validation for the flow data. Pure functions, used by tests now
// and by the implementation later. A quest is reachable when every target
// sits in a zone already unlocked at that point of the main chain.
export function unlockedZonesAfterMainQuest(doneThrough: number): ZoneId[] {
  return ZONES.filter((z) => z.unlockedByMainQuest === null || doneThrough >= z.unlockedByMainQuest)
    .map((z) => z.id);
}
export interface FlowProblem { where: string; problem: string }
export function validateFlow(): FlowProblem[] {
  const problems: FlowProblem[] = [];
  // Enemy ids unique, bosses match zone table, levels inside zone range.
  const ids = new Set<string>();
  for (const e of FLOW_ENEMIES) {
    if (ids.has(e.id)) problems.push({ where: e.id, problem: 'duplicate enemy id' });
    ids.add(e.id);
    const zone = zoneById(e.zone);
    if (e.level !== null && (e.level < zone.levelMin || e.level > zone.levelMax)) {
      problems.push({ where: e.id, problem: `level ${e.level} outside ${zone.name} ${zone.levelMin}-${zone.levelMax}` });
    }
    if (e.kind === 'normal' && (e.hpMult === null || e.damageMult === null || !e.drop)) {
      problems.push({ where: e.id, problem: 'normal enemy missing multiplier or drop' });
    }
  }
  for (const z of ZONES) {
    if (z.miniBossId && enemyById(z.miniBossId)?.kind !== 'mini-boss') problems.push({ where: z.id, problem: 'mini-boss mismatch' });
    if (z.bossId && enemyById(z.bossId)?.kind !== 'boss') problems.push({ where: z.id, problem: 'boss mismatch' });
    if (z.unlockedByMainQuest !== null) {
      const unlockQuest = MAIN_QUESTS.find((q) => q.n === z.unlockedByMainQuest);
      const prevZone = ZONES[zoneOrder(z.id) - 1];
      if (!unlockQuest || !unlockQuest.targets.some((t) => t.type === 'kill' && t.id === prevZone?.bossId)) {
        problems.push({ where: z.id, problem: 'zone unlock quest does not kill previous boss' });
      }
    }
  }
  // Main chain: sequential numbers, targets in zones unlocked BEFORE the
  // quest (quest n runs with quests < n done), kill targets exist and live
  // in the stated zone, suggested level inside the zone range (orutar exempt).
  MAIN_QUESTS.forEach((quest, i) => {
    if (quest.n !== i + 1) problems.push({ where: quest.id, problem: 'main quest numbering gap' });
    const unlocked = unlockedZonesAfterMainQuest(quest.n - 1);
    for (const target of quest.targets) {
      if (!unlocked.includes(target.zone)) {
        problems.push({ where: quest.id, problem: `target ${target.id} in locked zone ${target.zone}` });
      }
      if (target.type === 'kill') {
        const enemy = enemyById(target.id);
        if (!enemy) problems.push({ where: quest.id, problem: `unknown kill target ${target.id}` });
        else if (enemy.zone !== target.zone) problems.push({ where: quest.id, problem: `${target.id} lives in ${enemy.zone}, quest says ${target.zone}` });
      }
      if (target.count < 1) problems.push({ where: quest.id, problem: 'target count < 1' });
    }
    const zone = zoneById(quest.zone);
    if (quest.zone !== 'orutar' && (quest.suggestedLevel < zone.levelMin || quest.suggestedLevel > zone.levelMax)) {
      problems.push({ where: quest.id, problem: `suggested level ${quest.suggestedLevel} outside ${zone.name} range` });
    }
    if (i > 0 && quest.suggestedLevel < (MAIN_QUESTS[i - 1]?.suggestedLevel ?? 0)) {
      problems.push({ where: quest.id, problem: 'suggested level goes backwards' });
    }
  });
  // Side quests: available only after their main-quest gate, targets in zones
  // unlocked by then, required level not above what that point allows
  // (zone max of the latest unlocked zone + margin for grinding).
  for (const side of SIDE_QUESTS) {
    const unlocked = unlockedZonesAfterMainQuest(side.afterMainQuest);
    for (const target of side.targets) {
      // Long-term quests (S13 tablets) legitimately point into zones that
      // unlock later; they complete progressively, never blocking the main chain.
      if (side.longTerm) continue;
      if (!unlocked.includes(target.zone)) {
        problems.push({ where: side.id, problem: `target ${target.id} in locked zone ${target.zone} at gate ${side.afterMainQuest}` });
      }
    }
    const maxZoneLevel = Math.max(...unlocked.map((z) => zoneById(z).levelMax));
    if (side.requiredLevel > maxZoneLevel) {
      problems.push({ where: side.id, problem: `required level ${side.requiredLevel} above unlocked content (${maxZoneLevel})` });
    }
  }
  return problems;
}
/** XP needed to go from level L to L+1 (existing game curve). */
export const xpToNextLevel = (level: number): number => 40 * level ** 1.5;
export function levelFromTotalXp(totalXp: number): number {
  let level = 1; let rest = totalXp;
  while (rest >= xpToNextLevel(level)) { rest -= xpToNextLevel(level); level++; }
  return level;
}
/** XP guaranteed by the main chain alone up to and including quest n:
 *  quest rewards + mandatory kill XP (at suggested level). Side quests and
 *  free hunting are extra, so this is a floor, not the expected level. */
export function guaranteedXpThroughMainQuest(n: number): number {
  let xp = 0;
  for (const quest of MAIN_QUESTS) {
    if (quest.n > n) break;
    xp += quest.xp;
    for (const target of quest.targets) {
      if (target.type !== 'kill') continue;
      const enemy = enemyById(target.id);
      if (!enemy) continue;
      const enemyLevel = enemy.level ?? Math.min(quest.suggestedLevel, zoneById(enemy.zone).levelMax);
      xp += enemyXp(enemyLevel, quest.suggestedLevel) * target.count;
    }
  }
  return xp;
}
/** Side-quest XP already available before main quest n (excl. daily S14;
 *  S13 counted only for tablets in zones unlocked by then). */
export function sideXpAvailableBeforeMainQuest(n: number): number {
  let xp = 0;
  for (const side of SIDE_QUESTS) {
    if (side.repeatable === 'daily' || side.afterMainQuest >= n) continue;
    if (side.longTerm) {
      const unlocked = unlockedZonesAfterMainQuest(n - 1);
      xp += side.targets.filter((t) => unlocked.includes(t.zone)).reduce((sum, t) => sum + 50 * t.count, 0);
    } else xp += side.xp;
  }
  return xp;
}
