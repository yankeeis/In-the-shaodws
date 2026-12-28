import { describe, expect, it } from 'vitest';
import { gearStatDiffs } from '../src/game/gear';

describe('gear comparison', () => {
  const base = { damage: 10, maxHp: 50, armor: 0, critChance: 0.05, moveSpeedPct: 0 };

  it('marks gains and losses and skips equal stats', () => {
    expect(gearStatDiffs({ ...base, damage: 22, maxHp: 20 }, base)).toEqual([
      { text: '+12 žala', better: true },
      { text: '−30 gyvybės', better: false },
    ]);
    expect(gearStatDiffs(base, base)).toEqual([]);
    expect(gearStatDiffs(base, null).every((entry) => entry.better)).toBe(true);
  });
});
