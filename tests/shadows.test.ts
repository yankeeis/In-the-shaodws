import { describe, expect, it } from 'vitest';
import { RARE_MOBS, SHADOWS } from '../src/data/shadows';
import { ENEMIES } from '../src/data/enemies';
import { collectShadow, equipShadow, parseShadows, shadowFrom, unreachableShadows } from '../src/game/shadows';
import { BOSS_LOCATIONS, locationAt } from '../src/game/locations';

describe('shadows', () => {
  it('old and damaged saves start with an empty collection', () => {
    for (const raw of [null, '', 'x', 'null', '[]', '{"owned":["nera"],"equipped":"nera"}']) {
      expect(parseShadows(raw)).toEqual({ owned: [], equipped: null });
    }
  });
  it('survives a save round trip and never wears an unowned shadow', () => {
    const state = parseShadows(null);
    collectShadow(state, 'kethzi'); collectShadow(state, 'gradul');
    equipShadow(state, 'gradul', false);
    expect(parseShadows(JSON.stringify(state))).toEqual({ owned: ['kethzi', 'gradul'], equipped: 'gradul' });
    expect(parseShadows('{"owned":["kethzi"],"equipped":"tarren"}').equipped).toBeNull();
  });
  it('is collected once, the first one is worn, and changing needs peace', () => {
    const state = parseShadows(null);
    expect(collectShadow(state, 'kethzi')).toBe(true);
    expect(state.equipped).toBe('kethzi');
    expect(collectShadow(state, 'kethzi')).toBe(false);
    collectShadow(state, 'tarren');
    expect(equipShadow(state, 'tarren', true)).toBe(false);
    expect(equipShadow(state, 'gradul', false)).toBe(false);
    expect(equipShadow(state, null, false)).toBe(true);
  });
  it('only the rare wolf drops, and an owned shadow never drops again', () => {
    const state = parseShadows(null);
    expect(shadowFrom('kethzi', false, state)).toBeNull();
    expect(shadowFrom('kethzi', true, state)?.id).toBe('kethzi');
    expect(shadowFrom('tarren', false, state)?.id).toBe('tarren');
    collectShadow(state, 'kethzi');
    expect(shadowFrom('kethzi', true, state)).toBeNull();
  });
  it('a boss that never returns gives its shadow to old saves', () => {
    const state = parseShadows(null);
    expect(unreachableShadows(state, ['gradul', 'tarren']).map((entry) => entry.id)).toEqual(['gradul']);
    collectShadow(state, 'gradul');
    expect(unreachableShadows(state, ['gradul'])).toEqual([]);
  });
  it('data is complete: unique ids, real mobs, every rare shadow has its rare mob', () => {
    expect(new Set(SHADOWS.map((entry) => entry.id)).size).toBe(SHADOWS.length);
    for (const shadow of SHADOWS) {
      expect(ENEMIES[shadow.kind]).toBeDefined();
      expect(shadow.cooldownMs).toBeGreaterThan(0);
      if (shadow.rare) expect(RARE_MOBS.some((mob) => mob.kind === shadow.kind)).toBe(true);
    }
    for (const mob of RARE_MOBS) {
      expect(BOSS_LOCATIONS.some((gate) => mob.x >= gate.arenaFromX && mob.x <= gate.arenaToX)).toBe(false);
      expect(locationAt(mob.x).toX - mob.x).toBeGreaterThan(30);
    }
  });
});
