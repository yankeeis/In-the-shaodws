// Shoketh mini-boss / boss encounters (Marius, 2026-12-27).
// Kethtar (Lv 4): three axe chops, then tired 2 s.
// Orunash (Lv 5): charges, throws lanterns; below 50% HP extinguishes
// the screen (only eyes visible) and uses the phase-2 sheet.
// Boss HP multipliers were not in the new flow data; using the earlier
// spec values: mini-boss/boss HP tuned against the stronger normal-enemy base of that level.
export type BossKind = 'kethtar' | 'orunash';

export interface BossStats {
  kind: BossKind; name: string; level: number; maxHp: number; damage: number;
  speed: number; height: number; xp: number; gold: number; drop: string; homeX: number;
}

const baseHp = (level: number): number => 75 * 1.18 ** (level - 1);
const baseDamage = (level: number): number => 9 * 1.12 ** (level - 1);

export const BOSS_STATS: Record<BossKind, BossStats> = {
  kethtar: {
    kind: 'kethtar', name: 'Kethtar', level: 4,
    maxHp: Math.round(baseHp(4) * 3.2), damage: Math.round(baseDamage(4) * 1.8),
    speed: 46, height: 85, xp: 130, gold: 90, drop: 'laukymės raktas', homeX: 3980,
  },
  orunash: {
    kind: 'orunash', name: 'Orunash', level: 5,
    maxHp: Math.round(baseHp(5) * 8), damage: Math.round(baseDamage(5) * 1.6),
    speed: 62, height: 140, xp: 200, gold: 150, drop: 'kibirkštis', homeX: 4380,
  },
};

// Kethtar chop cycle, timed from the moment he starts the sequence:
// telegraph -> chop -> telegraph -> chop -> telegraph -> chop -> tired.
export const KETHTAR_TELEGRAPH_MS = 650;
export const KETHTAR_CHOP_MS = 420;
export const KETHTAR_TIRED_MS = 2000;
export type KethtarPhase = 'telegraph' | 'chop' | 'tired' | 'done';
export function kethtarPhaseAt(elapsedMs: number): { phase: KethtarPhase; chop: number } {
  const step = KETHTAR_TELEGRAPH_MS + KETHTAR_CHOP_MS;
  if (elapsedMs < 0) return { phase: 'telegraph', chop: 1 };
  if (elapsedMs >= step * 3 + KETHTAR_TIRED_MS) return { phase: 'done', chop: 3 };
  if (elapsedMs >= step * 3) return { phase: 'tired', chop: 3 };
  const chop = Math.floor(elapsedMs / step) + 1;
  const within = elapsedMs % step;
  return { phase: within < KETHTAR_TELEGRAPH_MS ? 'telegraph' : 'chop', chop };
}
/** Damage multiplier the hero deals to Kethtar while he is tired. */
export const KETHTAR_TIRED_DAMAGE_MULT = 1.5;

// Orunash
export const ORUNASH_CHARGE_TELEGRAPH_MS = 700;
export const ORUNASH_CHARGE_MS = 620;
export const ORUNASH_CHARGE_SPEED = 430;
export const ORUNASH_LANTERN_COOLDOWN_MS = 3600;
export function orunashPhase(hp: number, maxHp: number): 1 | 2 {
  return hp <= maxHp / 2 ? 2 : 1;
}
/** In phase 2 the lanterns are out: no throws, faster charges. */
export function orunashChargeSpeed(phase: 1 | 2): number {
  return phase === 2 ? ORUNASH_CHARGE_SPEED * 1.25 : ORUNASH_CHARGE_SPEED;
}
export function orunashThrowsLanterns(phase: 1 | 2): boolean {
  return phase === 1;
}
