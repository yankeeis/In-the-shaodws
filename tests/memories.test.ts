import { describe, expect, it } from 'vitest';
import { MEMORY_SCENES, memoryScene } from '../src/game/memories';

describe('memories', () => {
  it('tells four different scenes in order found', () => {
    expect(MEMORY_SCENES).toHaveLength(4);
    [1, 2, 3, 4].forEach((found) => expect(memoryScene(found)).toBe(MEMORY_SCENES[found - 1]));
    expect(memoryScene(0)).toBe(MEMORY_SCENES[0]);
    expect(memoryScene(9)).toBe(MEMORY_SCENES[3]);
  });
});
