import { clampMobOutOfBossLocations } from './boss-arena';
import { locationAt } from './locations';

export const DODGE_TAP_MS = 280;
export const DODGE_MS = 260;
export const DODGE_SAFE_MS = 300;
export const DODGE_COOLDOWN_MS = 900;
export const DODGE_PACE = 2.4;
export const DEATH_GOLD_SHARE = 0.3;
const RESPAWN_GAP = 240;

export interface LostGold { readonly x: number; readonly gold: number }
export interface TapState { readonly dir: number; readonly at: number }

export const isDoubleTap = (last: TapState, dir: number, now: number): boolean =>
  last.dir === dir && now - last.at <= DODGE_TAP_MS;

export const goldLeftBehind = (gold: number): number => Math.floor(Math.max(0, gold) * DEATH_GOLD_SHARE);

export const lostGoldPlace = (deathX: number, respawnX: number): number => {
  const place = locationAt(deathX);
  const spaced = Math.abs(deathX - respawnX) < RESPAWN_GAP ? respawnX + RESPAWN_GAP : deathX;
  const inside = Math.min(place.toX - 60, Math.max(place.fromX + 60, spaced));
  return Math.round(clampMobOutOfBossLocations(inside, respawnX));
};

export const parseLostGold = (raw: string | null): LostGold | null => {
  try {
    const parsed = JSON.parse(raw ?? 'null') as { x?: unknown; gold?: unknown } | null;
    const x = Number(parsed?.x);
    const gold = Math.floor(Number(parsed?.gold));
    return Number.isFinite(x) && x > 0 && Number.isFinite(gold) && gold >= 0 && parsed?.gold !== null && parsed?.gold !== undefined ? { x, gold } : null;
  } catch {
    return null;
  }
};
