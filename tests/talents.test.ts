import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { CLASS_TALENTS, buyTalentRank, emptyTalentState, freeTalentPoints, loadTalentState, resetTalents, talentBranches, talentEffects, talentRankPrice } from '../src/game/talents';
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

  it('effects scale with ranks and unlock perks at 10 and 25', () => {
    const at = (rank: number) => talentEffects('assassin', [0, 0, 0, rank, 0, 0, 0, 0, 0]);
    expect(at(9).killHealPct).toBe(0);
    expect(at(10).killHealPct).toBeCloseTo(0.05);
    expect(at(25).lifestealPct).toBeCloseTo(0.1);
    expect(at(25).secondWindMs).toBe(90000);
    for (const heroClass of ['assassin', 'archer', 'mage'] as const) {
      for (const talent of CLASS_TALENTS[heroClass]) expect(talent.perks).toHaveLength(2);
    }
  });

  it('spends free points first, then gold, up to level + 2', () => {
    const state = emptyTalentState();
    expect(freeTalentPoints(state, 1)).toBe(2);
    expect(buyTalentRank(state, 0, 1, 0)).toBe(0);
    expect(buyTalentRank(state, 0, 1, 0)).toBe(0);
    expect(buyTalentRank(state, 0, 1, 0)).toBeNull();
    expect(buyTalentRank(state, 0, 1, 100)).toBe(talentRankPrice(2));
    expect(buyTalentRank(state, 0, 1, 1000)).toBeNull();
    expect(resetTalents(state)).toBe(talentRankPrice(2));
    expect(freeTalentPoints(state, 1)).toBe(2);
  });

  it('migrates old ranks without making the hero weaker', () => {
    const state = loadTalentState('assassin', null, '[0,0,0,5,0,0,0,0,5]');
    expect(talentEffects('assassin', state.ranks).lifestealPct).toBeGreaterThanOrEqual(0.1);
    expect(talentEffects('assassin', state.ranks).damagePct).toBeGreaterThanOrEqual(0.25);
    expect(freeTalentPoints(state, 10)).toBeGreaterThanOrEqual(0);
    expect(loadTalentState('archer', null, 'junk').ranks).toHaveLength(9);
    expect(loadTalentState('archer', JSON.stringify(state), null)).toEqual(state);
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
