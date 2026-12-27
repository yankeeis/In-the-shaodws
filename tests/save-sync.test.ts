import { describe, expect, it } from 'vitest';
import { CHECKPOINTS, checkpointEntries } from '../src/game/checkpoints';
import { QUESTS, QUEST_DONE_STAGE, migrateQuestSave, questStageOf } from '../src/data/quests';
import { parseGearState } from '../src/game/gear';
import { locationById, locationStatus } from '../src/game/locations';
import { BACKUP_KEY, backupCurrent, describeSave, parseEntries, pickSave, readBackup, restoreSave, snapshotSave } from '../src/game/save-sync';
import type { ReadableStorage } from '../src/game/save-sync';

const K = 'in-the-shadows-step-a-v1';
const memory = (initial: Record<string, string> = {}): ReadableStorage => {
  const map = new Map(Object.entries(initial));
  return {
    get length() { return map.size; },
    key: (index) => [...map.keys()][index] ?? null,
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => { map.set(key, value); },
    removeItem: (key) => { map.delete(key); },
  };
};

describe('save copies', () => {
  it('copies only game keys and restores them exactly', () => {
    const storage = memory({ [K]: '{"level":21}', [`${K}-quest`]: '33', other: 'x' });
    const copy = snapshotSave(storage);
    expect(Object.keys(copy)).toEqual([K, `${K}-quest`]);
    const target = memory({ [`${K}-ore`]: '5', other: 'y' });
    restoreSave(target, copy);
    expect(snapshotSave(target)).toEqual(copy);
    expect(target.getItem('other')).toBe('y');
    expect(describeSave(copy)).toEqual({ level: 21, stage: 33 });
  });
  it('an emptied browser takes the account save, otherwise the newer one wins', () => {
    const cloud = { entries: { [K]: '{"level":21}' }, savedAt: 500, backup: null };
    expect(pickSave({}, 0, cloud)).toBe('cloud');
    expect(pickSave({ [K]: '{"level":2}' }, 900, cloud)).toBe('local');
    expect(pickSave({ [K]: '{"level":2}' }, 100, cloud)).toBe('cloud');
    expect(pickSave({ [K]: '{"level":2}' }, 0, null)).toBe('local');
  });
  it('keeps one previous game and ignores damaged copies', () => {
    const storage = memory({ [K]: '{"level":9}' });
    backupCurrent(storage);
    expect(readBackup(storage)?.[K]).toBe('{"level":9}');
    storage.setItem(BACKUP_KEY, 'not json');
    expect(readBackup(storage)).toBeNull();
    expect(parseEntries('{"evil":"1"}')).toBeNull();
  });
});

describe('checkpoints', () => {
  it('every checkpoint loads at its quest with worn gear and an open location', () => {
    for (const checkpoint of CHECKPOINTS) {
      const stage = questStageOf(checkpoint.quest);
      expect(stage, checkpoint.id).toBeGreaterThanOrEqual(0);
      expect(stage).toBeLessThan(QUEST_DONE_STAGE);
      if (stage === 0) continue;
      const save = Object.fromEntries(checkpointEntries(checkpoint, 'Marius'));
      const loaded = migrateQuestSave(stage, 0, save[`${K}-qclaimed`]!, save[`${K}-qpending`]!, 2, '0');
      expect(QUESTS[loaded.stage]?.id).toBe(checkpoint.quest);
      expect(loaded.pending).toEqual([]);
      expect(Object.values(parseGearState(save[`${K}-gear`]!, { hasWeapon: true, weaponEquipped: true, hasHood: false }).equipped)).not.toContain(null);
      expect(locationStatus(locationById(checkpoint.spawn)!, {
        questStage: stage, level: checkpoint.level, defeatedBosses: [],
      }).unlocked, checkpoint.id).toBe(true);
    }
  });
});
