import { BACKUP_KEY, SAVED_AT_KEY, hasProgress, parseEntries, pickSave, restoreSave, snapshotSave } from './save-sync';
import type { CloudSave } from './save-sync';

interface CloudSnapshot {
  readonly exists: boolean;
  readonly metadata: { readonly fromCache: boolean };
  data(): Record<string, unknown> | undefined;
}
interface CloudDocument {
  get(): Promise<CloudSnapshot>;
  set(data: Record<string, unknown>): Promise<void>;
}
interface ClaudeRuntime {
  use(name: 'db'): Promise<{ doc(path: string): CloudDocument } | null>;
  use(name: 'user'): Promise<{ id(): Promise<string | null> } | null>;
}
declare global {
  interface Window { claude?: ClaudeRuntime }
}

export type CloudStatus = 'off' | 'waiting' | 'saved' | 'error';
const START_WAIT_MS = 8000;
const PUSH_EVERY_MS = 6000;

let status: CloudStatus = 'off';
let target: CloudDocument | null = null;
let pushed = '';
let pushing = false;
let retryAt = 0;

export const cloudStatus = (): CloudStatus => status;

const parseCloud = (data: Record<string, unknown> | undefined): CloudSave | null => {
  const entries = parseEntries(data?.['entries']);
  if (!entries) return null;
  return { entries, savedAt: Number(data?.['savedAt']) || 0, backup: parseEntries(data?.['backup']) };
};

const fingerprint = (): string =>
  JSON.stringify(snapshotSave(window.localStorage)) + (window.localStorage.getItem(BACKUP_KEY) ?? '');

export const pushCloudSave = async (): Promise<void> => {
  if (!target || pushing || Date.now() < retryAt) return;
  const entries = snapshotSave(window.localStorage);
  const current = fingerprint();
  if (current === pushed || !hasProgress(entries)) return;
  pushing = true;
  const savedAt = Date.now();
  try {
    window.localStorage.setItem(SAVED_AT_KEY, String(savedAt));
    await target.set({
      entries: JSON.stringify(entries), savedAt, backup: window.localStorage.getItem(BACKUP_KEY) ?? '',
    });
    pushed = current;
    status = 'saved';
  } catch {
    status = 'error';
    retryAt = Date.now() + 30_000;
  } finally {
    pushing = false;
  }
};

const readCloud = async (document: CloudDocument): Promise<CloudSave | null> => {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const snapshot = await document.get();
    if (!snapshot.metadata.fromCache) return snapshot.exists ? parseCloud(snapshot.data()) : null;
    await new Promise((resolve) => { window.setTimeout(resolve, 1500); });
  }
  throw new Error('cloud save not confirmed');
};

const connect = async (runtime: ClaudeRuntime, started: () => boolean): Promise<void> => {
  const [db, user] = await Promise.all([runtime.use('db'), runtime.use('user')]);
  const id = await user?.id();
  if (!db || !id) { status = 'off'; return; }
  const document = db.doc(`data/users/${id}/game`);
  const cloud = await readCloud(document);
  const storage = window.localStorage;
  if (cloud) {
    if (cloud.backup && storage.getItem(BACKUP_KEY) === null) storage.setItem(BACKUP_KEY, JSON.stringify(cloud.backup));
    const choice = pickSave(snapshotSave(storage), Number(storage.getItem(SAVED_AT_KEY)) || 0, cloud);
    if (choice === 'cloud') {
      if (started()) storage.setItem(BACKUP_KEY, JSON.stringify(cloud.entries));
      else {
        restoreSave(storage, cloud.entries);
        storage.setItem(SAVED_AT_KEY, String(cloud.savedAt));
        pushed = fingerprint();
      }
    }
  }
  target = document;
  status = 'saved';
  void pushCloudSave();
  window.setInterval(() => { void pushCloudSave(); }, PUSH_EVERY_MS);
  window.document.addEventListener('visibilitychange', () => {
    if (window.document.visibilityState === 'hidden') void pushCloudSave();
  });
};

export const startCloudSave = async (): Promise<void> => {
  const runtime = window.claude;
  if (!runtime) return;
  status = 'waiting';
  let gameStarted = false;
  const ready = connect(runtime, () => gameStarted).catch(() => { status = 'error'; });
  await Promise.race([ready, new Promise((resolve) => { window.setTimeout(resolve, START_WAIT_MS); })]);
  gameStarted = true;
};
