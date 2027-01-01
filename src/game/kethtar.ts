export type KethtarMove = 'double' | 'heavy' | 'slam' | 'throw';

export interface KethtarStep {
  readonly until: number;
  readonly frame: number;
}

export interface KethtarMoveDef {
  readonly steps: readonly KethtarStep[];
  readonly hits: readonly number[];
  readonly damage: number;
  readonly parryable: boolean;
}

export const KETHTAR_MOVES: Readonly<Record<KethtarMove, KethtarMoveDef>> = {
  double: {
    steps: [{ until: 300, frame: 0 }, { until: 700, frame: 1 }, { until: 820, frame: 2 }, { until: 900, frame: 3 }, { until: 1000, frame: 4 }, { until: 1260, frame: 5 }, { until: 1340, frame: 4 }, { until: 1420, frame: 3 }, { until: 1540, frame: 2 }, { until: 1850, frame: 0 }],
    hits: [700, 1340],
    damage: 0.75,
    parryable: true,
  },
  heavy: {
    steps: [{ until: 250, frame: 0 }, { until: 700, frame: 1 }, { until: 1100, frame: 2 }, { until: 1200, frame: 3 }, { until: 1550, frame: 4 }, { until: 1900, frame: 5 }],
    hits: [1200],
    damage: 1.4,
    parryable: true,
  },
  slam: {
    steps: [{ until: 350, frame: 0 }, { until: 750, frame: 1 }, { until: 1000, frame: 2 }, { until: 1180, frame: 3 }, { until: 1450, frame: 4 }, { until: 1800, frame: 5 }],
    hits: [1000],
    damage: 1.2,
    parryable: false,
  },
  throw: {
    steps: [{ until: 300, frame: 0 }, { until: 600, frame: 1 }, { until: 900, frame: 2 }, { until: 1050, frame: 3 }, { until: 60000, frame: 4 }],
    hits: [900],
    damage: 1,
    parryable: true,
  },
};

export const KETHTAR_ORDER: readonly KethtarMove[] = ['double', 'heavy', 'slam', 'double', 'throw', 'heavy'];
export const KETHTAR_MOVES_BEFORE_TIRED = 3;
export const KETHTAR_TIRED_MS = 2000;
export const KETHTAR_PARRIES_FOR_LONG_STUN = 3;
export const KETHTAR_LONG_STUN_MS = 3500;
export const KETHTAR_SLAM_REACH = 180;
export const KETHTAR_SLAM_JUMP_PX = 26;
export const KETHTAR_AXE_SPEED = 360;
export const KETHTAR_AXE_RANGE = 360;
export const KETHTAR_TEST_ENDLESS_HP = false;

export const KETHTAR_PHASE2_SPEED = 1.25;
export const KETHTAR_PHASE2_MOVES_BEFORE_TIRED = 4;
export const KETHTAR_FEINT_CHANCE = 0.45;

const KETHTAR_HOLD_AT: Readonly<Partial<Record<KethtarMove, number>>> = { double: 600, heavy: 900 };

export const kethtarFeint = (move: KethtarMove, roll: number): number =>
  KETHTAR_HOLD_AT[move] !== undefined && roll < KETHTAR_FEINT_CHANCE ? 350 + Math.round((roll / KETHTAR_FEINT_CHANCE) * 400) : 0;

export const kethtarHold = (move: KethtarMove, elapsedMs: number, feintMs: number): { at: number; wait: number } => {
  const holdAt = KETHTAR_HOLD_AT[move];
  if (holdAt === undefined || feintMs <= 0) return { at: elapsedMs, wait: 0 };
  if (elapsedMs < holdAt) return { at: elapsedMs, wait: feintMs };
  return elapsedMs < holdAt + feintMs ? { at: holdAt, wait: holdAt + feintMs - elapsedMs } : { at: elapsedMs - feintMs, wait: 0 };
};

export const kethtarMoveAt = (step: number): KethtarMove => KETHTAR_ORDER[step % KETHTAR_ORDER.length] ?? 'double';

export const kethtarFrame = (move: KethtarMove, elapsedMs: number): number | null =>
  KETHTAR_MOVES[move].steps.find((step) => elapsedMs < step.until)?.frame ?? null;

export const kethtarStuckFrame = (elapsedMs: number): number => {
  if (elapsedMs < 150) return 0;
  if (elapsedMs < 400) return 1;
  if (elapsedMs < KETHTAR_TIRED_MS - 600) return 2 + (Math.floor((elapsedMs - 400) / 220) % 2);
  return elapsedMs < KETHTAR_TIRED_MS - 250 ? 4 : 5;
};

export const kethtarStunFrame = (elapsedMs: number): number =>
  elapsedMs < 120 ? 0 : elapsedMs < 260 ? 1 : elapsedMs < 420 ? 2 : 3 + (Math.floor((elapsedMs - 420) / 180) % 3);
