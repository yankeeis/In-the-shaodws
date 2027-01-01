export type NashveiMove = 'ring' | 'wail' | 'dive';

const PATTERN: readonly NashveiMove[] = ['ring', 'wail', 'ring', 'dive'];

export const NASHVEI_RING_TELEGRAPH_MS = 850;
export const NASHVEI_WAIL_TELEGRAPH_MS = 900;
export const NASHVEI_DIVE_TELEGRAPH_MS = 800;
export const NASHVEI_DIVE_MS = 800;
export const NASHVEI_DIVE_SPEED = 380;
export const NASHVEI_RING_SPEED = 260;
export const NASHVEI_WISP_SPEED = 320;
export const NASHVEI_WISP_COUNT = 3;
export const NASHVEI_WISP_GAP_MS = 380;
export const NASHVEI_RECOVER_MS = 900;

export const NASHVEI_HINTS: Readonly<Record<NashveiMove, string>> = { ring: 'Pašok!', wail: 'Atmušk!', dive: 'Atmušk!' };

export const nashveiMove = (step: number): NashveiMove => PATTERN[step % PATTERN.length] ?? 'ring';
export const nashveiPace = (phase2: boolean): number => (phase2 ? 0.8 : 1);
