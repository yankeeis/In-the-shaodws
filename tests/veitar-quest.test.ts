import { sightingX } from '../src/game/veitar-quest';
import { describe, expect, it } from 'vitest';
import {
  GATE_INSIDE_X, GATE_OUTSIDE_X, ORUTAR_EDGE_X, TRAIL_END_X, gateBlocks, parseVeitarStep, startVeitarQuest, trailTarget,
} from '../src/game/veitar-quest';

describe('veitar quest', () => {
  it('starts only once, when the last letter is sold', () => {
    expect(startVeitarQuest('none', false)).toBe('none');
    expect(startVeitarQuest('none', true)).toBe('gate');
    expect(startVeitarQuest('found', true)).toBe('found');
    expect(startVeitarQuest('tablet', false)).toBe('tablet');
  });

  it('closes Orutar only until Ilme lets the hero in', () => {
    expect(gateBlocks('gate', ORUTAR_EDGE_X - 1)).toBe(true);
    expect(gateBlocks('gate', GATE_OUTSIDE_X)).toBe(false);
    expect(gateBlocks('tablet', GATE_INSIDE_X)).toBe(false);
  });

  it('never walks the shadow backwards or past the end', () => {
    expect(trailTarget(900, 300)).toBe(900);
    expect(trailTarget(900, 1000)).toBe(1130);
    expect(trailTarget(1900, 2400)).toBe(TRAIL_END_X);
  });

  it('reads a broken save as not started', () => {
    expect(parseVeitarStep(null)).toBe('none');
    expect(parseVeitarStep('nonsense')).toBe('none');
    expect(parseVeitarStep('follow')).toBe('follow');
  });
});

describe('night sighting', () => {
  it('stands ahead, behind when there is no room, or waits for a better place', () => {
    expect(sightingX(1000, 1, 0, 3000)).toBe(1160);
    expect(sightingX(2900, 1, 0, 3000)).toBe(2740);
    expect(sightingX(150, 1, 0, 300)).toBeNull();
  });
});
