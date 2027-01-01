import { describe, expect, it } from 'vitest';
import { BROTHER_CURE_X, ORE_DAILY_LIMIT, brotherPoints, curesReady, emptyBrother, oreLeft, parseBrother, smithDiscounted } from '../src/game/brother-quest';
import { bossLocationAtX } from '../src/game/boss-arena';
import { BROTHER_FOUND_X, BROTHER_NOTE_X } from '../src/game/brother-quest';

describe('brother quest', () => {
  it('survives missing and broken saves', () => {
    for (const raw of [null, '{', '5', '{"step":"x","notes":99,"cures":[1]}']) expect(parseBrother(raw).step).toBe('none');
  });
  it('leads through notes to the brother', () => {
    expect(brotherPoints({ ...emptyBrother(), step: 'search' })[0]?.kind).toBe('note');
    expect(brotherPoints({ ...emptyBrother(), step: 'search', notes: 3 })[0]?.kind).toBe('brother');
  });
  it('needs all three cures', () => {
    expect(curesReady({ ...emptyBrother(), step: 'cure', cures: BROTHER_CURE_X })).toBe(true);
    expect(curesReady({ ...emptyBrother(), step: 'cure', cures: [BROTHER_CURE_X[0] ?? 0] })).toBe(false);
  });
  it('limits ore per day and discounts only a saved brother', () => {
    const state = { ...emptyBrother(), oreDay: 'a', oreBought: ORE_DAILY_LIMIT };
    expect(oreLeft(state, 'a')).toBe(0);
    expect(oreLeft(state, 'b')).toBe(ORE_DAILY_LIMIT);
    expect(smithDiscounted('saved', 100)).toBe(85);
    expect(smithDiscounted('shade', 100)).toBe(100);
  });
  it('keeps points outside boss places', () => {
    for (const x of [...BROTHER_NOTE_X, ...BROTHER_CURE_X, BROTHER_FOUND_X]) expect(bossLocationAtX(x)).toBeUndefined();
  });
});
