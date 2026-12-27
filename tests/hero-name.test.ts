import { describe, expect, it } from 'vitest';
import { loadHeroName, parseHeroName } from '../src/game/hero-name';
import { QUESTS } from '../src/data/quests';
import { QUEST_DIALOGUES } from '../src/data/dialogues';

describe('hero name', () => {
  it('accepts Lithuanian names and tidies spaces', () => {
    expect(parseHeroName('  Žygimantas   Šarūnas ')).toEqual({ ok: false, reason: 'Vardas per ilgas — iki 16 ženklų.' });
    expect(parseHeroName('  Ąžuolas  Jr ')).toEqual({ ok: true, name: 'Ąžuolas Jr' });
    expect(parseHeroName('Ana-Marija')).toEqual({ ok: true, name: 'Ana-Marija' });
  });
  it('rejects empty, short and markup input', () => {
    for (const raw of ['', '   ', 'A', '<b>x</b>', '1234', '-Jonas']) expect(parseHeroName(raw).ok).toBe(false);
  });
  it('ignores a damaged saved name', () => {
    expect(loadHeroName(null)).toBe('');
    expect(loadHeroName('<img>')).toBe('');
    expect(loadHeroName('Marius')).toBe('Marius');
  });
  it('the last quest is the talk with Taroth and has its own lines', () => {
    const stage = QUESTS.findIndex((quest) => quest.id === 'tavo-vardas');
    expect(QUESTS[stage]).toMatchObject({ event: 'talk', target: 'Taroth', total: 1 });
    expect(QUEST_DIALOGUES[`${stage}:Taroth`]?.length).toBeGreaterThan(0);
  });
});
