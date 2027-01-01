import { describe, expect, it } from 'vitest';
import { SHOKETH_PLATFORMS, buildPlatforms, floorAt, parseOpenedChests, sameLevel } from '../src/game/platforms';

const platforms = buildPlatforms(SHOKETH_PLATFORMS, () => 0);

describe('platforms', () => {
  it('lands only from above', () => {
    expect(floorAt(platforms, 1330, -120, 0)).toBe(-90);
    expect(floorAt(platforms, 1330, -40, 0)).toBe(0);
    expect(floorAt(platforms, 1230, -120, 0)).toBe(0);
  });

  it('keeps every height within a double jump and before the boss arena', () => {
    for (const platform of SHOKETH_PLATFORMS) {
      expect(platform.rise).toBeLessThan(250);
      expect(platform.x + platform.width / 2).toBeLessThan(3820);
    }
  });

  it('keeps fights on one level', () => {
    const first = platforms[0] ?? null;
    const third = platforms[2] ?? null;
    expect(sameLevel(platforms, 1330, -90, true, null)).toBe(false);
    expect(sameLevel(platforms, 1330, -90, true, first)).toBe(true);
    expect(sameLevel(platforms, 1330, -90, true, third)).toBe(false);
    expect(sameLevel(platforms, 1330, -130, false, null)).toBe(false);
    expect(sameLevel(platforms, 1230, 0, true, null)).toBe(true);
    expect(sameLevel(platforms, 1660, 0, true, third)).toBe(false);
  });

  it('reads opened chests', () => {
    expect(parseOpenedChests(null)).toEqual([]);
    expect(parseOpenedChests('p2,p7')).toEqual(['p2', 'p7']);
  });
});
