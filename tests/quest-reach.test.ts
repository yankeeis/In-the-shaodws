import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BOSS_LOCATIONS } from '../src/game/locations';
import { QUESTS } from '../src/data/quests';

const scene = readFileSync('src/scenes/step-a-scene.ts', 'utf8');
const block = scene.slice(scene.indexOf('const zoneObjects'), scene.indexOf('for (const [target, x, line] of zoneObjects)'));
const objects: { target: string; x: number }[] = [];
for (const match of block.matchAll(/\.\.\.\[([\d,]+)\][^\n]*?=> \['([^']+)'/g)) {
  for (const x of match[1]!.split(',')) objects.push({ target: match[2]!, x: Number(x) });
}
for (const match of block.matchAll(/\['([^']+)', (\d+),/g)) objects.push({ target: match[1]!, x: Number(match[2]) });

describe('every interact quest can be finished', () => {
  it('no quest object is hidden inside a boss arena', () => {
    expect(objects.length).toBeGreaterThan(30);
    for (const { target, x } of objects) {
      if (target === 'pabaiga') continue;
      const inside = BOSS_LOCATIONS.find((gate) => x >= gate.arenaFromX && x <= gate.arenaToX);
      expect(inside, `${target} ${x}`).toBeUndefined();
    }
  });

  it('there are enough objects for each quest', () => {
    for (const quest of QUESTS.filter((entry) => entry.event === 'interact' && !['namas', 'žibintas'].includes(entry.target))) {
      expect(objects.filter((entry) => entry.target === quest.target).length, quest.id).toBeGreaterThanOrEqual(quest.total);
    }
  });
});
