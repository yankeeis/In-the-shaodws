export const PARRY_WINDOW_MS = 420;
export const PARRY_ANIM_MS = 500;
export const PARRY_COOLDOWN_MS = 500;
export const PARRY_STUN_MS = 1800;
export const PARRY_CUE_MS = 420;
export const FINISHER_MS = 1600;
export const FINISHER_DASH_FROM_MS = 450;
export const FINISHER_DASH_TO_MS = 800;
export const FINISHER_HIT_MS = 960;
export const FINISHER_DAMAGE = 4;
export const FINISHER_BEHIND_PX = 90;
export const AIR_JUMPS = 1;
export const COMBO_SWING_ANIMS = ['assassin-attack', 'assassin-atk2', 'assassin-atk3'] as const;

const FINISHER_FRAME_ENDS: readonly number[] = [170, 320, 450, 650, 800, 960, 1300];

export const finisherFrame = (elapsedMs: number): number => {
  const frame = FINISHER_FRAME_ENDS.findIndex((end) => elapsedMs < end);
  return frame < 0 ? FINISHER_FRAME_ENDS.length : frame;
};

export const finisherX = (fromX: number, toX: number, elapsedMs: number): number => {
  const t = Math.min(1, Math.max(0, (elapsedMs - FINISHER_DASH_FROM_MS) / (FINISHER_DASH_TO_MS - FINISHER_DASH_FROM_MS)));
  return fromX + (toX - fromX) * t;
};

export const parries = (now: number, startedAt: number, facing: number, heroX: number, foeX: number): boolean =>
  now - startedAt >= 0 && now - startedAt <= PARRY_WINDOW_MS && (foeX - heroX) * facing >= -8;
