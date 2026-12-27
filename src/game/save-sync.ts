import { GAME_KEY_PREFIX } from './reset';
import type { KeyValueStorage, WritableStorage } from './reset';

export interface ReadableStorage extends KeyValueStorage, WritableStorage {
  getItem(key: string): string | null;
}
export type SaveEntries = Readonly<Record<string, string>>;
export interface CloudSave { readonly entries: SaveEntries; readonly savedAt: number; readonly backup: SaveEntries | null }

export const BACKUP_KEY = 'its-previous-game';
export const SAVED_AT_KEY = 'its-saved-at';
const QUEST_KEY = 'in-the-shadows-step-a-v1-quest';
const STATE_KEY = 'in-the-shadows-step-a-v1';

export const snapshotSave = (storage: ReadableStorage): SaveEntries => {
  const entries: Record<string, string> = {};
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    const value = key?.startsWith(GAME_KEY_PREFIX) ? storage.getItem(key) : null;
    if (key && value !== null) entries[key] = value;
  }
  return Object.fromEntries(Object.entries(entries).sort(([a], [b]) => (a < b ? -1 : 1)));
};

export const parseEntries = (value: unknown): SaveEntries | null => {
  let parsed: unknown = value;
  if (typeof value === 'string') {
    try { parsed = JSON.parse(value) as unknown; } catch { return null; }
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
  const entries = Object.entries(parsed as Record<string, unknown>)
    .filter((entry): entry is [string, string] => entry[0].startsWith(GAME_KEY_PREFIX) && typeof entry[1] === 'string');
  return entries.length > 0 ? Object.fromEntries(entries) : null;
};

export const hasProgress = (entries: SaveEntries | null): entries is SaveEntries =>
  entries !== null && entries[STATE_KEY] !== undefined;

export const describeSave = (entries: SaveEntries): { readonly level: number; readonly stage: number } => {
  let level = 1;
  try {
    level = Math.max(1, Math.floor(Number((JSON.parse(entries[STATE_KEY] ?? '{}') as { level?: unknown }).level) || 1));
  } catch { level = 1; }
  return { level, stage: Math.max(0, Math.floor(Number(entries[QUEST_KEY]) || 0)) };
};

export const restoreSave = (storage: ReadableStorage, entries: SaveEntries): void => {
  const stale: string[] = [];
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (key?.startsWith(GAME_KEY_PREFIX) && entries[key] === undefined) stale.push(key);
  }
  for (const key of stale) storage.removeItem(key);
  for (const [key, value] of Object.entries(entries)) storage.setItem(key, value);
};

export const pickSave = (local: SaveEntries, localSavedAt: number, cloud: CloudSave | null): 'local' | 'cloud' => {
  if (!cloud || !hasProgress(cloud.entries)) return 'local';
  if (!hasProgress(local)) return 'cloud';
  return cloud.savedAt > localSavedAt ? 'cloud' : 'local';
};

export const readBackup = (storage: ReadableStorage): SaveEntries | null => {
  const backup = parseEntries(storage.getItem(BACKUP_KEY));
  return hasProgress(backup) ? backup : null;
};

export const backupCurrent = (storage: ReadableStorage): void => {
  const current = snapshotSave(storage);
  if (hasProgress(current)) storage.setItem(BACKUP_KEY, JSON.stringify(current));
};
