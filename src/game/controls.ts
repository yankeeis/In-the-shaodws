// Pure control-state helpers for the phone/keyboard controls. Kept out of
// the scene so stuck-input regressions can be unit-tested: an archer charge
// belongs to exactly one source (one pointer, or the J key), only that
// source can release it, and a cancelled pointer never fires the shot.

export type ChargeSource = number | 'key';

export interface ChargeState {
  startedAt: number;
  source: ChargeSource | null;
}

export const idleCharge = (): ChargeState => ({ startedAt: 0, source: null });

/** Start a charge unless one is already held by another source. */
export const beginCharge = (state: ChargeState, source: ChargeSource, now: number): ChargeState =>
  state.source !== null || !Number.isFinite(now) ? state : { startedAt: now, source };

/**
 * End a charge. Returns the held time only for a real release by the owning
 * source; pointercancel / lost capture / blur pass `cancelled` and must
 * never shoot. A release from any other source is ignored entirely.
 */
export const endCharge = (
  state: ChargeState,
  source: ChargeSource,
  now: number,
  cancelled = false,
): { state: ChargeState; heldMs: number | null } => {
  if (state.source === null || state.source !== source) return { state, heldMs: null };
  return { state: idleCharge(), heldMs: cancelled ? null : Math.max(0, now - state.startedAt) };
};

/** Both directions held: the most recently pressed one wins. */
export const resolveMove = (wantLeft: boolean, wantRight: boolean, lastDir: number): -1 | 0 | 1 => {
  if (wantLeft && wantRight) return lastDir < 0 ? -1 : 1;
  if (wantLeft) return -1;
  if (wantRight) return 1;
  return 0;
};
