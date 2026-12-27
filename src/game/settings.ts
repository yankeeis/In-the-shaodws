// Player-facing settings, stored separately from the game save so a save
// reset/import never wipes sound or accessibility choices.
export interface Settings {
  readonly musicVolume: number; // 0..1
  readonly sfxVolume: number; // 0..1
  readonly muted: boolean;
  readonly reducedMotion: boolean;
  readonly seenIntro: boolean;
}

export const SETTINGS_KEY = 'in-the-shadows-settings-v1';

export const clampVolume = (value: unknown, fallback: number): number => {
  const number = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(1, Math.max(0, number));
};

export const defaultSettings = (prefersReducedMotion = false): Settings => ({
  musicVolume: 0.55,
  sfxVolume: 0.8,
  muted: false,
  reducedMotion: prefersReducedMotion,
  seenIntro: false,
});

export const parseSettings = (raw: string | null, prefersReducedMotion = false): Settings => {
  const fallback = defaultSettings(prefersReducedMotion);
  if (!raw) return fallback;
  try {
    const data = JSON.parse(raw) as Partial<Record<keyof Settings, unknown>>;
    if (!data || typeof data !== 'object') return fallback;
    return {
      musicVolume: clampVolume(data.musicVolume, fallback.musicVolume),
      sfxVolume: clampVolume(data.sfxVolume, fallback.sfxVolume),
      muted: data.muted === true,
      reducedMotion: typeof data.reducedMotion === 'boolean' ? data.reducedMotion : fallback.reducedMotion,
      seenIntro: data.seenIntro === true,
    };
  } catch {
    return fallback;
  }
};

const systemReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let current: Settings | null = null;
const listeners = new Set<(settings: Settings) => void>();

export const loadSettings = (): Settings => {
  if (current) return current;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(SETTINGS_KEY);
  } catch {
    raw = null;
  }
  current = parseSettings(raw, systemReducedMotion());
  return current;
};

export const updateSettings = (patch: Partial<Settings>): Settings => {
  const next: Settings = { ...loadSettings(), ...patch };
  current = {
    ...next,
    musicVolume: clampVolume(next.musicVolume, 0.55),
    sfxVolume: clampVolume(next.sfxVolume, 0.8),
  };
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(current));
  } catch {
    // Private mode / storage full: settings still apply for this session.
  }
  for (const listener of listeners) listener(current);
  return current;
};

export const onSettingsChange = (listener: (settings: Settings) => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const reducedMotion = (): boolean => loadSettings().reducedMotion;
