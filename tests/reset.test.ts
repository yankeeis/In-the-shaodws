import { describe, expect, it } from 'vitest';
import { clearGameSave, gameSaveKeys } from '../src/game/reset';
import { SETTINGS_KEY } from '../src/game/settings';

const fakeStorage = (initial: Record<string, string>) => {
  const data = new Map(Object.entries(initial));
  return {
    data,
    get length() { return data.size; },
    key: (index: number) => [...data.keys()][index] ?? null,
    removeItem: (key: string) => { data.delete(key); },
  };
};

describe('new game reset', () => {
  it('clears levels, quests, talents and gear, keeps settings', () => {
    const storage = fakeStorage({
      'in-the-shadows-save-v1': '{}',
      'in-the-shadows-save-corrupt-backup': '{}',
      'in-the-shadows-step-a-v1': '{"level":7}',
      'in-the-shadows-step-a-v1-ore': '12',
      'in-the-shadows-step-a-v1-quest': '5',
      'in-the-shadows-step-a-v1-qclaimed': '[1,2]',
      'in-the-shadows-step-a-v1-qitems': '{}',
      'in-the-shadows-step-a-v1-talents-assassin': '[1,0,0]',
      'in-the-shadows-step-a-v1-gear': '{}',
      'in-the-shadows-step-a-v1-weapon': 'on',
      [SETTINGS_KEY]: '{"muted":true}',
      'some-other-app': 'keep',
    });
    const removed = clearGameSave(storage);
    expect(removed).toHaveLength(10);
    expect([...storage.data.keys()].sort()).toEqual([SETTINGS_KEY, 'some-other-app'].sort());
    expect(gameSaveKeys(storage)).toEqual([]);
  });

  it('no save keys means no continue/new-game state', () => {
    expect(gameSaveKeys(fakeStorage({ [SETTINGS_KEY]: '{}' }))).toEqual([]);
  });
});
