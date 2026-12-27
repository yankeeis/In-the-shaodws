export type EnemyType =
  | 'goblin' | 'slime' | 'skeleton' | 'eye'
  | 'rat' | 'skeletonWarrior' | 'warlock' | 'caveSlime'
  | 'advancedGoblin' | 'eliteGoblin' | 'reaper' | 'forestWarlock';
export type HeroClassId = 'assassin' | 'mage' | 'archer';
export type ResourceType = 'ore' | 'wood';
export type SkillId =
  | 'slash' | 'whirl' | 'shadow'
  | 'piercing' | 'volley' | 'arrowRain'
  | 'fireball' | 'frostRing' | 'meteor';

export interface EnemyBalance {
  readonly sheetKey: string;
  readonly maxHp: number;
  readonly damage: number;
  readonly speed: number;
  readonly xp: number;
  readonly goldMin: number;
  readonly goldMax: number;
  readonly aggroRange: number;
  readonly attackRange: number;
  readonly attackCooldownMs: number;
  readonly scale: number;
  readonly hover: number;
  readonly eyeCount: number;
  readonly elite?: boolean;
  readonly tint?: number;
  readonly attackAnim?: string;
  readonly hurtAnim?: string;
  readonly runAnim?: string;
}

export interface SkillBalance {
  readonly id: SkillId;
  readonly unlockLevel: number;
  readonly cooldownMs: number;
  readonly damageMultiplier: number;
  readonly range: number;
  readonly areaOfEffect: boolean;
  readonly projectile?: 'arrow' | 'fireball' | 'meteor';
  readonly pierce?: boolean;
  readonly radius?: number;
  readonly slowMs?: number;
  readonly slowFactor?: number;
}

export type BossAttackId =
  | 'slam' | 'rock' | 'laser'
  | 'cleave' | 'lavaPools' | 'leapSlam'
  | 'axeCleave' | 'spirits' | 'guillotine';
export type BossId = 1 | 2 | 3;

export interface BossAttackBalance {
  readonly damage: number;
  readonly windupMs: number;
  readonly recoveryMs: number;
}

export interface BossBalance {
  readonly sheetKey: string;
  readonly maxHp: number;
  readonly speed: number;
  readonly xp: number;
  readonly gold: number;
  readonly requiredKills: number;
  readonly requiredLevel: number;
  readonly arenaWidth: number;
  readonly attackIntervalMs: number;
  readonly enrageHpFraction: number;
  readonly enrageAttackIntervalMs: number;
  readonly attacks: Readonly<Partial<Record<BossAttackId, BossAttackBalance>>>;
  readonly slamWidth: number;
  readonly rockRadius: number;
  readonly laserDurationMs: number;
  readonly laserJumpClearance: number;
}

export interface Balance {
  readonly hero: {
    readonly baseMaxHp: number;
    readonly hpPerLevel: number;
    readonly baseDamage: number;
    readonly damagePerLevel: number;
    readonly speed: number;
    readonly jumpVelocity: number;
    readonly gravity: number;
    readonly attackRange: number;
    readonly attackCooldownMs: number;
    readonly critChance: number;
    readonly critMultiplier: number;
    readonly dodgeSpeed: number;
    readonly dodgeMs: number;
    readonly dodgeCooldownMs: number;
    readonly regenPerSecond: number;
    readonly regenDelayMs: number;
  };
  readonly enemies: Readonly<Record<EnemyType, EnemyBalance>>;
  readonly resources: Readonly<Record<ResourceType, { readonly maxHp: number; readonly respawnMs: number }>>;
  readonly skills: readonly SkillBalance[];
  readonly classSkills: Readonly<Record<HeroClassId, readonly SkillBalance[]>>;
  readonly classMods: Readonly<Record<HeroClassId, { readonly damage: number; readonly maxHp: number; readonly critChance: number; readonly attackCooldown: number; readonly range: number }>>;
  readonly zoneWidth: number;
  readonly goalKills: number;
  readonly goalBonusGold: number;
  readonly enemyRespawnMs: number;
  readonly hitStopMs: number;
  readonly boss: BossBalance;
  readonly bosses: Readonly<Record<BossId, BossBalance>>;
}

