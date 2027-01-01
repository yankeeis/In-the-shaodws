// Hero animation state machine: death > hurt > skill > attack > jump > run > idle.
// One state at a time; a lower-priority request never interrupts a higher one,
// and timed states (attack/skill/hurt) always expire back to locomotion.

export type HeroAnimState =
  | 'idle' | 'run' | 'jump' | 'attack'
  | 'skill_1' | 'skill_2' | 'skill_3'
  | 'hurt' | 'death';

export const ANIM_PRIORITY: Record<HeroAnimState, number> = {
  idle: 0, run: 1, jump: 2, attack: 3,
  skill_1: 4, skill_2: 4, skill_3: 4,
  hurt: 5, death: 6,
};

export interface AnimRequest {
  state: HeroAnimState;
  /** Timed states hold until this timestamp (ms); locomotion states ignore it. */
  until?: number;
}

export interface AnimMachine {
  state: HeroAnimState;
  until: number;
}

export const createAnimMachine = (): AnimMachine => ({ state: 'idle', until: 0 });

const isTimed = (state: HeroAnimState): boolean =>
  state === 'attack' || state === 'hurt' || state.startsWith('skill_');

/**
 * Request a state. Returns the machine (mutated) and whether it changed.
 * A timed state in progress blocks equal/lower priority requests; death and
 * hurt always interrupt. Re-requesting the same skill does not restart it.
 */
export const isStriking = (machine: AnimMachine, now: number): boolean =>
  (machine.state === 'attack' || machine.state.startsWith('skill_')) && now < machine.until;

export const requestAnim = (
  machine: AnimMachine, request: AnimRequest, now: number,
): { machine: AnimMachine; changed: boolean } => {
  const currentActive = isTimed(machine.state) && now < machine.until;
  if (machine.state === 'death' && request.state !== 'idle') {
    return { machine, changed: false };
  }
  if (currentActive && ANIM_PRIORITY[request.state] <= ANIM_PRIORITY[machine.state]
    && request.state !== 'hurt' && request.state !== 'death') {
    return { machine, changed: false };
  }
  if (machine.state === request.state && currentActive) {
    return { machine, changed: false };
  }
  machine.state = request.state;
  machine.until = isTimed(request.state) ? Math.max(now, request.until ?? now) : 0;
  return { machine, changed: true };
};

/**
 * Per-frame locomotion resolution: expired timed states fall back to
 * jump/run/idle from movement facts, so the hero can never stay stuck
 * in an attack/skill pose and never slides in idle while moving.
 */
export const resolveAnim = (
  machine: AnimMachine,
  facts: { moving: boolean; grounded: boolean; dead: boolean },
  now: number,
): HeroAnimState => {
  if (facts.dead) { machine.state = 'death'; machine.until = 0; return machine.state; }
  if (machine.state === 'death') { machine.state = 'idle'; machine.until = 0; }
  if (isTimed(machine.state) && now < machine.until) return machine.state;
  const locomotion: HeroAnimState = !facts.grounded ? 'jump' : facts.moving ? 'run' : 'idle';
  machine.state = locomotion;
  machine.until = 0;
  return machine.state;
};

/** Jump pose frame: rising vs falling (existing run-sheet frames). */
export const DOUBLE_JUMP_FLIP_MS = 300;

export const assassinJumpFrame = (vy: number, flipLeftMs: number): number => {
  if (flipLeftMs > DOUBLE_JUMP_FLIP_MS / 2) return 5;
  if (flipLeftMs > 0) return 6;
  if (vy < -380) return 1;
  if (vy < -150) return 2;
  return vy < 120 ? 3 : 4;
};

export const rollFrame = (leftMs: number, totalMs: number): number =>
  Math.min(5, Math.max(0, Math.floor((1 - leftMs / totalMs) * 6)));

export const jumpFrame = (vy: number, heroKind: string): number =>
  vy < 0 ? (heroKind === 'archer' ? 3 : 1) : 5;
