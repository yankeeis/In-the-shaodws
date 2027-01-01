import { describe, expect, it } from 'vitest';
import { backstabX, orbDamage, FIRST_SKILLS, explosionHits, pierceHits, shadowLanding } from '../src/game/skills';

describe('first skills', () => {
  it('each class has a distinct first skill', () => {
    expect(FIRST_SKILLS.assassin).toMatchObject({ kind: 'shadow-dash', name: 'Šešėlio kirtis' });
    expect(FIRST_SKILLS.archer).toMatchObject({ kind: 'piercing-arrow', name: 'Kiaurai' });
    expect(FIRST_SKILLS.mage).toMatchObject({ kind: 'fireball', name: 'Liepsna' });
  });

  it('shadow dash lands behind the enemy facing it', () => {
    expect(shadowLanding(100, 200)).toEqual({ x: 246, facing: -1 });
    expect(shadowLanding(300, 200)).toEqual({ x: 154, facing: 1 });
  });

  it('piercing arrow passes through a line at full 220%, ignores behind/dead/far', () => {
    const targets = [
      { x: 300, alive: true }, { x: 180, alive: true }, { x: 240, alive: true },
      { x: 60, alive: true }, { x: 220, alive: false }, { x: 600, alive: true },
    ];
    const hits = pierceHits(100, 1, 380, targets);
    expect(hits.map((h) => h.target.x)).toEqual([180, 240, 300]);
    expect(hits.map((h) => h.factor)).toEqual([1, 1, 1]); // approved % for everyone, no falloff
    expect(pierceHits(100, -1, 380, targets).map((h) => h.target.x)).toEqual([60]);
  });

  it('explosion hits everyone in radius at full damage', () => {
    const primary = { x: 200, alive: true };
    const targets = [primary, { x: 260, alive: true }, { x: 400, alive: true }, { x: 210, alive: false }];
    const hits = explosionHits(200, 95, primary, targets);
    expect(hits).toEqual([{ target: primary, factor: 1 }, { target: targets[1], factor: 1 }]);
  });
});

import { SKILLS, areaHits, cappedSkillDamage, deathDanceTargets, skillUnlocked, skillsUnlockedAt, slowFactorAt, unlockedSkillCount } from '../src/game/skills';

