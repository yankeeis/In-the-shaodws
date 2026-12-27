import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { CLASS_TALENTS, parseTalentRanks, talentBranches, talentEffects } from '../src/game/talents';
import { SKILL_SPRITES, availableSkillSprites } from '../src/game/skill-sprites';
import { SKILLS } from '../src/game/skills';

describe('class talents', () => {
  it('each class has 3 distinct branches x 3 talents, no shared names', () => {
    const allNames: string[] = [];
    for (const heroClass of ['assassin', 'archer', 'mage'] as const) {
      expect(CLASS_TALENTS[heroClass]).toHaveLength(9);
      expect(talentBranches(heroClass)).toHaveLength(3);
      for (const branch of talentBranches(heroClass)) {
        expect(CLASS_TALENTS[heroClass].filter((t) => t.branch === branch)).toHaveLength(3);
      }
      allNames.push(...CLASS_TALENTS[heroClass].map((t) => t.name));
    }
    expect(new Set(allNames).size).toBe(27);
  });

  it('effects differ per class and scale with ranks', () => {
    const ranks = [5, 0, 0, 5, 0, 0, 5, 0, 0];
    const assassin = talentEffects('assassin', ranks);
    expect(assassin.damageFlat).toBe(10);
    expect(assassin.lifestealPct).toBeCloseTo(0.1);
    expect(assassin.critChance).toBeCloseTo(0.2);
    const archer = talentEffects('archer', ranks);
    expect(archer.rangeBonus).toBe(125);
    expect(archer.lifestealPct).toBe(0);
    const mage = talentEffects('mage', ranks);
    expect(mage.skillDamagePct).toBeCloseTo(0.3);
    expect(mage.damagePct).toBeCloseTo(0.25);
    expect(talentEffects('mage', [0, 5, 0, 0, 0, 0, 0, 0, 0]).slowBonusMs).toBe(2000);
    expect(talentEffects('assassin', [])).toEqual(talentEffects('archer', []));
  });

  it('parses legacy rank arrays safely', () => {
    expect(parseTalentRanks('[1,2,99,-3]')).toEqual([1, 2, 5, 0, 0, 0, 0, 0, 0]);
    expect(parseTalentRanks('junk')).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(parseTalentRanks(null)).toHaveLength(9);
  });
});

describe('skill sprites', () => {
  it('all 9 skills have an available sliced strip on disk', () => {
    const kinds = Object.values(SKILLS).flatMap((defs) => defs.map((d) => d.kind));
    expect(kinds).toHaveLength(9);
    expect(availableSkillSprites()).toHaveLength(9);
    for (const kind of kinds) {
      const spec = SKILL_SPRITES[kind];
      expect(spec.available).toBe(true);
      expect(existsSync(`public/${spec.file}`)).toBe(true);
      expect(spec.frameWidth).toBe(192);
      expect(spec.frames).toBe(6);
    }
  });
});
