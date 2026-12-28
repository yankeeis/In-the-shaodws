import { describe, expect, it } from 'vitest';
import { DODGE_TAP_MS, goldLeftBehind, isDoubleTap, lostGoldPlace, parseLostGold } from '../src/game/own-shadow';
import { ownShadowLines } from '../src/data/dialogues';
import { BOSS_LOCATIONS, LOCATIONS, locationAt } from '../src/game/locations';

describe('dodge', () => {
  it('needs two quick taps the same way', () => {
    expect(isDoubleTap({ dir: 1, at: 1000 }, 1, 1000 + DODGE_TAP_MS)).toBe(true);
    expect(isDoubleTap({ dir: 1, at: 1000 }, 1, 1001 + DODGE_TAP_MS)).toBe(false);
    expect(isDoubleTap({ dir: -1, at: 1000 }, 1, 1100)).toBe(false);
  });
});

describe('own shadow after death', () => {
  it('holds a third of the gold and never a negative amount', () => {
    expect(goldLeftBehind(1000)).toBe(300);
    expect(goldLeftBehind(2)).toBe(0);
    expect(goldLeftBehind(-5)).toBe(0);
  });
  it('stands in the same location, outside boss arenas and away from the respawn point', () => {
    for (const place of LOCATIONS) {
      for (let x = place.fromX + 1; x < place.toX; x += 37) {
        if (BOSS_LOCATIONS.some((gate) => x >= gate.arenaFromX && x <= gate.arenaToX)) continue;
        const at = lostGoldPlace(x, place.spawnX);
        expect(locationAt(at).id, `${place.id} ${x}`).toBe(place.id);
        expect(Math.abs(at - place.spawnX), `${place.id} ${x}`).toBeGreaterThanOrEqual(100);
        expect(BOSS_LOCATIONS.some((gate) => at >= gate.arenaFromX && at <= gate.arenaToX)).toBe(false);
      }
    }
  });
  it('may wait without gold and speaks differently once the hero has a name', () => {
    expect(parseLostGold('{"x":2500,"gold":0}')).toEqual({ x: 2500, gold: 0 });
    expect(ownShadowLines(false, 0).some((line) => line.includes('{VARDAS}'))).toBe(false);
    expect(ownShadowLines(true, 5)[0]).toContain('{VARDAS}');
    expect(ownShadowLines(true, 5).at(-1)).not.toBe(ownShadowLines(true, 0).at(-1));
  });
  it('reads saves and ignores missing or damaged ones', () => {
    expect(parseLostGold('{"x":2500,"gold":120}')).toEqual({ x: 2500, gold: 120 });
    for (const raw of [null, '', 'null', '{}', '{"x":5}', '{"x":"a","gold":4}', '{"x":2500,"gold":null}', '{"x":2500,"gold":-1}']) expect(parseLostGold(raw)).toBeNull();
  });
});