describe('all class skills', () => {
  it('9 distinct skills with spec names, unlocks 2/5/10, growing cooldowns', () => {
    expect(SKILLS.assassin.map((s) => s.name)).toEqual(['Šešėlio kirtis', 'Kruvinas pusmėnulis', 'Tūkstantis pjūvių']);
    expect(SKILLS.archer.map((s) => s.name)).toEqual(['Kiaurai', 'Strėlių lietus', 'Sprogstanti strėlė']);
    expect(SKILLS.mage.map((s) => s.name)).toEqual(['Liepsna', 'Ledo žiedas', 'Žvaigždės kritimas']);
    const kinds = Object.values(SKILLS).flat().map((s) => s.kind);
    expect(new Set(kinds).size).toBe(9);
    for (const list of Object.values(SKILLS)) {
      expect(list.map((s) => s.unlockLevel)).toEqual([2, 5, 10]);
      expect(list[0].cooldownMs).toBeLessThan(list[1].cooldownMs);
      expect(list[1].cooldownMs).toBeLessThan(list[2].cooldownMs);
      for (const s of list) { expect(s.damageMultiplier).toBeGreaterThan(0); expect(s.range).toBeGreaterThan(0); }
    }
  });

  it('locks enforced by level; existing high-level save has all unlocked', () => {
    for (const cls of ['assassin', 'archer', 'mage'] as const) {
      expect([0, 1, 2].map((i) => skillUnlocked(cls, i, 1))).toEqual([false, false, false]);
      expect([0, 1, 2].map((i) => skillUnlocked(cls, i, 2))).toEqual([true, false, false]);
      expect([0, 1, 2].map((i) => skillUnlocked(cls, i, 5))).toEqual([true, true, false]);
      expect([0, 1, 2].map((i) => skillUnlocked(cls, i, 10))).toEqual([true, true, true]);
      expect(unlockedSkillCount(cls, 20)).toBe(3);
      expect(skillsUnlockedAt(cls, 2).map((s) => s.name)).toEqual([SKILLS[cls][0].name]);
      expect(skillsUnlockedAt(cls, 3)).toEqual([]);
    }
  });

  it('area skills hit only capped nearest targets in radius, at full %', () => {
    const targets = [{ x: 50, alive: true }, { x: 150, alive: true }, { x: 400, alive: true }, { x: 120, alive: false }];
    expect(areaHits(100, 100, targets).map((h) => h.target.x)).toEqual([50, 150]);
    expect(areaHits(100, 40, targets)).toEqual([]);
    const crowd = [0, 20, 40, 60, 80].map((x) => ({ x, alive: true }));
    const hits = areaHits(0, 130, crowd, 3);
    expect(hits.map((h) => h.target.x)).toEqual([0, 20, 40]);
    expect(hits.map((h) => h.factor)).toEqual([1, 1, 1]);
  });

  it('death dance: one strike each on up to 3 distinct nearest, never cycles', () => {
    const a = { x: 150, alive: true }; const b = { x: 220, alive: true }; const far = { x: 900, alive: true };
    expect(deathDanceTargets(100, 260, [b, far, a])).toEqual([a, b]);
    expect(deathDanceTargets(100, 260, [a])).toEqual([a]);
    expect(deathDanceTargets(100, 260, [far])).toEqual([]);
  });

  it('archer spec: Taikinys, cooldowns 4/9/14, 220% / 12x50% / 400% detonate', () => {
    expect(SKILLS.archer.map((x) => x.cooldownMs)).toEqual([4000, 9000, 14000]);
    expect(SKILLS.archer.map((x) => x.damageMultiplier)).toEqual([2.2, 0.5, 4]);
    expect(ARCHER_RAIN_ARROWS).toBe(12);
    expect(ARCHER_RAIN_MS).toBe(2000);
    expect(EXPLOSIVE_FUSE_MS).toBe(800);
    expect(detonationMultiplier(4, 3)).toBe(10); // 400% -> 1000% at 3 marks
  });

  it('mage spec: reversed order, cooldowns 5/9/16, 250% / 150% freeze / 600%', () => {
    expect(SKILLS.mage.map((x) => x.cooldownMs)).toEqual([5000, 9000, 16000]);
    expect(SKILLS.mage.map((x) => x.damageMultiplier)).toEqual([2.5, 1.5, 6]);
    expect(FROST_FREEZE_MS).toBe(1500);
    expect(STARFALL_DELAY_MS).toBe(1000);
    expect(flameMultiplier(2.5, true)).toBe(5); // +100% on frozen
    expect(flameMultiplier(2.5, false)).toBe(2.5);
    expect(detonationMultiplier(6, 3)).toBe(15); // 600% -> 1500% at 3 marks
  });

  it('charged shot: hold 0.6 s = 200%, tap = 100%', () => {
    expect(chargedShotMultiplier(0)).toBe(1);
    expect(chargedShotMultiplier(599)).toBe(1);
    expect(chargedShotMultiplier(600)).toBe(2);
    expect(chargedShotMultiplier(2000)).toBe(2);
  });

  it('freeze: normal mob stops, boss only slowed, then thaws', () => {
    expect(freezeSpeedFactor(5000, 5000, 4000, false)).toBe(0);
    expect(freezeSpeedFactor(5000, 5000, 4000, true)).toBe(0.35);
    expect(isFrozenAt(5000, 4999)).toBe(true);
    expect(isFrozenAt(5000, 5000)).toBe(false);
    expect(freezeSpeedFactor(0, 0, 4000, false)).toBe(1);
  });

  it('auto order: archer mark-strengthen-detonate, mage 2-1-3', () => {
    const all = [true, true, true];
    expect(archerAutoSkill(0, all, all)).toBe(0);
    expect(archerAutoSkill(1, all, all)).toBe(1);
    expect(archerAutoSkill(3, all, all)).toBe(2);
    expect(mageAutoSkill(0, all, all)).toBe(1); // Ledo žiedas marks first
    expect(mageAutoSkill(1, all, all)).toBe(0); // Liepsna on frozen
    expect(mageAutoSkill(2, all, all)).toBe(0);
    expect(mageAutoSkill(3, all, all)).toBe(2); // detonate
    expect(mageAutoSkill(0, all, [true, false, false])).toBe(-1);
  });

  it('frost slow factor applies only while active', () => {
    expect(slowFactorAt(5000, 4000)).toBe(0.45);
    expect(slowFactorAt(5000, 5000)).toBe(1);
  });
});

