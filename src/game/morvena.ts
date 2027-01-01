import type { PlatformDef } from './platforms';

export const MORVENA_TEST_ENDLESS_HP = true;

export const TOWER_X = 2790;
export const ARENA_Y = -2600;
export const ARENA_WIDTH = 720;
export const ARENA_MIN_X = TOWER_X - ARENA_WIDTH / 2 + 34;
export const ARENA_MAX_X = TOWER_X + ARENA_WIDTH / 2 - 34;
export const SKY_LIMIT_Y = -1900;

const TOWER_YS = [-190, -345, -500, -655, -810, -965, -1120] as const;
export const PORTAL_Y = -1275;

export const TOWER_PLATFORMS: readonly (PlatformDef & { readonly y: number })[] = [
  ...TOWER_YS.map((y, index) => ({
    id: `t${index + 1}`, image: 1 as const, x: TOWER_X + (index % 2 === 0 ? -70 : 70), width: 104, rise: 0, surface: 2, chestGold: null, mob: null, y,
  })),
  { id: 'portal', image: 2, x: TOWER_X, width: 168, rise: 0, surface: 2, chestGold: null, mob: null, y: PORTAL_Y },
];

export const ARENA_PLATFORM: PlatformDef & { readonly y: number } = {
  id: 'sky', image: 2, x: TOWER_X, width: ARENA_WIDTH, rise: 0, surface: 2, chestGold: null, mob: null, y: ARENA_Y,
};

export type MorvenaMove = 'dive' | 'needles' | 'dust' | 'slam';
export const MORVENA_ORDER: readonly MorvenaMove[] = ['dive', 'needles', 'slam', 'dive', 'dust', 'needles', 'slam'];

export const MORVENA_MOVES: Record<MorvenaMove, { readonly windupMs: number; readonly totalMs: number; readonly damage: number }> = {
  dive: { windupMs: 850, totalMs: 1500, damage: 1.5 },
  needles: { windupMs: 700, totalMs: 1900, damage: 0.8 },
  dust: { windupMs: 900, totalMs: 2700, damage: 0.55 },
  slam: { windupMs: 1000, totalMs: 1700, damage: 1.4 },
};

export const MORVENA_HOVER_ALT = 40;
export const MORVENA_REACH_ALT = 100;
export const MORVENA_TIRED_MS = 2600;
export const MORVENA_STUN_MS = 3000;
export const MORVENA_INTRO_MS = 7000;
export const MORVENA_ENRAGE_MS = 4200;
export const MORVENA_DEATH_MS = 7000;
export const MORVENA_UNLOCK_BOSS = 'nashvei';

export const MORVENA_LINES = {
  letter: 'Tu nutildei mano seserį. Ji saugojo mirusiųjų vardus. Ateik į šnabždančią girią. Aš atkeršysiu.\n— Morvena',
  intro: 'Ji nieko iš tavęs neatėmė. Ji saugojo vardus tų, kurių niekas nebeprisimena.',
  introSecond: 'Dabar jie šaukia, ir niekas neatsako.',
  half: 'Tu savo vardą atidavei pats. O jų vardų niekas neklausė.',
  death: 'Aš jų neišlaikysiu… Dabar juos saugosi tu.',
  deathSecond: 'Neužmiršk jų taip, kaip užmiršai save.',
} as const;
export const MORVENA_PHASE2_SPEED = 1.3;
export const MORVENA_NEEDLE_SPEED = 430;
export const MORVENA_DUST_RADIUS = 125;
export const MORVENA_WAVE_SPEED = 340;
export const MORVENA_HP_HITS = 70;
export const MORVENA_DAMAGE_SHARE = 0.16;
export const MORVENA_OPEN_MULT = 1.5;
export const MORVENA_GUARD_MULT = 0.6;

export const morvenaMoveAt = (count: number): MorvenaMove => MORVENA_ORDER[count % MORVENA_ORDER.length] ?? 'dive';
export const movesBeforeTired = (enraged: boolean): number => (enraged ? 4 : 3);
export const sheetFrame = (elapsedMs: number, durationMs: number, from = 0, to = 5): number =>
  from + Math.min(to - from, Math.max(0, Math.floor((elapsedMs / durationMs) * (to - from + 1))));

export const MOTH_HEART_BONUS = 0.1;
export const MOTH_HEART_SAVE_SHARE = 0.3;
