import { SHADOWS } from '../data/shadows';
import type { ShadowDef } from '../data/shadows';
import { mainBossGone } from './boss-encounters';

export interface ShadowState { owned: string[]; equipped: string | null }

export const shadowById = (id: string | null): ShadowDef | null => SHADOWS.find((entry) => entry.id === id) ?? null;

export const parseShadows = (raw: string | null): ShadowState => {
  try {
    const parsed = JSON.parse(raw ?? '{}') as { owned?: unknown; equipped?: unknown } | null;
    const listed = Array.isArray(parsed?.owned) ? parsed.owned : [];
    const owned = SHADOWS.map((entry) => entry.id).filter((id) => listed.includes(id));
    const equipped = typeof parsed?.equipped === 'string' && owned.includes(parsed.equipped) ? parsed.equipped : null;
    return { owned, equipped };
  } catch {
    return { owned: [], equipped: null };
  }
};

export const collectShadow = (state: ShadowState, id: string): boolean => {
  if (!shadowById(id) || state.owned.includes(id)) return false;
  state.owned.push(id);
  state.equipped ??= id;
  return true;
};

export const equipShadow = (state: ShadowState, id: string | null, inCombat: boolean): boolean => {
  if (inCombat || (id !== null && !state.owned.includes(id))) return false;
  state.equipped = id;
  return true;
};

export const shadowFrom = (kind: string, rare: boolean, state: ShadowState): ShadowDef | null =>
  SHADOWS.find((entry) => entry.kind === kind && (!entry.rare || rare) && !state.owned.includes(entry.id)) ?? null;

export const unreachableShadows = (state: ShadowState, defeatedBosses: readonly string[]): readonly ShadowDef[] =>
  SHADOWS.filter((entry) => !state.owned.includes(entry.id) && mainBossGone(entry.kind, defeatedBosses));
