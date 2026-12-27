// Slow automatic HP regeneration for every hero.
// Out of combat it restores a little over 1% of max HP per second;
// in combat only a trickle, so it never replaces elixirs or dodging.
// Talent regen (Mage "Išminčiaus širdis") adds on top at full value
// out of combat and at a quarter in combat.

export const REGEN_OUT_OF_COMBAT_FRACTION = 0.012;
export const REGEN_IN_COMBAT_FRACTION = 0.0015;
export const REGEN_OUT_OF_COMBAT_MIN = 1.5;
export const REGEN_IN_COMBAT_MIN = 0.25;
/** Combat lingers this long after the last hit dealt or taken. */
export const COMBAT_LINGER_MS = 4000;

export interface RegenInput {
  hp: number;
  maxHp: number;
  inCombat: boolean;
  /** Extra HP/sec from talents. */
  talentRegenPerSec?: number;
}

/** HP restored per second at the current state (0 when full or dead). */
export function regenPerSecond({ hp, maxHp, inCombat, talentRegenPerSec = 0 }: RegenInput): number {
  if (hp <= 0 || maxHp <= 0 || hp >= maxHp) return 0;
  const talent = Math.max(0, talentRegenPerSec);
  if (inCombat) {
    return Math.max(REGEN_IN_COMBAT_MIN, maxHp * REGEN_IN_COMBAT_FRACTION) + talent * 0.25;
  }
  return Math.max(REGEN_OUT_OF_COMBAT_MIN, maxHp * REGEN_OUT_OF_COMBAT_FRACTION) + talent;
}

/** Advance HP by dt seconds of regeneration, capped at maxHp. */
export function applyRegen(input: RegenInput, dtSeconds: number): number {
  const rate = regenPerSecond(input);
  if (rate <= 0 || dtSeconds <= 0) return input.hp;
  return Math.min(input.maxHp, input.hp + rate * dtSeconds);
}

/** In combat while an enemy is aggroed nearby or a hit landed recently. */
export function isInCombat(nowMs: number, lastCombatAtMs: number, enemyAggroedNearby: boolean): boolean {
  return enemyAggroedNearby || nowMs - lastCombatAtMs < COMBAT_LINGER_MS;
}
