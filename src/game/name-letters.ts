export const POWER_IDS = ['blade', 'blood', 'step', 'silence'] as const;
export type PowerId = (typeof POWER_IDS)[number];

export interface PowerDef { readonly id: PowerId; readonly name: string; readonly effect: string; readonly half: string }
export const POWERS: readonly PowerDef[] = [
  { id: 'blade', name: 'Ašmenys', effect: '+15 % žalos', half: '+7,5 % žalos' },
  { id: 'blood', name: 'Kraujas', effect: '+20 % gyvybių', half: '+10 % gyvybių' },
  { id: 'step', name: 'Žingsnis', effect: '+10 % judėjimo greičio', half: '+5 % judėjimo greičio' },
  { id: 'silence', name: 'Tyla', effect: '−15 % gebėjimų laukimo', half: '−7,5 % gebėjimų laukimo' },
];

export interface LetterState {
  readonly sold: readonly PowerId[];
  readonly restored: readonly number[];
  readonly spoken: readonly string[];
  readonly kept: PowerId | null;
}

export interface PowerEffects {
  readonly damagePct: number;
  readonly maxHpPct: number;
  readonly moveSpeedPct: number;
  readonly skillCooldownPct: number;
}

export interface LetterCost {
  readonly priceMultiplier: number;
  readonly halfCampfire: boolean;
  readonly nameless: boolean;
}

const LETTER = /\p{L}\p{M}*/gu;
const PRICE_MARKUP = 1.1;
export const REST_OF_NAME_GOLD = 1500;

export const emptyLetters = (): LetterState => ({ sold: [], restored: [], spoken: [], kept: null });

const letterCount = (name: string): number => name.match(LETTER)?.length ?? 0;

export const offerCount = (name: string): number => Math.min(POWER_IDS.length, letterCount(name));

const missingParts = (name: string, state: LetterState): readonly number[] => {
  const sold = Math.min(state.sold.length, offerCount(name));
  return Array.from({ length: sold }, (_, part) => part).filter((part) => !state.restored.includes(part));
};

const missingLetters = (name: string, state: LetterState): ReadonlySet<number> => {
  const total = letterCount(name);
  const parts = offerCount(name);
  const missing = new Set<number>();
  for (const part of missingParts(name, state)) {
    const from = Math.floor(((parts - part - 1) * total) / parts);
    const to = Math.floor(((parts - part) * total) / parts);
    for (let index = from; index < to; index += 1) missing.add(index);
  }
  return missing;
};

export const maskName = (name: string, state: LetterState): string => {
  const missing = missingLetters(name, state);
  let index = -1;
  return name.replace(LETTER, (letter) => {
    index += 1;
    return missing.has(index) ? '_' : letter;
  });
};

export const letterCost = (name: string, state: LetterState): LetterCost => {
  const total = letterCount(name);
  const share = total === 0 ? 0 : missingLetters(name, state).size / total;
  return { priceMultiplier: share > 0 ? PRICE_MARKUP : 1, halfCampfire: share >= 0.5, nameless: share === 1 };
};

export const markedPrice = (price: number, name: string, state: LetterState): number =>
  Math.round(price * letterCost(name, state).priceMultiplier);

export const canSell = (name: string, state: LetterState, power: PowerId): boolean =>
  !state.sold.includes(power) && state.sold.length < offerCount(name);

export const sellPower = (name: string, state: LetterState, power: PowerId): LetterState | null =>
  canSell(name, state, power) ? { ...state, sold: [...state.sold, power] } : null;

export const canGiveRest = (name: string, state: LetterState): boolean =>
  offerCount(name) > 0 && state.sold.length >= offerCount(name) && !letterCost(name, state).nameless;

export const giveRest = (name: string, state: LetterState): LetterState | null =>
  canGiveRest(name, state) ? { ...state, restored: [] } : null;

export const keepPower = (state: LetterState, power: PowerId): LetterState => ({ ...state, kept: power });

export const restoreLetters = (name: string, state: LetterState, speaker: string): LetterState | null => {
  if (state.spoken.includes(speaker)) return null;
  const part = missingParts(name, state).at(-1);
  if (part === undefined) return null;
  return { ...state, restored: [...state.restored, part], spoken: [...state.spoken, speaker] };
};

const powerShare = (state: LetterState, power: PowerId): number =>
  state.sold.includes(power) ? 1 : state.kept === power ? 0.5 : 0;

export const powerEffects = (state: LetterState): PowerEffects => ({
  damagePct: 0.15 * powerShare(state, 'blade'),
  maxHpPct: 0.2 * powerShare(state, 'blood'),
  moveSpeedPct: 0.1 * powerShare(state, 'step'),
  skillCooldownPct: 0.15 * powerShare(state, 'silence'),
});

const isPowerId = (value: unknown): value is PowerId => (POWER_IDS as readonly unknown[]).includes(value);

const uniqueList = <T>(value: unknown, guard: (entry: unknown) => entry is T): readonly T[] =>
  Array.isArray(value) ? [...new Set(value.filter(guard))] : [];

export const parseLetters = (raw: string | null): LetterState => {
  try {
    const parsed: unknown = JSON.parse(raw ?? 'null');
    if (typeof parsed !== 'object' || parsed === null) return emptyLetters();
    const record = parsed as Readonly<Record<string, unknown>>;
    return {
      sold: uniqueList(record['sold'], isPowerId),
      restored: uniqueList(record['restored'], (entry): entry is number => Number.isInteger(entry) && Number(entry) >= 0 && Number(entry) < POWER_IDS.length),
      spoken: uniqueList(record['spoken'], (entry): entry is string => typeof entry === 'string'),
      kept: isPowerId(record['kept']) ? record['kept'] : null,
    };
  } catch {
    return emptyLetters();
  }
};
