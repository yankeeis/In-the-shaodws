export type StepAEnemyKind = 'goblin' | 'slime' | 'skeleton' | 'boss';

export interface StepAState {
  wave: number;
  loop: number;
  level: number;
  xp: number;
  gold: number;
  kills: number;
  bossKills: number;
}

export const STEP_A_MAX_WAVE = 10;

export const defaultStepAState = (): StepAState => ({
  wave: 1,
  loop: 1,
  level: 1,
  xp: 0,
  gold: 0,
  kills: 0,
  bossKills: 0,
});

const clampInt = (value: unknown, min: number, max: number, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value)
    ? Math.min(max, Math.max(min, Math.floor(value)))
    : fallback;

export const parseStepAState = (raw: string | null): StepAState => {
  if (!raw) return defaultStepAState();
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const state: StepAState = {
      wave: clampInt(parsed['wave'], 1, STEP_A_MAX_WAVE, 1),
      loop: clampInt(parsed['loop'], 1, 999, 1),
      level: clampInt(parsed['level'], 1, 999, 1),
      xp: clampInt(parsed['xp'], 0, 999999, 0),
      gold: clampInt(parsed['gold'], 0, 999999999, 0),
      kills: clampInt(parsed['kills'], 0, 999999999, 0),
      bossKills: clampInt(parsed['bossKills'], 0, 999999, 0),
    };
    // A save whose xp already covers the next level (partial write, older
    // build) must level up on load, not sit over-full until the next gain.
    gainStepAXp(state, 0);
    return state;
  } catch {
    return defaultStepAState();
  }
};

export const waveEnemyCount = (wave: number): number =>
  wave >= STEP_A_MAX_WAVE ? 1 : 3 + Math.floor((wave - 1) / 2);

export const waveComposition = (wave: number): readonly StepAEnemyKind[] => {
  if (wave >= STEP_A_MAX_WAVE) return ['boss'];
  const kinds: StepAEnemyKind[] = [];
  const pool: readonly StepAEnemyKind[] =
    wave <= 2 ? ['goblin', 'slime'] : wave <= 5 ? ['goblin', 'slime', 'skeleton'] : ['skeleton', 'goblin', 'slime', 'skeleton'];
  for (let index = 0; index < waveEnemyCount(wave); index += 1) {
    kinds.push(pool[(index + wave) % pool.length] ?? 'goblin');
  }
  return kinds;
};

export interface StepAEnemyStats {
  readonly maxHp: number;
  readonly damage: number;
  readonly speed: number;
  readonly xp: number;
  readonly gold: number;
  readonly attackCooldownMs: number;
}

const BASE: Readonly<Record<StepAEnemyKind, StepAEnemyStats>> = {
  goblin: { maxHp: 46, damage: 6, speed: 58, xp: 14, gold: 6, attackCooldownMs: 1250 },
  slime: { maxHp: 68, damage: 7, speed: 42, xp: 18, gold: 8, attackCooldownMs: 1400 },
  skeleton: { maxHp: 92, damage: 10, speed: 50, xp: 26, gold: 12, attackCooldownMs: 1300 },
  boss: { maxHp: 620, damage: 17, speed: 34, xp: 180, gold: 160, attackCooldownMs: 1500 },
};

export const enemyStats = (kind: StepAEnemyKind, wave: number, loop: number): StepAEnemyStats => {
  const base = BASE[kind];
  const scale = 1 + (wave - 1) * 0.16 + (loop - 1) * 0.85;
  return {
    maxHp: Math.round(base.maxHp * scale),
    damage: Math.round(base.damage * (1 + (wave - 1) * 0.1 + (loop - 1) * 0.55)),
    speed: base.speed,
    xp: Math.round(base.xp * (1 + (loop - 1) * 0.6)),
    gold: Math.round(base.gold * (1 + (wave - 1) * 0.12 + (loop - 1) * 0.7)),
    attackCooldownMs: base.attackCooldownMs,
  };
};

export type HeroClassId = 'assassin' | 'archer' | 'mage';

/** Per-class growth: Assassin crits, Archer is balanced, Mage hits hardest but is fragile. */
export const CLASS_GROWTH: Record<HeroClassId, {
  readonly baseHp: number; readonly hpPerLevel: number;
  readonly baseDamage: number; readonly damagePerLevel: number;
  readonly baseCrit: number; readonly critPerLevel: number;
}> = {
  assassin: { baseHp: 150, hpPerLevel: 16, baseDamage: 11, damagePerLevel: 3, baseCrit: 0.15, critPerLevel: 0.003 },
  archer: { baseHp: 145, hpPerLevel: 18, baseDamage: 11, damagePerLevel: 3, baseCrit: 0.18, critPerLevel: 0.004 },
  mage: { baseHp: 135, hpPerLevel: 13, baseDamage: 12, damagePerLevel: 4, baseCrit: 0.12, critPerLevel: 0.002 },
};

/** XP to reach the next level: 40 * level^1.5 (L1 40, L2 113, L3 208, L5 447…). */
export const xpNeededForLevel = (level: number): number =>
  Math.round(40 * Math.max(1, level) ** 1.5);

export interface HeroStats {
  readonly maxHp: number; readonly damage: number;
  readonly xpNeeded: number; readonly critChance: number;
}
export const heroStats = (level: number, heroClass: HeroClassId = 'assassin'): HeroStats => {
  const growth = CLASS_GROWTH[heroClass];
  const steps = Math.max(0, level - 1);
  return {
    maxHp: growth.baseHp + steps * growth.hpPerLevel,
    damage: growth.baseDamage + steps * growth.damagePerLevel,
    xpNeeded: xpNeededForLevel(level),
    critChance: Math.min(0.6, growth.baseCrit + steps * growth.critPerLevel),
  };
};

export const damageAfterArmor = (raw: number, armor: number): number => {
  const hit = Math.max(1, raw);
  return Math.max(1, Math.round(hit * hit / (hit + Math.max(0, armor))));
};

export const rawDamageFor = (taken: number, armor: number): number =>
  Math.round((taken + Math.sqrt(taken * taken + 4 * taken * Math.max(0, armor))) / 2);

/** What one level-up grants, for the banner. */
export const levelUpGains = (heroClass: HeroClassId): { readonly maxHp: number; readonly damage: number } => ({
  maxHp: CLASS_GROWTH[heroClass].hpPerLevel,
  damage: CLASS_GROWTH[heroClass].damagePerLevel,
});

/** Adds XP, returns how many levels were gained (0 = none). */
export const gainStepAXp = (state: StepAState, amount: number): number => {
  if (!Number.isFinite(state.xp) || state.xp < 0) state.xp = 0;
  state.xp += Number.isFinite(amount) ? Math.max(0, Math.floor(amount)) : 0;
  let levels = 0;
  while (state.xp >= xpNeededForLevel(state.level)) {
    state.xp -= xpNeededForLevel(state.level);
    state.level += 1;
    levels += 1;
  }
  return levels;
};

export const advanceWave = (state: StepAState): 'wave' | 'boss-cleared' => {
  if (state.wave >= STEP_A_MAX_WAVE) {
    state.bossKills += 1;
    state.loop += 1;
    state.wave = 1;
    return 'boss-cleared';
  }
  state.wave += 1;
  return 'wave';
};

export const retreatWave = (state: StepAState): void => {
  state.wave = Math.max(1, state.wave - 1);
};
