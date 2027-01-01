export type HeroPath = 'samurai';

export interface PathOption { readonly id: HeroPath | 'bow' | 'magic'; readonly name: string; readonly note: string; readonly open: boolean }

export const PATH_OPTIONS: readonly PathOption[] = [
  { id: 'samurai', name: 'Samurajus', note: 'Katana ir greiti kirčiai', open: true },
  { id: 'bow', name: 'Lankas', note: 'Netrukus', open: false },
  { id: 'magic', name: 'Magija', note: 'Netrukus', open: false },
];

export const PATH_BOSS = 'kethtar';

export const loadPath = (raw: string | null, defeatedBosses: readonly string[]): HeroPath | null =>
  raw === 'samurai' || defeatedBosses.includes(PATH_BOSS) ? 'samurai' : null;
