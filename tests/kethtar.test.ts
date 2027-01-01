import { describe, expect, it } from 'vitest';
import { kethtarFeint, kethtarHold, KETHTAR_MOVES, KETHTAR_ORDER, KETHTAR_TIRED_MS, kethtarFrame, kethtarMoveAt, kethtarStuckFrame, kethtarStunFrame } from '../src/game/kethtar';

describe('Kethtar moves', () => {
  it('uses every move and repeats the order', () => {
    expect(new Set(KETHTAR_ORDER)).toEqual(new Set(['double', 'heavy', 'slam', 'throw']));
    expect(kethtarMoveAt(KETHTAR_ORDER.length)).toBe(KETHTAR_ORDER[0]);
  });

  it('telegraphs every hit and ends melee moves', () => {
    for (const move of Object.values(KETHTAR_MOVES)) expect(move.hits[0]).toBeGreaterThanOrEqual(600);
    expect(kethtarFrame('heavy', 0)).toBe(0);
    expect(kethtarFrame('heavy', 5000)).toBeNull();
  });

  it('only the ground slam cannot be parried', () => {
    expect(Object.entries(KETHTAR_MOVES).filter(([, move]) => !move.parryable).map(([name]) => name)).toEqual(['slam']);
  });

  it('holds a feinted swing and still reports the time left', () => {
    expect(kethtarFeint('slam', 0)).toBe(0);
    expect(kethtarFeint('heavy', 0.9)).toBe(0);
    expect(kethtarFeint('heavy', 0)).toBeGreaterThan(0);
    expect(kethtarHold('heavy', 500, 400)).toEqual({ at: 500, wait: 400 });
    expect(kethtarHold('heavy', 1100, 400)).toEqual({ at: 900, wait: 200 });
    expect(kethtarHold('heavy', 1600, 400)).toEqual({ at: 1200, wait: 0 });
  });

  it('keeps tired and stunned frames inside the sheet', () => {
    expect(kethtarStuckFrame(KETHTAR_TIRED_MS - 1)).toBe(5);
    for (const ms of [0, 200, 500, 5000]) expect(kethtarStunFrame(ms)).toBeLessThanOrEqual(5);
  });
});
