import { locationAt } from './locations';

/**
 * Camera x for the current sub-location, matching positionWorld(): the
 * camera never shows the neighbouring sub-location, so an enemy beyond a
 * location edge is off-screen even when it is inside weapon range.
 */
export const cameraXForLocation = (
  heroX: number, viewportWidth: number, camLead: number,
): number => {
  const place = locationAt(heroX);
  const span = place.toX - place.fromX;
  if (!Number.isFinite(viewportWidth) || viewportWidth <= 0) return place.fromX;
  if (span <= viewportWidth) return Math.round(place.fromX - (viewportWidth - span) / 2);
  const wanted = heroX - viewportWidth * camLead;
  return Math.round(Math.min(place.toX - viewportWidth, Math.max(place.fromX, wanted)));
};

/** Enemy sprite (centre x ± halfWidth) intersects the visible screen. */
export const enemyOnScreen = (
  enemyX: number, camX: number, viewportWidth: number, halfWidth = 0,
): boolean => Number.isFinite(enemyX) && Number.isFinite(camX)
  && Number.isFinite(viewportWidth) && viewportWidth > 0
  && enemyX + Math.max(0, halfWidth) >= camX
  && enemyX - Math.max(0, halfWidth) <= camX + viewportWidth;

export interface HeroTargetInput {
  alive: boolean;
  gateUnlocked: boolean;
  transitioning: boolean;
  heroX: number;
  enemyX: number;
  enemyHomeX: number;
  camX: number;
  viewportWidth: number;
  enemyHalfWidth?: number;
  /** Weapon/skill range; omit for "any visible foe in this location". */
  range?: number | undefined;
}

/**
 * The one targeting rule for manual attacks, Auto and every skill/projectile:
 * alive, gate open, not mid location-transition, hero and enemy (current
 * position AND home) in the SAME sub-location, enemy actually on screen,
 * and inside the given range. No shooting into the next location or at an
 * off-screen enemy just because it is within 300px weapon range.
 */
export const heroCanTargetEnemy = (input: HeroTargetInput): boolean => {
  if (!input.alive || !input.gateUnlocked || input.transitioning) return false;
  const heroLocation = locationAt(input.heroX).id;
  if (locationAt(input.enemyX).id !== heroLocation) return false;
  if (locationAt(input.enemyHomeX).id !== heroLocation) return false;
  if (!enemyOnScreen(input.enemyX, input.camX, input.viewportWidth, input.enemyHalfWidth)) return false;
  if (input.range !== undefined
    && Math.abs(input.enemyX - input.heroX) > input.range) return false;
  return true;
};

/**
 * An enemy node (sprite + name label + HP bar) is drawn ONLY when the enemy
 * is actually on screen in the hero's current sub-location. Far enemies in
 * other locations must not show labels clamped/stacked at the screen edge.
 */
export const enemyNodeVisible = (input: {
  aliveOrDying: boolean;
  heroX: number;
  enemyX: number;
  enemyHomeX: number;
  camX: number;
  viewportWidth: number;
  enemyHalfWidth?: number;
}): boolean => {
  if (!input.aliveOrDying) return false;
  const heroLocation = locationAt(input.heroX).id;
  if (locationAt(input.enemyX).id !== heroLocation) return false;
  if (locationAt(input.enemyHomeX).id !== heroLocation) return false;
  return enemyOnScreen(input.enemyX, input.camX, input.viewportWidth, input.enemyHalfWidth);
};
