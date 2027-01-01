import type { Rarity } from './items';

export const BLADE_EYE_GLOW = 0xffd24a;

export const bladeGlowColor = (rarity: Rarity | null): number =>
  rarity === 'epic' ? 0xb06ee8 : rarity === 'legendary' ? 0xff8a2a : BLADE_EYE_GLOW;
