import { SETTINGS_KEY, updateSettings } from './settings';

// New game / reset: the real progress (level, XP, gold, quests, talents,
// gear, ore) lives under many 'in-the-shadows-step-a-v1-*' keys plus the
// older session save, so deleting one key left the levels in place.
// Sweep every game key by prefix — including ones added later — and keep
// only player settings (sound, reduced motion). seenIntro is cleared so
// a fresh start shows the intro again.
export const GAME_KEY_PREFIX = 'in-the-shadows-';

export interface KeyValueStorage {
  readonly length: number;
  key(index: number): string | null;
  removeItem(key: string): void;
}

export const gameSaveKeys = (storage: KeyValueStorage): string[] => {
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (key && key.startsWith(GAME_KEY_PREFIX) && key !== SETTINGS_KEY) keys.push(key);
  }
  return keys;
};

export const clearGameSave = (storage: KeyValueStorage): string[] => {
  const removed = gameSaveKeys(storage);
  for (const key of removed) storage.removeItem(key);
  return removed;
};

export interface WritableStorage {
  setItem(key: string, value: string): void;
}

/** Write save entries one by one: a quota/private-mode failure on one key
 *  must neither crash the game nor skip the remaining keys. Returns the
 *  keys that failed (empty when everything was written). */
export const writeSaveEntries = (
  storage: WritableStorage,
  entries: readonly (readonly [string, string])[],
): string[] => {
  const failed: string[] = [];
  for (const [key, value] of entries) {
    try {
      storage.setItem(key, value);
    } catch {
      failed.push(key);
    }
  }
  return failed;
};

export const resetGameSave = (): void => {
  clearGameSave(window.localStorage);
  updateSettings({ seenIntro: false });
};