export const balance: Balance = {
  hero: {
    baseMaxHp: 130,
    hpPerLevel: 14,
    baseDamage: 15,
    damagePerLevel: 2,
    speed: 215,
    jumpVelocity: 640,
    gravity: 1550,
    attackRange: 92,
    attackCooldownMs: 520,
    critChance: 0.15,
    critMultiplier: 1.8,
    dodgeSpeed: 520,
    dodgeMs: 240,
    dodgeCooldownMs: 900,
    regenPerSecond: 3,
    regenDelayMs: 5000,
  },
  enemies: {
    goblin: { sheetKey: 'fantasy-basic-goblin', maxHp: 88, damage: 11, speed: 92, xp: 16, goldMin: 4, goldMax: 9, aggroRange: 330, attackRange: 56, attackCooldownMs: 1150, scale: 2.6, hover: 0, eyeCount: 2 },
    slime: { sheetKey: 'fantasy-slime', maxHp: 118, damage: 13, speed: 62, xp: 20, goldMin: 5, goldMax: 11, aggroRange: 300, attackRange: 58, attackCooldownMs: 1350, scale: 2.6, hover: 0, eyeCount: 2 },
    skeleton: { sheetKey: 'fantasy-skeleton', maxHp: 165, damage: 18, speed: 78, xp: 30, goldMin: 8, goldMax: 16, aggroRange: 360, attackRange: 62, attackCooldownMs: 1250, scale: 2.7, hover: 0, eyeCount: 2 },
    eye: { sheetKey: 'fantasy-evil-eye', maxHp: 74, damage: 16, speed: 105, xp: 26, goldMin: 7, goldMax: 15, aggroRange: 390, attackRange: 64, attackCooldownMs: 1050, scale: 2.6, hover: 46, eyeCount: 1 },
    rat: { sheetKey: 'dark-rat', maxHp: 150, damage: 18, speed: 132, xp: 44, goldMin: 12, goldMax: 24, aggroRange: 380, attackRange: 58, attackCooldownMs: 980, scale: 2.5, hover: 0, eyeCount: 2 },
    caveSlime: { sheetKey: 'fantasy-slime', maxHp: 230, damage: 22, speed: 70, xp: 58, goldMin: 16, goldMax: 30, aggroRange: 340, attackRange: 62, attackCooldownMs: 1250, scale: 3.1, hover: 0, eyeCount: 2, tint: 0x3a5a8a },
    warlock: { sheetKey: 'fantasy-warlock', maxHp: 190, damage: 27, speed: 84, xp: 72, goldMin: 20, goldMax: 38, aggroRange: 430, attackRange: 66, attackCooldownMs: 1180, scale: 2.8, hover: 0, eyeCount: 2, tint: 0x4a2b5c },
    skeletonWarrior: { sheetKey: 'skeleton-warrior', maxHp: 520, damage: 34, speed: 96, xp: 150, goldMin: 55, goldMax: 95, aggroRange: 460, attackRange: 78, attackCooldownMs: 1120, scale: 2.9, hover: 0, eyeCount: 2, elite: true, tint: 0x7a5a2b, attackAnim: 'attack', hurtAnim: 'hit', runAnim: 'run' },
    advancedGoblin: { sheetKey: 'fantasy-advanced-goblin', maxHp: 320, damage: 32, speed: 112, xp: 95, goldMin: 28, goldMax: 50, aggroRange: 420, attackRange: 64, attackCooldownMs: 1050, scale: 2.8, hover: 0, eyeCount: 2, tint: 0x2b4a3a },
    eliteGoblin: { sheetKey: 'fantasy-elite-goblin', maxHp: 760, damage: 44, speed: 104, xp: 210, goldMin: 80, goldMax: 130, aggroRange: 480, attackRange: 72, attackCooldownMs: 1080, scale: 3.2, hover: 0, eyeCount: 2, elite: true, tint: 0x6a2b3a },
    forestWarlock: { sheetKey: 'fantasy-warlock', maxHp: 360, damage: 40, speed: 92, xp: 125, goldMin: 38, goldMax: 66, aggroRange: 460, attackRange: 68, attackCooldownMs: 1120, scale: 3, hover: 0, eyeCount: 2, tint: 0x2b3a6a },
    reaper: { sheetKey: 'fantasy-reaper', maxHp: 460, damage: 48, speed: 98, xp: 160, goldMin: 48, goldMax: 84, aggroRange: 470, attackRange: 74, attackCooldownMs: 1150, scale: 3, hover: 18, eyeCount: 2, tint: 0x1e2b2b },
  },
  resources: {
    ore: { maxHp: 4, respawnMs: 22000 },
    wood: { maxHp: 4, respawnMs: 18000 },
  },
  skills: [
    { id: 'slash', unlockLevel: 2, cooldownMs: 4000, damageMultiplier: 2.3, range: 138, areaOfEffect: false },
    { id: 'whirl', unlockLevel: 5, cooldownMs: 9000, damageMultiplier: 1.7, range: 152, areaOfEffect: true },
    { id: 'shadow', unlockLevel: 10, cooldownMs: 14000, damageMultiplier: 3.6, range: 230, areaOfEffect: false },
  ],
  classSkills: {
    assassin: [
      { id: 'slash', unlockLevel: 2, cooldownMs: 4000, damageMultiplier: 2.3, range: 138, areaOfEffect: false },
      { id: 'whirl', unlockLevel: 5, cooldownMs: 9000, damageMultiplier: 1.7, range: 152, areaOfEffect: true },
      { id: 'shadow', unlockLevel: 10, cooldownMs: 14000, damageMultiplier: 3.6, range: 230, areaOfEffect: false },
    ],
    archer: [
      { id: 'piercing', unlockLevel: 2, cooldownMs: 4500, damageMultiplier: 2.4, range: 760, areaOfEffect: false, projectile: 'arrow', pierce: true },
      { id: 'volley', unlockLevel: 5, cooldownMs: 9000, damageMultiplier: 1.15, range: 680, areaOfEffect: true, projectile: 'arrow' },
      { id: 'arrowRain', unlockLevel: 10, cooldownMs: 14000, damageMultiplier: 1.35, range: 620, areaOfEffect: true, projectile: 'arrow', radius: 190 },
    ],
    mage: [
      { id: 'fireball', unlockLevel: 2, cooldownMs: 4500, damageMultiplier: 2.2, range: 680, areaOfEffect: true, projectile: 'fireball', radius: 135 },
      { id: 'frostRing', unlockLevel: 5, cooldownMs: 10000, damageMultiplier: 1.45, range: 225, areaOfEffect: true, radius: 225, slowMs: 3200, slowFactor: 0.45 },
      { id: 'meteor', unlockLevel: 10, cooldownMs: 15000, damageMultiplier: 3.5, range: 640, areaOfEffect: true, projectile: 'meteor', radius: 175 },
    ],
  },
  classMods: {
    assassin: { damage: 1, maxHp: 1, critChance: 0, attackCooldown: 1, range: 92 },
    archer: { damage: 0.95, maxHp: 0.92, critChance: 0.06, attackCooldown: 0.88, range: 620 },
    mage: { damage: 1.12, maxHp: 0.85, critChance: 0.02, attackCooldown: 1.12, range: 560 },
  },
  zoneWidth: 4400,
  goalKills: 30,
  goalBonusGold: 150,
  enemyRespawnMs: 26000,
  hitStopMs: 50,
  boss: {
    sheetKey: 'stone-golem',
    maxHp: 1900,
    speed: 46,
    xp: 170,
    gold: 260,
    requiredKills: 30,
    requiredLevel: 5,
    arenaWidth: 1500,
    attackIntervalMs: 1950,
    enrageHpFraction: 0.35,
    enrageAttackIntervalMs: 1350,
    attacks: {
      slam: { damage: 32, windupMs: 950, recoveryMs: 750 },
      rock: { damage: 36, windupMs: 1200, recoveryMs: 650 },
      laser: { damage: 40, windupMs: 1050, recoveryMs: 800 },
    },
    slamWidth: 260,
    rockRadius: 98,
    laserDurationMs: 600,
    laserJumpClearance: 64,
  },
  bosses: {
    1: {
      sheetKey: 'stone-golem', maxHp: 1900, speed: 46, xp: 170, gold: 260,
      requiredKills: 30, requiredLevel: 5, arenaWidth: 1500,
      attackIntervalMs: 1950, enrageHpFraction: 0.35, enrageAttackIntervalMs: 1350,
      attacks: {
        slam: { damage: 32, windupMs: 950, recoveryMs: 750 },
        rock: { damage: 36, windupMs: 1200, recoveryMs: 650 },
        laser: { damage: 40, windupMs: 1050, recoveryMs: 800 },
      },
      slamWidth: 260, rockRadius: 98, laserDurationMs: 600, laserJumpClearance: 64,
    },
    2: {
      sheetKey: 'demon-slime', maxHp: 3000, speed: 58, xp: 520, gold: 700,
      requiredKills: 10, requiredLevel: 6, arenaWidth: 1500,
      attackIntervalMs: 2000, enrageHpFraction: 0.35, enrageAttackIntervalMs: 1380,
      attacks: {
        cleave: { damage: 40, windupMs: 980, recoveryMs: 760 },
        lavaPools: { damage: 44, windupMs: 1250, recoveryMs: 700 },
        leapSlam: { damage: 50, windupMs: 1150, recoveryMs: 850 },
      },
      slamWidth: 330, rockRadius: 118, laserDurationMs: 700, laserJumpClearance: 78,
    },
    3: {
      sheetKey: 'undead-executioner', maxHp: 5200, speed: 66, xp: 950, gold: 1200,
      requiredKills: 10, requiredLevel: 9, arenaWidth: 1500,
      attackIntervalMs: 1900, enrageHpFraction: 0.35, enrageAttackIntervalMs: 1300,
      attacks: {
        axeCleave: { damage: 54, windupMs: 950, recoveryMs: 720 },
        spirits: { damage: 58, windupMs: 1300, recoveryMs: 760 },
        guillotine: { damage: 64, windupMs: 1100, recoveryMs: 820 },
      },
      slamWidth: 360, rockRadius: 112, laserDurationMs: 650, laserJumpClearance: 72,
    },
  },
};

export const ENEMY_TYPES: readonly EnemyType[] = [
  'goblin', 'slime', 'skeleton', 'eye',
  'rat', 'caveSlime', 'warlock', 'skeletonWarrior',
  'advancedGoblin', 'forestWarlock', 'reaper', 'eliteGoblin',
];

export const skillsForClass = (heroClass: HeroClassId): readonly SkillBalance[] =>
  balance.classSkills[heroClass];
