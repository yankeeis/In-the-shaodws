import { restoreLetters } from './name-letters';
import type { LetterState } from './name-letters';
import type { GearPiece } from './gear';
import type { SkillClass } from './skills';

export const VEITAR_LEVEL = 24;
export const VEITAR_THRUST_TELEGRAPH_MS = 850;
export const VEITAR_THRUST_MS = 220;
export const VEITAR_THRUST_LENGTH = 240;
export const VEITAR_APPROACH_MS = 1600;
export const VEITAR_NAME_WINDUP_MS = 550;
export const VEITAR_NAME_HOLD_MS = 1000;
export const VEITAR_WAVE_TELEGRAPH_MS = 800;
export const VEITAR_WAVE_SPEED = 270;
export const VEITAR_TIRED_MS = 2600;
export const VEITAR_REST_MS = 750;
export const VEITAR_TIRED_DAMAGE_MULT = 1.8;
export const VEITAR_GUARD_DAMAGE_MULT = 0.6;
export const VEITAR_BLOOD_HEAL = 0.1;

export type VeitarMove = 'thrust' | 'name' | 'wave' | 'tired';
const PATTERN: Readonly<Record<1 | 2, readonly VeitarMove[]>> = {
  1: ['thrust', 'name', 'wave', 'tired'],
  2: ['thrust', 'thrust', 'name', 'wave', 'wave', 'tired'],
};
export const veitarMove = (phase: 1 | 2, step: number): VeitarMove => PATTERN[phase][step % PATTERN[phase].length] ?? 'thrust';

export interface VeitarPowers {
  readonly damageMult: number;
  readonly tempo: number;
  readonly tiredMs: number;
  readonly heal: number;
}
export const VEITAR_NO_POWERS: VeitarPowers = { damageMult: 1, tempo: 1, tiredMs: VEITAR_TIRED_MS, heal: 0 };
export const veitarPowers = ({ sold }: LetterState): VeitarPowers => ({
  damageMult: sold.includes('blade') ? 1.15 : 1,
  tempo: sold.includes('step') ? 0.82 : 1,
  tiredMs: sold.includes('silence') ? VEITAR_TIRED_MS * 0.8 : VEITAR_TIRED_MS,
  heal: sold.includes('blood') ? VEITAR_BLOOD_HEAL : 0,
});

export const thrustHits = (bossX: number, dir: number, heroX: number): boolean => {
  const ahead = (heroX - bossX) * dir;
  return ahead >= -24 && ahead <= VEITAR_THRUST_LENGTH;
};

export const fightLetters = (name: string, state: LetterState, returned: number): LetterState => {
  let current = state;
  for (let index = 0; index < returned; index += 1) current = restoreLetters(name, current, `fight-${index}`) ?? current;
  return current;
};

export const VEITAR_LINES = {
  start: '„Atėjai atsiimti to, ką pats pardavei?“',
  name: '„Vardas?“',
  why: '„Tą naktį jis nepaklausė vardo. Dabar klausiu aš.“',
  low: '„Tavo galios dabar mano.“',
  end: '„Aš tik rinkau. Pirko kita.“',
} as const;

export const CHOICE_LINES: readonly string[] = [
  'Grįžai. Ir su vardu, {VARDAS}.',
  'Visą naktį stovėjau prie vartų, o ryte man skaudėjo šoną. Ką ten matei?',
];
export const TRUTH_LINES: readonly string[] = [
  'Mano šešėlis... Vadinasi, tą naktį įleidau aš.',
  'Nebegaliu stovėti prie vartų, kurių neišsaugojau.',
  'Imk ietį. Tegul bent ji stovi ten, kur reikia.',
];
export const SILENCE_LINES: readonly string[] = [
  'Nieko? Gerai. Tada stovėsiu toliau.',
  'Keista. Pirmą kartą per tiek metų man ramu.',
  'O tavyje kažkas jo liko. Matau iš akių.',
];
export const AFTER_LINES: Readonly<Record<'truth' | 'silent', readonly string[]>> = {
  truth: ['Vartų nebesaugau. Bet vardų dabar klausausi atidžiau.', '{VARDAS}. Matai, dar prisimenu.'],
  silent: ['{VARDAS}. Eik. Vardo daugiau neklausiu.', 'Šiąnakt miegojau atsigulęs. Pirmą kartą.'],
};

export const VEITAR_SPEAR_ID = 'veitar-spear';
const SPEAR_NAMES: Readonly<Record<SkillClass, string>> = {
  assassin: 'Taroto ieties durklai',
  archer: 'Taroto ieties lankas',
  mage: 'Taroto ietis',
};
export const veitarSpear = (heroClass: SkillClass): GearPiece => ({
  id: VEITAR_SPEAR_ID, slot: 'weapon', tier: 7, upgrade: 3, name: SPEAR_NAMES[heroClass],
});
