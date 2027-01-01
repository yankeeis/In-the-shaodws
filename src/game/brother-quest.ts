export const BROTHER_STEPS = ['none', 'search', 'cure', 'left', 'saved', 'shade', 'shade-told'] as const;
export type BrotherStep = (typeof BROTHER_STEPS)[number];

export interface BrotherState {
  readonly step: BrotherStep;
  readonly notes: number;
  readonly cures: readonly number[];
  readonly oreDay: string;
  readonly oreBought: number;
  readonly flasks: number;
}

export const BROTHER_NAME = 'Borkan';
export const BROTHER_NOTE_X: readonly number[] = [4950, 6350, 7120];
export const BROTHER_CURE_X: readonly number[] = [2500, 5250, 6500];
export const BROTHER_FOUND_X = 7240;
export const BROTHER_HOUSE_X = 815;

export const ORE_PRICE = 45;
export const ORE_DAILY_LIMIT = 10;
export const ORE_BUNDLE = 5;
export const FLASK_PRICE = 160;
export const FLASK_MAX = 3;
export const FLASK_DAMAGE_MULTIPLIER = 0.7;
export const SMITH_DISCOUNT = 0.15;

export const emptyBrother = (): BrotherState => ({ step: 'none', notes: 0, cures: [], oreDay: '', oreBought: 0, flasks: 0 });

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const count = (value: unknown, max: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(0, Math.floor(value))) : 0;

export const parseBrother = (raw: string | null): BrotherState => {
  if (!raw) return emptyBrother();
  try {
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value)) return emptyBrother();
    const cures = value['cures'];
    return {
      step: BROTHER_STEPS.find((step) => step === value['step']) ?? 'none',
      notes: count(value['notes'], BROTHER_NOTE_X.length),
      cures: Array.isArray(cures) ? BROTHER_CURE_X.filter((x) => cures.includes(x)) : [],
      oreDay: typeof value['oreDay'] === 'string' ? value['oreDay'] : '',
      oreBought: count(value['oreBought'], ORE_DAILY_LIMIT),
      flasks: count(value['flasks'], FLASK_MAX),
    };
  } catch {
    return emptyBrother();
  }
};

export type BrotherPointKind = 'note' | 'brother' | 'cure' | 'house';
export interface BrotherPoint {
  readonly kind: BrotherPointKind;
  readonly x: number;
}

export const brotherPoints = (state: BrotherState): readonly BrotherPoint[] => {
  if (state.step === 'search') {
    const x = BROTHER_NOTE_X[state.notes];
    return x === undefined ? [{ kind: 'brother', x: BROTHER_FOUND_X }] : [{ kind: 'note', x }];
  }
  if (state.step === 'cure') {
    return BROTHER_CURE_X.filter((x) => !state.cures.includes(x)).map((x): BrotherPoint => ({ kind: 'cure', x }));
  }
  if (state.step === 'left' || state.step === 'saved' || state.step === 'shade' || state.step === 'shade-told') {
    return [{ kind: 'house', x: BROTHER_HOUSE_X }];
  }
  return [];
};

export const brotherTrades = (step: BrotherStep): boolean => step === 'saved' || step === 'shade' || step === 'shade-told';

export const curesReady = (state: BrotherState): boolean => state.step === 'cure' && state.cures.length === BROTHER_CURE_X.length;

export const smithDiscounted = (step: BrotherStep, gold: number): number =>
  step === 'saved' ? Math.round(gold * (1 - SMITH_DISCOUNT)) : gold;

export const oreLeft = (state: BrotherState, today: string): number =>
  ORE_DAILY_LIMIT - (state.oreDay === today ? state.oreBought : 0);

export const NOTE_LINES: readonly (readonly string[])[] = [
  ['Raštelis|„Gysla eina gilyn. Dulkanai, negamink vakarienės, vėluosiu.“', 'Tu|Borkano ranka. Einu toliau.'],
  ['Raštelis|„Pirštai sunkūs. Kirtiklio nebejaučiu, bet rūda pati kalba.“', 'Tu|Akmuo prie kirtiklio koto. Šiltas.'],
  ['Raštelis|„Šiandien pamiršau brolio vardą. Užsirašiau ant delno.“', 'Tu|Jis kažkur visai netoli.'],
];

export const OFFER_LINES: readonly string[] = [
  'Dulkan|Tu kertiesi su tuo, ko kiti bijo. Turiu prašymą.',
  'Dulkan|Mano brolis Borkan nusileido į Umdul šachtas ir negrįžo.',
  'Dulkan|Surask jį. Arba bent tai, kas liko.',
];

export const FOUND_BROTHER_LINES: readonly string[] = [
  `${BROTHER_NAME}|Kas čia? Dulkanai?`,
  `${BROTHER_NAME}|Ne... Tu ne jis. Pusė manęs jau akmuo.`,
  `${BROTHER_NAME}|Galima mane ištraukti. Arba leisti užmigti. Čia taip tylu.`,
];

export const SAVED_LINES: readonly string[] = [
  'Dulkan|Surinkai viską? Duok. Greitai.',
  'Dulkan|Kvėpuoja... Eis su ramentu, bet eis. Gyvens kaimynystėje.',
  'Dulkan|Tau nuo šiol tobulinu pigiau.',
];

export const ANGRY_LINES: readonly string[] = ['Dulkan|Tu jį ten palikai. Kalsiu, nes man mokama. Daugiau nieko.'];

export const SHADE_LINES: readonly string[] = [
  `${BROTHER_NAME}|Neišsigąsk. Akmuo liko ten, aš parėjau.`,
  `${BROTHER_NAME}|Rūdą vis dar jaučiu. Pasakyk broliui, kad grįžau.`,
];

export const FORGIVE_LINES: readonly string[] = [
  'Dulkan|Šviesa jo name... Sakai, tai jis?',
  'Dulkan|Gerai. Nepyksiu. Bent jau jis namie.',
];
