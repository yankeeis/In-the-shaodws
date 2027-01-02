export type UmbrakhPhase = 1 | 2 | 3;
export type UmbrakhMove = 'combo' | 'lunge' | 'slam' | 'leap' | 'wave' | 'feint' | 'spin' | 'stalk' | 'summon';

export interface UmbrakhStep {
  readonly until: number;
  readonly sheet: UmbrakhSheet;
  readonly frame: number;
}

export interface UmbrakhHit {
  readonly at: number;
  readonly reach: number;
  readonly damage: number;
  readonly parryable: boolean;
}

export interface UmbrakhMoveDef {
  readonly steps: readonly UmbrakhStep[];
  readonly hits: readonly UmbrakhHit[];
  readonly dash?: { readonly from: number; readonly to: number; readonly gap: number };
}

export const UMBRAKH_SHEETS = {
  idle: 4, walk: 6, lunge: 5, slam: 6, rise: 5, slash: 5, possess: 6, tired: 3,
  run2: 6, idle2: 4, stagger2: 3, feint2: 7, wave2: 6, leap2: 7, wraith: 7,
  hover3: 6, spin3: 7, vanish3: 5, death3: 8, summon3: 6,
} as const;

export type UmbrakhSheet = keyof typeof UMBRAKH_SHEETS;

export const UMBRAKH_FRAME = { width: 384, height: 272, originX: 192 / 384, originY: 258 / 272 } as const;

const steps = (sheet: UmbrakhSheet, timing: readonly (readonly [number, number])[]): UmbrakhStep[] =>
  timing.map(([until, frame]) => ({ until, sheet, frame }));

export const UMBRAKH_MOVES: Readonly<Record<UmbrakhMove, UmbrakhMoveDef>> = {
  combo: {
    steps: [
      ...steps('slash', [[420, 0], [620, 1], [720, 2], [840, 3], [940, 4]]),
      ...steps('rise', [[1100, 0], [1260, 1], [1360, 2], [1480, 3], [1580, 4]]),
      ...steps('slam', [[1760, 0], [2060, 1], [2160, 2], [2280, 3], [2460, 4], [2700, 5]]),
    ],
    hits: [
      { at: 620, reach: 130, damage: 0.7, parryable: true },
      { at: 1260, reach: 130, damage: 0.7, parryable: true },
      { at: 2160, reach: 140, damage: 1.1, parryable: true },
    ],
  },
  lunge: {
    steps: steps('lunge', [[300, 0], [750, 1], [880, 2], [1250, 3], [1550, 4]]),
    hits: [{ at: 900, reach: 120, damage: 1.2, parryable: true }],
    dash: { from: 750, to: 950, gap: 60 },
  },
  slam: {
    steps: steps('slam', [[350, 0], [900, 1], [1000, 2], [1150, 3], [1350, 4], [1700, 5]]),
    hits: [{ at: 1000, reach: 140, damage: 1.4, parryable: true }],
  },
  leap: {
    steps: steps('leap2', [[450, 0], [650, 1], [900, 2], [1100, 3], [1400, 4], [1600, 5], [1850, 6]]),
    hits: [{ at: 1100, reach: 120, damage: 1.5, parryable: false }],
    dash: { from: 450, to: 1100, gap: 30 },
  },
  wave: {
    steps: steps('wave2', [[250, 0], [500, 1], [750, 2], [1000, 3], [1150, 4], [1600, 5]]),
    hits: [{ at: 1150, reach: 110, damage: 0.9, parryable: false }],
  },
  feint: {
    steps: steps('feint2', [[250, 0], [500, 1], [1150, 2], [1270, 3], [1370, 4], [1500, 5], [1850, 6]]),
    hits: [{ at: 1270, reach: 135, damage: 1.2, parryable: true }],
  },
  spin: {
    steps: steps('spin3', [[380, 0], [560, 1], [660, 2], [800, 3], [920, 4], [1040, 5], [1350, 6]]),
    hits: [
      { at: 560, reach: 125, damage: 0.8, parryable: true },
      { at: 800, reach: 125, damage: 0.8, parryable: true },
    ],
  },
  stalk: {
    steps: [
      ...steps('vanish3', [[120, 0], [240, 1], [360, 2], [480, 3], [600, 4]]),
      ...steps('vanish3', [[900, 4], [1000, 3], [1100, 2], [1200, 1], [1300, 0]]),
      ...steps('spin3', [[1650, 0], [1800, 1], [1900, 2], [2030, 3], [2150, 4], [2270, 5], [2550, 6]]),
    ],
    hits: [
      { at: 1800, reach: 130, damage: 1, parryable: true },
      { at: 2030, reach: 130, damage: 0.8, parryable: true },
    ],
  },
  summon: {
    steps: steps('summon3', [[200, 0], [400, 1], [600, 2], [900, 3], [1100, 4], [2000, 5]]),
    hits: [],
  },
};

