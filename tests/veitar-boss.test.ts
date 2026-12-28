import { describe, expect, it } from 'vitest';
import { checkpointEntries, CHECKPOINTS } from '../src/game/checkpoints';
import { BOSS_LOCATIONS, VEITAR_GATE, inferredDefeatedBosses, setVeitarGate } from '../src/game/locations';
import { maskName, parseLetters } from '../src/game/name-letters';
import { VEITAR_THRUST_LENGTH, fightLetters, thrustHits, veitarMove, veitarPowers, veitarSpear } from '../src/game/veitar-boss';

describe('Veitar fight', () => {
  const sold = parseLetters('{"sold":["blade","blood","step","silence"]}');

  it('rests at the end of each pattern', () => {
    expect([0, 1, 2, 3].map((step) => veitarMove(1, step))).toEqual(['thrust', 'name', 'wave', 'tired']);
    expect(veitarMove(2, 5)).toBe('tired');
  });

  it('thrust hits only ahead of him', () => {
    expect(thrustHits(500, -1, 500 - VEITAR_THRUST_LENGTH)).toBe(true);
    expect(thrustHits(500, -1, 560)).toBe(false);
    expect(thrustHits(500, 1, 500 + VEITAR_THRUST_LENGTH + 1)).toBe(false);
  });

  it('uses only the powers the hero bought', () => {
    expect(veitarPowers(parseLetters(null))).toMatchObject({ damageMult: 1, tempo: 1, heal: 0 });
    expect(veitarPowers(sold).tempo).toBeLessThan(1);
  });

  it('gives back one part of the name per fatigue', () => {
    expect(maskName('Marius', fightLetters('Marius', sold, 0))).toBe('______');
    expect(maskName('Marius', fightLetters('Marius', sold, 1))).toBe('M_____');
    expect(maskName('Marius', fightLetters('Marius', sold, 9))).toBe('Marius');
  });

  it('keeps his gate closed until asked and never counts him as already beaten', () => {
    setVeitarGate(true);
    expect(BOSS_LOCATIONS).toContain(VEITAR_GATE);
    expect(inferredDefeatedBosses(99)).not.toContain('veitar');
    setVeitarGate(false);
    expect(BOSS_LOCATIONS).not.toContain(VEITAR_GATE);
  });

  it('has a chapter shortcut with every letter sold', () => {
    const checkpoint = CHECKPOINTS.find((entry) => entry.id === 'veitar')!;
    const entries = Object.fromEntries(checkpointEntries(checkpoint, 'Al'));
    expect(entries['in-the-shadows-step-a-v1-veitar']).toBe('found');
    expect(parseLetters(entries['in-the-shadows-step-a-v1-letters']!).sold).toHaveLength(2);
  });

  it('names the spear for each class', () => {
    expect(new Set((['assassin', 'archer', 'mage'] as const).map((kind) => veitarSpear(kind).name)).size).toBe(3);
  });
});
