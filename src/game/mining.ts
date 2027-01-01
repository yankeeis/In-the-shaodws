export type ContextKind = 'talk' | 'mine' | 'attack';

// An enemy the hero can actually hit always wins over ore: standing next to
// a crystal must never turn attacks into mining while a foe is in range.
export const resolveContextAction = (
  nearNpc: boolean,
  nearOre: boolean,
  nearestEnemyDistance: number | null,
  attackRange = 80,
): ContextKind => {
  if (nearestEnemyDistance !== null && nearestEnemyDistance <= attackRange) return 'attack';
  if (nearNpc) return 'talk';
  if (nearOre) return 'mine';
  return 'attack';
};

/** Saved ore count: same key/format as before, just never negative/fractional. */
export const parseOreCount = (raw: string | null): number => {
  const value = Number(raw ?? 0);
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
};

/**
 * The pickaxe lands ~264 ms after the press. It only counts if the hero is
 * still alive, not travelling, and still next to that ore (a pull/death/
 * travel in between must not mine remotely). 90 px allows the small drift
 * of the swing itself; mining starts within 62 px.
 */
export const mineImpactAllowed = (
  oreHp: number, heroX: number, oreX: number, heroDown: boolean,
): boolean => !heroDown && oreHp > 0 && Math.abs(oreX - heroX) <= 90;

// 0 = intact, 1 = first cracks, 2 = badly cracked (one hit left).
export const crackStage = (hp: number, maxHp: number): 0 | 1 | 2 => {
  if (hp >= maxHp) return 0;
  return hp <= 1 ? 2 : 1;
};

export const MINE_SWING_MS = 480;
export const MINE_IMPACT_T = 0.55;

// Pickaxe rotation over one swing. The sprite points up with the grip at the
// bottom, so a negative angle (times facing) raises it behind the head and a
// positive angle drives the head down onto the ore in front of the hero.
export const pickaxeAngle = (t: number, facing: number): number => {
  const clamped = Math.max(0, Math.min(1, t));
  const rest = -0.5;
  const raised = -1.9;
  const struck = 0.95;
  let angle: number;
  if (clamped < 0.35) {
    const k = clamped / 0.35;
    angle = rest + (raised - rest) * (1 - (1 - k) * (1 - k));
  } else if (clamped < MINE_IMPACT_T) {
    const k = (clamped - 0.35) / (MINE_IMPACT_T - 0.35);
    angle = raised + (struck - raised) * k * k;
  } else if (clamped < 0.72) {
    angle = struck;
  } else {
    const k = (clamped - 0.72) / 0.28;
    angle = struck + (rest - struck) * k;
  }
  return angle * (facing < 0 ? -1 : 1);
};

export const CHEST_ORE = 5;
export const MOB_ORE_CHANCE = 1 / 3;

export const mobOreDrop = (roll: number): number => (roll < MOB_ORE_CHANCE ? 1 : 0);
