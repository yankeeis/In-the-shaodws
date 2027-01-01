import { describe, expect, it } from 'vitest';
import { locationAt } from '../src/game/locations';
import { PORTAL_Y, ARENA_MAX_X, ARENA_MIN_X, TOWER_PLATFORMS, TOWER_X, morvenaMoveAt, sheetFrame } from '../src/game/morvena';

describe('morvena', () => {
  it('needs only a double jump for every tower step', () => {
    let below = -44;
    for (const platform of TOWER_PLATFORMS) {
      expect(below - platform.y).toBeGreaterThan(132);
      expect(below - platform.y).toBeLessThan(250);
      below = platform.y;
    }
    expect(below).toBe(PORTAL_Y);
  });

  it('stays inside one location', () => {
    const id = locationAt(TOWER_X).id;
    for (const x of [ARENA_MIN_X - 40, ARENA_MAX_X + 40, TOWER_X - 130, TOWER_X + 130]) expect(locationAt(x).id).toBe(id);
  });

  it('cycles moves and clamps frames', () => {
    expect(morvenaMoveAt(0)).toBe('dive');
    expect(morvenaMoveAt(7)).toBe('dive');
    expect(sheetFrame(-10, 100)).toBe(0);
    expect(sheetFrame(1000, 100)).toBe(5);
  });
});
