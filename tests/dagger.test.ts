import { describe, expect, it } from 'vitest';
import { DAGGER_BLADES } from '../src/game/dagger-blade';
import { BLADE_EYE_GLOW, bladeGlowColor } from '../src/game/dagger-glow';

describe('durklo švytėjimas', () => {
  it('ima durklo retumo spalvą tik nuo epic', () => {
    expect(bladeGlowColor(null)).toBe(BLADE_EYE_GLOW);
    expect(bladeGlowColor('rare')).toBe(BLADE_EYE_GLOW);
    expect(bladeGlowColor('epic')).not.toBe(BLADE_EYE_GLOW);
    expect(bladeGlowColor('legendary')).not.toBe(bladeGlowColor('epic'));
  });

  it('ašmenys telpa į herojaus kadrą', () => {
    for (const blade of Object.values(DAGGER_BLADES).flat()) {
      if (!blade) continue;
      const [x1, y1, x2, y2] = blade;
      for (const x of [x1, x2]) expect(x >= 0 && x <= 160).toBe(true);
      for (const y of [y1, y2]) expect(y >= 0 && y <= 104).toBe(true);
    }
  });
});
