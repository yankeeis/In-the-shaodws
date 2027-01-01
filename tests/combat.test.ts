import { describe, expect, it } from 'vitest';
import { PARRY_WINDOW_MS, finisherFrame, finisherX, parries } from '../src/game/combat';

describe('combat', () => {
  it('parries only in time and facing the foe', () => {
    expect(parries(100, 0, 1, 0, 50)).toBe(true);
    expect(parries(PARRY_WINDOW_MS + 1, 0, 1, 0, 50)).toBe(false);
    expect(parries(100, 0, -1, 0, 50)).toBe(false);
  });
  it('plays the finisher from first to last frame', () => {
    expect(finisherFrame(0)).toBe(0);
    expect(finisherFrame(1500)).toBe(7);
    expect(finisherX(0, 100, 0)).toBe(0);
    expect(finisherX(0, 100, 900)).toBe(100);
  });
});