import { SKILL_FX, impactDelayMs } from '../src/game/skills';
describe('skill animation timing', () => {
  it('every skill has a readable windup telegraph before impact', () => {
    for (const list of Object.values(SKILLS)) for (const s of list) {
      const fx = SKILL_FX[s.kind];
      expect(fx.windupMs).toBeGreaterThanOrEqual(150);
      expect(fx.castLockMs).toBeGreaterThan(fx.windupMs);
      expect(fx.palette).toHaveLength(3);
    }
    expect(new Set(Object.values(SKILL_FX).map((f) => f.telegraph)).size).toBeGreaterThanOrEqual(6);
  });
  it('impact delay grows with distance (damage lands with the projectile)', () => {
    expect(impactDelayMs(0, 0.6)).toBe(0);
    expect(impactDelayMs(180, 0.6)).toBe(300);
    expect(impactDelayMs(-180, 0.6)).toBe(300);
  });
});

import { ARCHER_RAIN_ARROWS, ARCHER_RAIN_MS, ASSASSIN_DAGGERS, BLOOD_MARK_MAX, BLOOD_MARK_MS, EXPLOSIVE_FUSE_MS, FROST_FREEZE_MS, STARFALL_DELAY_MS, addBloodMark, archerAutoSkill, assassinAutoSkill, assassinComboMultiplier, bloodMarksAt, chargedShotMultiplier, dashPathTargets, detonationMultiplier, flameMultiplier, freezeSpeedFactor, isFrozenAt, mageAutoSkill, nextComboStep } from '../src/game/skills';

