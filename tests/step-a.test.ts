import { describe, expect, it } from 'vitest';
import {
  advanceWave,
  defaultStepAState,
  enemyStats,
  gainStepAXp,
  parseStepAState,
  retreatWave,
  waveComposition,
} from '../src/game/step-a';

describe('step A waves', () => {
  it('has three enemy kinds before the boss wave', () => {
    const kinds = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((wave) => waveComposition(wave)));
    expect(kinds).toEqual(new Set(['goblin', 'slime', 'skeleton']));
  });

  it('wave 10 is one boss', () => {
    expect(waveComposition(10)).toEqual(['boss']);
  });

  it('losing retreats one wave and keeps gold and level', () => {
    const state = { ...defaultStepAState(), wave: 10, gold: 321, level: 6 };
    retreatWave(state);
    expect(state.wave).toBe(9);
    expect(state.gold).toBe(321);
    expect(state.level).toBe(6);
    retreatWave({ ...state, wave: 1 });
  });

  it('boss clear starts a stronger loop', () => {
    const state = { ...defaultStepAState(), wave: 10 };
    expect(advanceWave(state)).toBe('boss-cleared');
    expect(state).toMatchObject({ wave: 1, loop: 2, bossKills: 1 });
    expect(enemyStats('goblin', 1, 2).maxHp).toBeGreaterThan(enemyStats('goblin', 1, 1).maxHp);
  });

  it('xp levels up and corrupt saves fall back safely', () => {
    const state = defaultStepAState();
    expect(gainStepAXp(state, 200)).toBeGreaterThan(0);
    expect(state.level).toBeGreaterThan(1);
    expect(parseStepAState('{bad')).toEqual(defaultStepAState());
    expect(parseStepAState(JSON.stringify({ wave: 99, gold: -5 })).wave).toBe(10);
  });
});
