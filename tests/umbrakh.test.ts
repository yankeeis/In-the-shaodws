import { describe, expect, it } from 'vitest';
import * as U from '../src/game/umbrakh';

describe('umbrakh', () => {
  it('uses only existing frames, in time order', () => {
    for (const def of Object.values(U.UMBRAKH_MOVES)) {
      let last = 0;
      for (const step of def.steps) {
        expect(step.frame).toBeLessThan(U.UMBRAKH_SHEETS[step.sheet]);
        expect(step.until).toBeGreaterThan(last);
        last = step.until;
      }
      for (const hit of def.hits) expect(hit.at).toBeLessThan(last);
    }
  });

  it('cannot be skipped past a phase border', () => {
    expect(U.umbrakhDamage(10_000, 1, 900, 900, 1)).toBe(300);
    expect(U.umbrakhDamage(10_000, 2, 600, 900, 1)).toBe(300);
    expect(U.umbrakhDamage(10_000, 3, 300, 900, 1)).toBe(10_000);
    expect(U.umbrakhDamage(5, 1, 600, 900, 1)).toBe(0);
  });

  it('cycles moves and frames', () => {
    expect(U.umbrakhMoveAt(1, 6)).toBe('combo');
    expect(U.umbrakhStepAt('slam', 9999)).toBeNull();
    expect(U.onceFrame(9999, 1000, 8)).toBe(7);
    expect(U.loopFrame(450, 100, 4)).toBe(0);
  });
});
