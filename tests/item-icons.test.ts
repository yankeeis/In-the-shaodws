import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync } from 'node:fs';
import { itemIconFile } from '../src/game/item-icons';
describe('generated item icons', () => {
  it('pack has 96 icons and gear mapping exists', () => {
    expect(readdirSync('public/assets/item-icons').filter(f=>f.endsWith('.png'))).toHaveLength(96);
    for (const slot of ['weapon','hood','armor','boots','ring','amulet'] as const)
      for (let tier=1;tier<=7;tier++)
        expect(existsSync(`public/assets/item-icons/${itemIconFile(slot,tier,'assassin')}`)).toBe(true);
    expect(itemIconFile('weapon',7,'mage',true)).toBe('boss-weapon-6.png');
  });
});
