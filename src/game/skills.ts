export type SkillKind =
  | 'shadow-dash' | 'dagger-fan' | 'death-dance'
  | 'piercing-arrow' | 'arrow-rain' | 'explosive-arrow'
  | 'fireball' | 'frost-ring' | 'starfall';
export type FirstSkillKind = 'shadow-dash' | 'piercing-arrow' | 'fireball';
export type SkillClass = 'assassin' | 'archer' | 'mage';

export interface SkillDef {
  kind: SkillKind; name: string; description: string; unlockLevel: number;
  cooldownMs: number; damageMultiplier: number; range: number; radius: number;
  /** Hard cap on enemies one cast can damage (99 = everyone in the geometry, per spec). */
  maxTargets: number;
  /** Cap as a share of a normal mob's full HP (1 = the full approved %). */
  maxHpFraction: number;
}

/** Unlocks are earned: 1st skill at level 2, 2nd at 5, 3rd at 10. */
export const SKILL_UNLOCK_LEVELS = [2, 5, 10] as const;

export const SKILLS: Record<SkillClass, readonly [SkillDef, SkillDef, SkillDef]> = {
  assassin: [
    { kind: 'shadow-dash', name: 'Šešėlio kirtis', description: 'Perlekia kiaurai priešus: 200 % žalos ir Kraujo žymė. Nužudžius laukimas dingsta.', unlockLevel: 2, cooldownMs: 4000, damageMultiplier: 2, range: 300, radius: 0, maxTargets: 99, maxHpFraction: 1 },
    { kind: 'dagger-fan', name: 'Kruvinas pusmėnulis', description: '5 kraujo pjūviai po 80 % žalos. Kraujuojančiam prideda dar vieną žymę.', unlockLevel: 5, cooldownMs: 7000, damageMultiplier: 0.8, range: 330, radius: 330, maxTargets: 5, maxHpFraction: 1 },
    { kind: 'death-dance', name: 'Tūkstantis pjūvių', description: 'Dingsta 1 s ir nesužeidžiamas, tada kerta aplink 250 % ir susprogdina Kraują (+50 % už žymę).', unlockLevel: 10, cooldownMs: 14000, damageMultiplier: 2.5, range: 190, radius: 190, maxTargets: 99, maxHpFraction: 1 },
  ],
  archer: [
    { kind: 'piercing-arrow', name: 'Kiaurai', description: 'Strėlė perveria visus eilėje: 220 % žalos ir Taikinio žymė.', unlockLevel: 2, cooldownMs: 4000, damageMultiplier: 2.2, range: 380, radius: 0, maxTargets: 99, maxHpFraction: 1 },
    { kind: 'arrow-rain', name: 'Strėlių lietus', description: '12 strėlių po 50 % per 2 s. Krinta ant pažymėtų, sulėtina, prideda žymę.', unlockLevel: 5, cooldownMs: 9000, damageMultiplier: 0.5, range: 340, radius: 130, maxTargets: 99, maxHpFraction: 1 },
    { kind: 'explosive-arrow', name: 'Sprogstanti strėlė', description: 'Įsminga ir po 0,8 s sprogsta 400 % aplink, susprogdina Taikinį (+50 % už žymę).', unlockLevel: 10, cooldownMs: 14000, damageMultiplier: 4, range: 380, radius: 95, maxTargets: 99, maxHpFraction: 1 },
  ],
  mage: [
    { kind: 'fireball', name: 'Liepsna', description: 'Kamuolys sprogsta 250 %. Sušalusiam priešui 100 % daugiau žalos.', unlockLevel: 2, cooldownMs: 5000, damageMultiplier: 2.5, range: 340, radius: 75, maxTargets: 99, maxHpFraction: 1 },
    { kind: 'frost-ring', name: 'Ledo žiedas', description: '150 % aplink, uždeda Šaltį ir sušaldo 1,5 s. Bosą tik sulėtina.', unlockLevel: 5, cooldownMs: 9000, damageMultiplier: 1.5, range: 180, radius: 180, maxTargets: 99, maxHpFraction: 1 },
    { kind: 'starfall', name: 'Žvaigždės kritimas', description: 'Po 1 s krinta žvaigždė: 600 % ir susprogdina Šaltį (+50 % už žymę).', unlockLevel: 10, cooldownMs: 16000, damageMultiplier: 6, range: 360, radius: 115, maxTargets: 99, maxHpFraction: 1 },
  ],
};

export const FIRST_SKILLS: Record<SkillClass, SkillDef> = {
  assassin: SKILLS.assassin[0], archer: SKILLS.archer[0], mage: SKILLS.mage[0],
};

export const skillUnlocked = (heroClass: SkillClass, index: number, level: number): boolean =>
  level >= (SKILLS[heroClass][index]?.unlockLevel ?? Number.POSITIVE_INFINITY);