describe('assassin mark system (Kraujas)', () => {
  it('spec numbers: cooldowns 4/7/14 s, 200% dash, 5x80% daggers, 250% dance', () => {
    expect(SKILLS.assassin.map((s) => s.cooldownMs)).toEqual([4000, 7000, 14000]);
    expect(SKILLS.assassin.map((s) => s.damageMultiplier)).toEqual([2, 0.8, 2.5]);
    expect(ASSASSIN_DAGGERS).toBe(5);
    expect(SKILLS.assassin.map((s) => s.unlockLevel)).toEqual([2, 5, 10]);
  });

  it('basic combo: 100%, 100%, 150%, then resets; pause resets too', () => {
    expect([0, 1, 2].map(assassinComboMultiplier)).toEqual([1, 1, 1.5]);
    expect(nextComboStep(0, 1000, 1500)).toBe(1);
    expect(nextComboStep(1, 1000, 1500)).toBe(2);
    expect(nextComboStep(2, 1000, 1500)).toBe(0);
    expect(nextComboStep(2, 1000, 1000 + 5000)).toBe(0);
  });

  it('Kraujas stacks to 3, lasts 6 s, refreshes, then expires', () => {
    let mark = addBloodMark(0, 1000);
    expect(mark).toEqual({ marks: 1, until: 1000 + BLOOD_MARK_MS });
    mark = addBloodMark(mark.marks, 2000);
    mark = addBloodMark(mark.marks, 3000);
    expect(mark.marks).toBe(BLOOD_MARK_MAX);
    expect(addBloodMark(mark.marks, 4000).marks).toBe(BLOOD_MARK_MAX);
    expect(bloodMarksAt(3, mark.until, mark.until - 1)).toBe(3);
    expect(bloodMarksAt(3, mark.until, mark.until)).toBe(0);
  });

  it('detonation adds +50% per mark: 250% base -> 625% at 3 marks', () => {
    expect(detonationMultiplier(2.5, 0)).toBe(2.5);
    expect(detonationMultiplier(2.5, 1)).toBe(3.75);
    expect(detonationMultiplier(2.5, 3)).toBe(6.25);
    expect(detonationMultiplier(2.5, 9)).toBe(6.25);
  });

  it('dash hits everyone crossed, in path order, either direction', () => {
    const targets = [{ x: 150, alive: true }, { x: 260, alive: true }, { x: 500, alive: true }, { x: 200, alive: false }];
    expect(dashPathTargets(100, 324, targets).map((t) => t.x)).toEqual([150, 260]);
    expect(dashPathTargets(324, 100, targets).map((t) => t.x)).toEqual([260, 150]);
  });

  it('auto order: mark, strengthen, detonate at 3', () => {
    const all = [true, true, true];
    expect(assassinAutoSkill(0, all, all)).toBe(0);
    expect(assassinAutoSkill(1, all, all)).toBe(1);
    expect(assassinAutoSkill(2, all, all)).toBe(1);
    expect(assassinAutoSkill(3, all, all)).toBe(2);
    expect(assassinAutoSkill(3, [true, true, false], all)).toBe(0); // finisher on cooldown
    expect(assassinAutoSkill(0, [false, true, true], all)).toBe(-1); // wait to mark
    expect(assassinAutoSkill(1, all, [true, false, false])).toBe(0); // locked skills skipped
  });
});

import { arrowRainZones, cooldownTotalAfterSteal } from '../src/game/skills';

describe('arrow rain zones and stolen cooldown', () => {
  it('marked enemies beyond skill range are not rained on', () => {
    const near = { x: 300, alive: true }; const farMarked = { x: 560, alive: true };
    const candidates = [
      { target: farMarked, x: farMarked.x, marks: 3 },
      { target: near, x: near.x, marks: 0 },
    ];
    // Hero at 100, range 340: farMarked is 460 away, so the group around
    // the primary (near) is used instead of raining outside the range.
    expect(arrowRainZones(100, 340, 130, near.x, near, candidates)).toEqual([near]);
    const nearMarked = { x: 320, alive: true };
    expect(arrowRainZones(100, 340, 130, near.x, near, [
      { target: farMarked, x: farMarked.x, marks: 3 },
      { target: nearMarked, x: nearMarked.x, marks: 1 },
      { target: near, x: near.x, marks: 0 },
    ])).toEqual([nearMarked]);
    expect(arrowRainZones(100, 340, 130, near.x, near, [])).toEqual([near]);
  });

  it('stolen cooldown overlay total covers the stolen remaining time', () => {
    expect(cooldownTotalAfterSteal(1, 5000)).toBe(5000); // never cast before
    expect(cooldownTotalAfterSteal(14000, 5000)).toBe(14000);
    expect(cooldownTotalAfterSteal(4000, 6500.2)).toBe(6501);
  });
});

describe('held attacks', () => {
  const open = (x: number): number => x;
  it('lands behind the enemy, or in front when a wall leaves no room', () => {
    expect(backstabX(100, 200, 46, open)).toBe(246);
    expect(backstabX(300, 200, 46, open)).toBe(154);
    expect(backstabX(100, 200, 46, (x) => Math.min(x, 210))).toBe(154);
  });
  it('orb hurts neighbours for half', () => {
    expect(orbDamage(100, true)).toBe(180);
    expect(orbDamage(100, false)).toBe(90);
  });
});
