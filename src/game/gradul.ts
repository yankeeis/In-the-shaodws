export type GradulMove = 'slam' | 'spikes' | 'roll';

const PATTERN: readonly GradulMove[] = ['slam', 'spikes', 'slam', 'roll'];

export const GRADUL_SLAM_TELEGRAPH_MS = 820;
export const GRADUL_SPIKES_TELEGRAPH_MS = 900;
export const GRADUL_ROLL_TELEGRAPH_MS = 850;
export const GRADUL_ROLL_MS = 1100;
export const GRADUL_ROLL_SPEED = 320;
export const GRADUL_RECOVER_MS = 900;

export const GRADUL_HINTS: Readonly<Record<GradulMove, string>> = { slam: 'Atmušk!', spikes: 'Pašok!', roll: 'Peršok!' };

export const gradulMove = (step: number): GradulMove => PATTERN[step % PATTERN.length] ?? 'slam';
export const gradulPace = (phase2: boolean): number => (phase2 ? 0.8 : 1);