export const unlockedSkillCount = (heroClass: SkillClass, level: number): number =>
  SKILLS[heroClass].filter((s) => level >= s.unlockLevel).length;

/** Skills newly unlocked by reaching `level` (for the level-up banner). */
export const skillsUnlockedAt = (heroClass: SkillClass, level: number): SkillDef[] =>
  SKILLS[heroClass].filter((s) => s.unlockLevel === level);

export interface SkillTarget { x: number; alive: boolean; }

/** Landing spot behind the enemy, opposite the side the hero came from. */
export const shadowLanding = (heroX: number, enemyX: number): { x: number; facing: number } => {
  const fromLeft = heroX <= enemyX;
  return { x: enemyX + (fromLeft ? 46 : -46), facing: fromLeft ? -1 : 1 };
};

/** Enemies the piercing arrow passes through, nearest first, all at the full 220%. */
export const pierceHits = <T extends SkillTarget>(heroX: number, facing: number, range: number, targets: readonly T[], maxTargets = 3): { target: T; factor: number }[] =>
  targets
    .filter((t) => t.alive && (t.x - heroX) * facing > 0 && Math.abs(t.x - heroX) <= range)
    .sort((a, b) => Math.abs(a.x - heroX) - Math.abs(b.x - heroX))
    .slice(0, maxTargets)
    .map((target) => ({ target, factor: 1 }));

/** Explosion: everyone in radius takes the full stated percentage. */
export const explosionHits = <T extends SkillTarget>(centerX: number, radius: number, primary: T, targets: readonly T[], maxTargets = 3): { target: T; factor: number }[] =>
  targets
    .filter((t) => t.alive && Math.abs(t.x - centerX) <= radius)
    .sort((a, b) => (a === primary ? -1 : b === primary ? 1 : Math.abs(a.x - centerX) - Math.abs(b.x - centerX)))
    .slice(0, maxTargets)
    .map((target) => ({ target, factor: 1 }));

/** Area skills (frost ring): everyone in radius at the full stated %. */
export const areaHits = <T extends SkillTarget>(centerX: number, radius: number, targets: readonly T[], maxTargets = 3): { target: T; factor: number }[] =>
  targets
    .filter((t) => t.alive && Math.abs(t.x - centerX) <= radius)
    .sort((a, b) => Math.abs(a.x - centerX) - Math.abs(b.x - centerX))
    .slice(0, maxTargets)
    .map((target) => ({ target, factor: 1 }));

export const DEATH_DANCE_STRIKES = 3;

/** Death dance: one strike each on up to 3 nearest distinct enemies. */
export const deathDanceTargets = <T extends SkillTarget>(heroX: number, range: number, targets: readonly T[]): T[] => {
  const inRange = targets
    .filter((t) => t.alive && Math.abs(t.x - heroX) <= range)
    .sort((a, b) => Math.abs(a.x - heroX) - Math.abs(b.x - heroX));
  return inRange.slice(0, DEATH_DANCE_STRIKES);
};

export const FROST_SLOW_MS = 3000;
export const FROST_SLOW_FACTOR = 0.45;
export const slowFactorAt = (slowUntil: number, now: number): number =>
  now < slowUntil ? FROST_SLOW_FACTOR : 1;

/**
 * Animation timing per skill, synced to the hero attack sheet
 * (6 frames at 16 fps = 375 ms; the strike/release frame lands ~190-300 ms).
 * windupMs: hero attack animation plays, telegraph marker is visible,
 *           nothing has been launched yet.
 * castLockMs: hero cannot walk while the cast animation finishes.
 * Damage is only applied at each projectile/wavefront's impact moment,
 * never at button-press time.
 */
export interface SkillFxTiming {
  windupMs: number;
  castLockMs: number;
  /** Shape of the ground telegraph shown during the windup. */
  telegraph: 'landing' | 'fan' | 'marks' | 'line' | 'zone' | 'target' | 'self';
  /** Pixel-shard palette for projectiles, trails and impact bursts. */
  palette: readonly [number, number, number];
}

