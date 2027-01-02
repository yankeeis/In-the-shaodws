import { describe, expect, it } from 'vitest';
import { acceptReturnQuests, emptyCodex } from '../src/game/codex-quests';
import { questStageOf } from '../src/data/quests';

describe('returned people quests', () => {
  it('gives each quest once, when its person is back', () => {
    const state = emptyCodex();
    expect(acceptReturnQuests(state, 0)).toEqual([]);
    expect(acceptReturnQuests(state, questStageOf('kuo-maitinasi-sviesa')).map((q) => q.giver)).toEqual(['Orume']);
    expect(acceptReturnQuests(state, questStageOf('taroth-tiesa')).map((q) => q.giver)).toEqual(['Ilme']);
    expect(acceptReturnQuests(state, questStageOf('apverstas-miestas')).map((q) => q.giver)).toEqual(['Ziveth']);
    expect(acceptReturnQuests(state, 99)).toEqual([]);
  });
});