export const UMBRAKH_ORDER: Readonly<Record<UmbrakhPhase, readonly UmbrakhMove[]>> = {
  1: ['combo', 'lunge', 'slam', 'combo', 'slam', 'lunge'],
  2: ['leap', 'feint', 'wave', 'combo', 'leap', 'wave', 'feint'],
  3: ['spin', 'stalk', 'summon', 'spin', 'stalk'],
};

export const UMBRAKH_MOVES_BEFORE_TIRED: Readonly<Record<UmbrakhPhase, number>> = { 1: 3, 2: 4, 3: 4 };
export const UMBRAKH_SPEED: Readonly<Record<UmbrakhPhase, number>> = { 1: 60, 2: 150, 3: 110 };
export const UMBRAKH_REST_MS: Readonly<Record<UmbrakhPhase, number>> = { 1: 900, 2: 550, 3: 650 };
export const UMBRAKH_TIRED_MS = 2400;
export const UMBRAKH_DEATH_MS = 5200;
export const UMBRAKH_SHIFT_MS = 2600;
export const UMBRAKH_ENGAGE_PX = 120;
export const UMBRAKH_BEHIND_PX = 80;
export const UMBRAKH_BLINK_MS = 600;
export const UMBRAKH_WAVE_SPEED = 300;
export const UMBRAKH_SHADE_COUNT = 3;
export const UMBRAKH_SHADE_DELAY_MS = 800;
export const UMBRAKH_SHADE_RADIUS = 38;
export const UMBRAKH_JUMP_CLEAR_PX = 46;
export const UMBRAKH_TIRED_MULT = 1.5;
export const UMBRAKH_GUARD_MULT = 0.75;
export const UMBRAKH_PARRY_MULT = 1.2;

export const UMBRAKH_NAME = 'Umbrakh';
export const UMBRAKH_PHASE_NAMES: Readonly<Record<UmbrakhPhase, string>> = {
  1: 'Karvedys Umbrakh', 2: 'Umbrakh Apsėstasis', 3: 'Tuščiasis',
};

export const UMBRAKH_LINES = {
  intro: 'Tu atidarei man vartus. Atidaryk dar kartą, ir sesuo gyvens.',
  refusal: 'Ne. Kartą jau sumokėjau visu miestu.',
  demon: 'Gana, karvedy. Toliau kalbėsiu aš.',
  wraith: 'Kūno nebereikia. Šešėliai liks man.',
  death: 'Mano kariai... aš tik norėjau juos parsivesti. Leisk man tai atidirbti.',
} as const;

export const umbrakhMoveAt = (phase: UmbrakhPhase, count: number): UmbrakhMove => {
  const order = UMBRAKH_ORDER[phase];
  return order[count % order.length] ?? 'combo';
};

export const umbrakhStepAt = (move: UmbrakhMove, elapsed: number): UmbrakhStep | null =>
  UMBRAKH_MOVES[move].steps.find((step) => elapsed < step.until) ?? null;

export const umbrakhPhaseFloor = (phase: UmbrakhPhase, maxHp: number): number =>
  phase === 1 ? Math.ceil((maxHp * 2) / 3) : phase === 2 ? Math.ceil(maxHp / 3) : 0;

export const umbrakhDamage = (amount: number, phase: UmbrakhPhase, hp: number, maxHp: number, multiplier: number): number => {
  const scaled = Math.max(1, Math.round(amount * multiplier));
  const floor = umbrakhPhaseFloor(phase, maxHp);
  return floor > 0 ? Math.max(0, Math.min(scaled, hp - floor)) : scaled;
};

export const loopFrame = (elapsedMs: number, frameMs: number, frames: number): number =>
  Math.floor(Math.max(0, elapsedMs) / frameMs) % frames;

export const onceFrame = (elapsedMs: number, durationMs: number, frames: number): number =>
  Math.min(frames - 1, Math.max(0, Math.floor((elapsedMs / durationMs) * frames)));