export const SKILL_FX: Record<SkillKind, SkillFxTiming> = {
  'shadow-dash':     { windupMs: 170, castLockMs: 560, telegraph: 'landing', palette: [0x9a5cff, 0xd84a5a, 0x2a1540] },
  'dagger-fan':      { windupMs: 190, castLockMs: 760, telegraph: 'fan',     palette: [0xd8e6ff, 0x9a5cff, 0x5a3fa8] },
  'death-dance':     { windupMs: 150, castLockMs: 1250, telegraph: 'marks',  palette: [0xff5a6a, 0x9a5cff, 0x2a1540] },
  'piercing-arrow':  { windupMs: 250, castLockMs: 520, telegraph: 'line',    palette: [0x7dffb0, 0xd8ffe2, 0x2a7a4a] },
  'arrow-rain':      { windupMs: 250, castLockMs: 700, telegraph: 'zone',    palette: [0xbfff9a, 0xffe9a8, 0x4a7a2a] },
  'explosive-arrow': { windupMs: 250, castLockMs: 620, telegraph: 'target',  palette: [0xffa63d, 0xff7a2a, 0xfff3c8] },
  'fireball':        { windupMs: 300, castLockMs: 640, telegraph: 'target',  palette: [0xff7a2a, 0xffb03a, 0xfff3c8] },
  'frost-ring':      { windupMs: 300, castLockMs: 760, telegraph: 'self',    palette: [0x9adcff, 0xe8f7ff, 0x3a7ab8] },
  'starfall':        { windupMs: 320, castLockMs: 900, telegraph: 'zone',    palette: [0xc9a0ff, 0xfff3c8, 0x6a3fd1] },
};

/** Ms for a projectile/wavefront travelling `dist` px at `pxPerMs` to arrive. */
export const impactDelayMs = (dist: number, pxPerMs: number): number =>
  Math.round(Math.abs(dist) / Math.max(0.05, pxPerMs));

/**
 * Skill damage against a normal mob is capped to the def's share of its
 * full HP (currently 1 = the full approved percentage). Bosses are exempt
 * in the scene.
 */
export const cappedSkillDamage = (amount: number, targetMaxHp: number, maxHpFraction: number): number =>
  Math.max(1, Math.min(Math.round(amount), Math.floor(targetMaxHp * maxHpFraction)));

/**
 * Cooldown overlay denominator after Veizi steals a skill: the stolen
 * remaining time can exceed the cast's own total (or the never-cast
 * placeholder), which would pin the overlay at a wrong percentage.
 */
export const cooldownTotalAfterSteal = (currentTotal: number, remainingMs: number): number =>
  Math.max(1, currentTotal, Math.ceil(remainingMs));

export interface RainCandidate<T> { target: T; x: number; marks: number; }

/**
 * Arrow-rain zones: marked enemies inside the skill's range first (most
 * marks first), else the group around the primary target, else the primary.
 * A marked enemy beyond range must not be rained on from outside it.
 */
export const arrowRainZones = <T>(
  heroX: number, range: number, radius: number, primaryX: number, primary: T,
  candidates: readonly RainCandidate<T>[],
): T[] => {
  const marked = candidates
    .filter((c) => c.marks > 0 && Math.abs(c.x - heroX) <= range)
    .sort((a, b) => b.marks - a.marks);
  if (marked.length > 0) return marked.map((c) => c.target);
  const group = candidates
    .filter((c) => Math.abs(c.x - primaryX) <= radius)
    .sort((a, b) => Math.abs(a.x - primaryX) - Math.abs(b.x - primaryX));
  return group.length > 0 ? group.map((c) => c.target) : [primary];
};

// --- Assassin mark system (Kraujas): skill 1 marks, 2 strengthens, 3 detonates.
export const BLOOD_MARK_MS = 6000;
export const BLOOD_MARK_MAX = 3;
export const ASSASSIN_COMBO_WINDOW_MS = 1400;
export const ASSASSIN_DAGGERS = 5;
export const DEATH_DANCE_VANISH_MS = 1000;
export const HITSTOP_MS = 50;
export const COMBO_WAVE_RADIUS = 100;
export const COMBO_WAVE_MULTIPLIER = 0.6;

/** Basic attack combo: hits 1-2 are 100%, the third is 150%, then it resets. */
export const assassinComboMultiplier = (step: number): number => (step % 3 === 2 ? 1.5 : 1);
export const nextComboStep = (step: number, lastHitAt: number, now: number): number =>
  now - lastHitAt <= ASSASSIN_COMBO_WINDOW_MS ? (step + 1) % 3 : 0;

/** Add a Kraujas stack (max 3), refreshing the 6 s duration. */
export const addBloodMark = (marks: number, now: number): { marks: number; until: number } => ({
  marks: Math.min(BLOOD_MARK_MAX, Math.max(0, marks) + 1),
  until: now + BLOOD_MARK_MS,
});
export const bloodMarksAt = (marks: number, until: number, now: number): number =>
  now < until ? Math.min(BLOOD_MARK_MAX, Math.max(0, marks)) : 0;
/** Detonation: +50% damage per mark, up to 3 marks (250% -> 625% at 3). */
export const detonationMultiplier = (base: number, marks: number): number =>
  base * (1 + 0.5 * Math.min(BLOOD_MARK_MAX, Math.max(0, marks)));

