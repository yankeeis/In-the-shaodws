import { GEAR_SLOT_NAMES, GEAR_SLOT_UNLOCK, GEAR_SLOTS, GEAR_TIER_UNLOCK_LEVELS, gearName } from './gear';
import { skillsUnlockedAt } from './skills';
import type { SkillClass } from './skills';

/** Everything that becomes available exactly at this level, in Lithuanian. */
export const unlocksAtLevel = (level: number, heroClass: SkillClass): string[] => {
  const unlocks: string[] = [];
  for (const skill of skillsUnlockedAt(heroClass, level)) {
    unlocks.push(`Naujas gebėjimas: ${skill.name}`);
  }
  for (const slot of GEAR_SLOTS) {
    if (GEAR_SLOT_UNLOCK[slot] === level && level > 1) {
      unlocks.push(`Pas Dulkan atsirado: ${GEAR_SLOT_NAMES[slot].toLowerCase()}`);
    }
  }
  const tierIndex = GEAR_TIER_UNLOCK_LEVELS.indexOf(level as (typeof GEAR_TIER_UNLOCK_LEVELS)[number]);
  if (tierIndex > 0) {
    unlocks.push(`Pas Dulkan nauji daiktai: ${gearName('weapon', tierIndex + 1, heroClass)} ir kiti`);
  }
  if (level === 5) unlocks.push('Talentai: nauja eilė');
  return unlocks;
};
