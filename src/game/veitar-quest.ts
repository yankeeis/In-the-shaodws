export const VEITAR_QUEST_TITLE = 'Kas stovi prie vartų';
export const VEITAR_STEPS = ['none', 'gate', 'tablet', 'follow', 'found', 'beaten', 'truth', 'silent'] as const;
export type VeitarStep = (typeof VEITAR_STEPS)[number];

export const ORUTAR_EDGE_X = 1100;
export const GATE_OUTSIDE_X = 1150;
export const GATE_INSIDE_X = 1000;
export const TRAIL_START_X = 330;
export const TRAIL_END_X = 1500;
export const TRAIL_LEAD = 130;
export const TRAIL_SPEED = 260;
export const TRAIL_LOCATIONS: readonly string[] = ['orutar', 'shoketh-1'];

export const VEITAR_HINTS: Readonly<Record<Exclude<VeitarStep, 'none'>, string>> = {
  gate: 'Grįžk į Orutar.',
  tablet: 'Pakalbėk su Orume.',
  follow: 'Sek šešėlį į Pelenų taką.',
  found: 'Veitar laukia už vartų Pelenų take.',
  beaten: 'Grįžk pas Taroth į Orutar.',
  truth: '',
  silent: '',
};

export const GATE_LINES: readonly string[] = [
  'Taroth|Stok. Kas nori įeiti į Orutar, pirmiausia pasako savo vardą.',
  'Taroth|Vardas? Ne? Tada eik.',
  'Ilme|Palauk, Taroth.',
  'Taroth|Jis neturi vardo, Ilme.',
  'Ilme|Žinau. Ir aš jo neprisimenu. Bet tai mano brolis.',
  'Ilme|Naktimis prie vartų girdžiu žingsnius. Ne vieno žmogaus. Dviejų.',
  'Ilme|Užeik. Ir paklausk Orume, kas jos lentelėje.',
];

export const TABLET_LINES: readonly string[] = [
  'Orume|Be vardo? Tada žiūrėk į lentelę.',
  'Orume|Šitie vardai išbraukti. Visi tą pačią naktį.',
  'Tu|Peiliu?',
  'Orume|Ne. Peilis taip nerėžia. Braukta ietimi.',
];

export const NIGHT_LINES: readonly string[] = [
  'Naktis|Taroth miega stovėdamas, atsirėmęs į ietį.',
  'Naktis|Kažkas be veido praeina pro vartus. Rankoje lygiai tokia pat ietis.',
  'Tu|Reikia sekti.',
];

export const FOUND_LINES: readonly string[] = [
  'Veitar|Atsekei.',
  'Tu|Tai Taroth ietis.',
  'Veitar|Jo. Jis dabar miega ir nieko nežino.',
  'Veitar|Nori atgal? Ateik.',
];

export const SIGHTING_AHEAD = 160;
export const SIGHTING_NEAR = 88;
export const SIGHTING_MS = 6500;
export const SIGHTING_CALM_MS = 3500;
export const SIGHTING_FROM_QUEST = 'kelias-per-pelke';
export const FIRST_TRADE_LINE = 'Vieną naktį mane matei. Tada dar neturėjai ko parduoti.';

export const sightingX = (heroX: number, facing: number, fromX: number, toX: number): number | null => {
  const fits = (x: number): boolean => x > fromX + 50 && x < toX - 50;
  return [heroX + facing * SIGHTING_AHEAD, heroX - facing * SIGHTING_AHEAD].find(fits) ?? null;
};

export const startVeitarQuest = (step: VeitarStep, nameless: boolean): VeitarStep =>
  step === 'none' && nameless ? 'gate' : step;

export const gateBlocks = (step: VeitarStep, heroX: number): boolean => step === 'gate' && heroX < ORUTAR_EDGE_X;

export const trailTarget = (current: number, heroX: number): number =>
  Math.min(TRAIL_END_X, Math.max(current, heroX + TRAIL_LEAD));

export const parseVeitarStep = (raw: string | null): VeitarStep =>
  VEITAR_STEPS.find((step) => step === raw) ?? 'none';