/** Enemies crossed by the dash path (between start and landing), in hit order. */
export const dashPathTargets = <T extends SkillTarget>(fromX: number, toX: number, targets: readonly T[]): T[] => {
  const lo = Math.min(fromX, toX); const hi = Math.max(fromX, toX);
  return targets.filter((t) => t.alive && t.x >= lo - 24 && t.x <= hi + 24)
    .sort((a, b) => Math.abs(a.x - fromX) - Math.abs(b.x - fromX));
};

/**
 * Auto order for Assassin: detonate at 3 marks, else mark, else strengthen,
 * else detonate early rather than waste a ready finisher on an unmarked foe.
 * Returns skill index or -1 to basic-attack.
 */
export const assassinAutoSkill = (marks: number, ready: readonly boolean[], unlocked: readonly boolean[]): number => {
  const can = (i: number): boolean => Boolean(unlocked[i] && ready[i]);
  if (marks >= BLOOD_MARK_MAX && can(2)) return 2;
  if (marks === 0 && can(0)) return 0;
  if (marks > 0 && marks < BLOOD_MARK_MAX && can(1)) return 1;
  if (marks > 0 && can(2)) return 2;
  if (can(0)) return 0;
  return -1;
};

// --- Shared mark system: Kraujas (Assassin), Taikinys (Archer), Šaltis (Mage).
export const MARK_MS = BLOOD_MARK_MS;
export const MARK_MAX = BLOOD_MARK_MAX;
export const MARK_NAMES: Record<SkillClass, string> = { assassin: 'Kraujas', archer: 'Taikinys', mage: 'Šaltis' };
export const addMark = addBloodMark;
export const marksAt = bloodMarksAt;

export const ARCHER_CHARGE_MS = 600;
export const HOLD_MS: Readonly<Record<SkillClass, number>> = { archer: ARCHER_CHARGE_MS, assassin: 600, mage: 800 };
export const HOLD_BREAK_MS = 250;
export const BACKSTAB_RANGE = 210;
export const BACKSTAB_MULTIPLIER = 2;
export const BACKSTAB_VANISH_MS = 130;
export const ORB_MULTIPLIER = 1.8;
export const ORB_RADIUS = 85;
export const orbDamage = (amount: number, primary: boolean): number => Math.round(amount * ORB_MULTIPLIER * (primary ? 1 : 0.5));
export const backstabX = (heroX: number, enemyX: number, gap: number, clamp: (x: number) => number): number => {
  const side = enemyX >= heroX ? 1 : -1;
  const behind = clamp(enemyX + side * gap);
  return (behind - enemyX) * side >= gap * 0.5 ? behind : clamp(enemyX - side * gap);
};
export const ARCHER_RAIN_ARROWS = 12;
export const ARCHER_RAIN_MS = 2000;
export const ARCHER_RAIN_SLOW_MS = 2000;
export const EXPLOSIVE_FUSE_MS = 800;
/** Holding the attack button 0.6 s charges the shot to 200%. */
export const chargedShotMultiplier = (heldMs: number): number => (heldMs >= ARCHER_CHARGE_MS ? 2 : 1);

/**
 * Auto order for Archer: detonate at 3 Taikinys, else mark with Kiaurai,
 * else strengthen with rain, else detonate early.
 */
export const archerAutoSkill = assassinAutoSkill;

export const FROST_FREEZE_MS = 1500;
export const STARFALL_DELAY_MS = 1000;
/** Liepsna against a frozen (Šaltis-marked/frozen) enemy: +100% damage. */
export const flameMultiplier = (base: number, frozen: boolean): number => (frozen ? base * 2 : base);
export const isFrozenAt = (frozenUntil: number, now: number): boolean => now < frozenUntil;
/** Enemy speed factor: frozen normal mobs stop; bosses are only slowed. */
export const freezeSpeedFactor = (frozenUntil: number, slowUntil: number, now: number, isBoss: boolean): number => {
  if (isFrozenAt(frozenUntil, now)) return isBoss ? 0.35 : 0;
  return slowFactorAt(slowUntil, now);
};

/**
 * Auto order for Mage (reversed): 2 Ledo žiedas marks/freezes first,
 * 1 Liepsna strengthens on frozen, 3 Žvaigždės kritimas detonates at 3.
 */
export const mageAutoSkill = (marks: number, ready: readonly boolean[], unlocked: readonly boolean[]): number => {
  const can = (i: number): boolean => Boolean(unlocked[i] && ready[i]);
  if (marks >= MARK_MAX && can(2)) return 2;
  if (marks === 0 && can(1)) return 1;
  if (marks > 0 && marks < MARK_MAX && can(0)) return 0;
  if (marks > 0 && can(1)) return 1;
  if (marks > 0 && can(2)) return 2;
  if (can(1)) return 1;
  return -1;
};
