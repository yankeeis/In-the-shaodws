import { SAVE_BACKUP_KEY, SAVE_KEY, createPlayer, parseSaveDetailed, serializeSave } from './logic';
import type { PlayerState } from './logic';
import { applyOffline, computeOffline } from './progression';
import type { OfflineRewards } from './progression';

export interface Session {
  player: PlayerState;
  pendingOffline: OfflineRewards | null;
  notice: 'corrupt' | 'clock' | null;
  noticeShown: boolean;
}

let session: Session | null = null;

export const loadSession = (defaultHeroX: number, now: number = Date.now()): Session => {
  if (session) return session;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(SAVE_KEY);
  } catch {
    raw = null;
  }
  const parsed = parseSaveDetailed(raw, defaultHeroX);
  if (parsed.status === 'corrupt') {
    try {
      if (raw) window.localStorage.setItem(SAVE_BACKUP_KEY, raw);
    } catch {
      raw = null;
    }
    const player = createPlayer(defaultHeroX);
    player.lastSeenAt = now;
    session = { player, pendingOffline: null, notice: 'corrupt', noticeShown: false };
    saveSession(now);
    return session;
  }
  const player = parsed.player ?? createPlayer(defaultHeroX);
  if (parsed.status === 'empty') {
    player.lastSeenAt = now;
    session = { player, pendingOffline: null, notice: null, noticeShown: false };
    return session;
  }
  const offline = computeOffline(player, player.lastSeenAt, now);
  if (offline.status === 'clock') {
    player.lastSeenAt = now;
    session = { player, pendingOffline: null, notice: 'clock', noticeShown: false };
    saveSession(now);
    return session;
  }
  session = {
    player,
    pendingOffline: offline.status === 'ready' ? offline : null,
    notice: null,
    noticeShown: false,
  };
  if (!session.pendingOffline) player.lastSeenAt = now;
  return session;
};

export const forgetSession = (): void => { session = null; };

export const currentSession = (): Session | null => session;

export const saveSession = (now: number = Date.now()): void => {
  if (!session) return;
  if (!session.pendingOffline) session.player.lastSeenAt = now;
  try {
    window.localStorage.setItem(SAVE_KEY, serializeSave(session.player, now));
  } catch {
    return;
  }
};

export const replacePlayer = (player: PlayerState, now: number = Date.now()): Session => {
  const offline = computeOffline(player, player.lastSeenAt, now);
  if (!offline || offline.status !== 'ready') player.lastSeenAt = now;
  if (session) {
    session.player = player;
    session.pendingOffline = offline.status === 'ready' ? offline : null;
    session.notice = null;
  } else {
    session = {
      player,
      pendingOffline: offline.status === 'ready' ? offline : null,
      notice: null,
      noticeShown: false,
    };
  }
  saveSession(now);
  return session;
};

export const collectOffline = (now: number = Date.now()): { readonly rewards: OfflineRewards; readonly levelsGained: number } | null => {
  if (!session?.pendingOffline) return null;
  const rewards = session.pendingOffline;
  session.pendingOffline = null;
  const levelsGained = applyOffline(session.player, rewards);
  session.player.lastSeenAt = now;
  saveSession(now);
  return { rewards, levelsGained };
};

export const exportSave = (now: number = Date.now()): string => {
  if (!session) return '';
  return serializeSave(session.player, now);
};
