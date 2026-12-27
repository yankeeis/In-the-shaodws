import { describe, expect, it } from 'vitest';
import { cameraXForLocation, enemyOnScreen, heroCanTargetEnemy } from '../src/game/targeting';
import type { HeroTargetInput } from '../src/game/targeting';

// Phone 390px, camera lead 0.36 (hero ~140px from the left edge).
const base = (over: Partial<HeroTargetInput>): HeroTargetInput => ({
  alive: true, gateUnlocked: true, transitioning: false,
  heroX: 1500, enemyX: 1650, enemyHomeX: 1650,
  camX: cameraXForLocation(1500, 390, 0.36), viewportWidth: 390,
  enemyHalfWidth: 24, range: 300, ...over,
});

describe('hero targeting: visible, same location, in range', () => {
  it('targets a visible enemy in the same sub-location within range', () => {
    expect(heroCanTargetEnemy(base({}))).toBe(true);
  });

  it('does not shoot into the next sub-location before entering it', () => {
    // Hero at the end of shoketh-1 (1100-2267), enemy just inside
    // shoketh-2, only ~100px away and inside archer range 300.
    const heroX = 2240;
    expect(heroCanTargetEnemy(base({
      heroX, enemyX: 2340, enemyHomeX: 2340,
      camX: cameraXForLocation(heroX, 390, 0.36),
    }))).toBe(false);
    // Same enemy becomes targetable once the hero has crossed over.
    const insideX = 2300;
    expect(heroCanTargetEnemy(base({
      heroX: insideX, enemyX: 2340, enemyHomeX: 2340,
      camX: cameraXForLocation(insideX, 390, 0.36),
    }))).toBe(true);
  });

  it('does not shoot back into the previous sub-location', () => {
    const heroX = 2290; // just inside shoketh-2
    expect(heroCanTargetEnemy(base({
      heroX, enemyX: 2200, enemyHomeX: 2200,
      camX: cameraXForLocation(heroX, 390, 0.36),
    }))).toBe(false);
  });

  it('does not target an off-screen enemy inside weapon range', () => {
    // Archer range 300 but only ~250px visible ahead on a 390px phone.
    expect(heroCanTargetEnemy(base({ enemyX: 1790, enemyHomeX: 1790 }))).toBe(false);
    expect(heroCanTargetEnemy(base({ enemyX: 1210, enemyHomeX: 1210 }))).toBe(false);
    // Partially visible at the edge still counts.
    expect(enemyOnScreen(1770, base({}).camX, 390, 24)).toBe(true);
  });

  it('does not target beyond range, while transitioning, dead or gated', () => {
    expect(heroCanTargetEnemy(base({ range: 100 }))).toBe(false);
    expect(heroCanTargetEnemy(base({ transitioning: true }))).toBe(false);
    expect(heroCanTargetEnemy(base({ alive: false }))).toBe(false);
    expect(heroCanTargetEnemy(base({ gateUnlocked: false }))).toBe(false);
  });

  it('camera is clamped inside the current sub-location', () => {
    // At the right edge the camera stops at toX - width: the next
    // location is never on screen before crossing.
    expect(cameraXForLocation(2260, 390, 0.36)).toBe(2267 - 390);
    expect(cameraXForLocation(1110, 390, 0.36)).toBe(1100);
  });
});

describe('enemy node/label visibility', () => {
  it('far enemies in other locations draw no label at the screen edge', async () => {
    const { enemyNodeVisible } = await import('../src/game/targeting');
    // Hero in Veinash-1 (11800-13033), camera at its left edge.
    const base = { aliveOrDying: true, heroX: 11900, camX: 11800, viewportWidth: 390 };
    expect(enemyNodeVisible({ ...base, enemyX: 12100, enemyHomeX: 12100 })).toBe(true);
    // Same location but far off-screen right: no stacked label.
    expect(enemyNodeVisible({ ...base, enemyX: 12980, enemyHomeX: 12980 })).toBe(false);
    // Other sub-location (Shonash deep in Veinash-3): never.
    expect(enemyNodeVisible({ ...base, enemyX: 14410, enemyHomeX: 14410 })).toBe(false);
    expect(enemyNodeVisible({ ...base, aliveOrDying: false, enemyX: 12100, enemyHomeX: 12100 })).toBe(false);
  });
});
