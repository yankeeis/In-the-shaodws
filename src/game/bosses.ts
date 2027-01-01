// Shoketh mini-boss / boss encounters (Marius, 2026-12-27).
// Kethtar (Lv 4): three axe chops, then tired 2 s.
// Orunash (Lv 5): charge, fire wave, horn swing, then tired; below 50% HP
// extinguishes the screen (only eyes visible) and uses the phase-2 sheet.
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
    maxHp: Math.round(baseHp(5) * 17), damage: Math.round(baseDamage(5) * 4.5),
    speed: 62, height: 140, xp: 200, gold: 150, drop: 'kibirkštis', homeX: 4380,
  },
};

export const KETHTAR_TIRED_DAMAGE_MULT = 1.5;

export const ORUNASH_CHARGE_TELEGRAPH_MS = 800;
export const ORUNASH_CHARGE_MS = 1100;
export const ORUNASH_CHARGE_SPEED = 430;
export const ORUNASH_WAVE_TELEGRAPH_MS = 760;
export const ORUNASH_WAVE_SPEED = 240;
export const ORUNASH_FIRE_TELEGRAPH_MS = 900;
export const ORUNASH_EMBER_COUNT = 3;
export const ORUNASH_EMBER_GAP_MS = 340;
export const ORUNASH_EMBER_SPEED = 300;
export const ORUNASH_TIRED_MS = 2400;
export const ORUNASH_TIRED_DAMAGE_MULT = 1.8;
export const ORUNASH_GUARD_DAMAGE_MULT = 0.5;

export type OrunashMove = 'charge' | 'wave' | 'fire';
const PATTERN: Readonly<Record<1 | 2, readonly OrunashMove[]>> = {
  1: ['charge', 'wave', 'fire'],
  2: ['charge', 'charge', 'wave', 'wave', 'fire'],
};
export const orunashMove = (phase: 1 | 2, step: number): OrunashMove => PATTERN[phase][step % PATTERN[phase].length] ?? 'charge';
export const orunashPace = (phase: 1 | 2): number => (phase === 2 ? 0.82 : 1);
export const ORUNASH_HINTS: Readonly<Record<OrunashMove, string>> = { charge: 'Išsisuk!', wave: 'Pašok!', fire: 'Atmušk!' };
export const ORUNASH_LINES = {
  start: '„Grįžai. Tik be šešėlio.“',
  dark: '„Kai paskutinį kartą degė šie žibintai, tu dar buvai žmogus.“',
  low: '„Ne mane reikia žudyti. Paklausk savęs, kas atidarė vartus.“',
  end: '„Senolė... laisva.“',
} as const;

export function orunashPhase(hp: number, maxHp: number): 1 | 2 {
  return hp <= maxHp / 2 ? 2 : 1;
}
export function orunashChargeSpeed(phase: 1 | 2): number {
  return phase === 2 ? ORUNASH_CHARGE_SPEED * 1.2 : ORUNASH_CHARGE_SPEED;
}
