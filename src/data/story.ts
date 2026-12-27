export const INTRO_TEXTS = [
  'Orutar mieste niekas nebijojo tamsos. Lempa žinojo visų vardus.',
  'Vieną naktį ji užgeso.',
  'Pirmiausia dingo vardai. Paskui žmonės.',
  'Praėjo metai. Keliu ateina kažkas su gobtuvu.',
  'Vartų sargas paklausė jo vardo. Jis neturėjo ką atsakyti.',
] as const;

export type IntroMood = 'lamp-lit' | 'lamp-dies' | 'names-fade' | 'hero-walks' | 'gate';
export const INTRO_SCENES: readonly { readonly text: string; readonly mood: IntroMood }[] =
  INTRO_TEXTS.map((text, i) => ({
    text,
    mood: (['lamp-lit', 'lamp-dies', 'names-fade', 'hero-walks', 'gate'] as const)[i] ?? 'gate',
  }));

export const LANGUAGE: Readonly<Record<string, string>> = {
  oru: 'šviesa', sho: 'šešėlis', keth: 'miškas', dul: 'akmuo', um: 'vanduo', nash: 'miręs',
  vei: 'vardas', tar: 'sargas', ilk: 'vaikas', gra: 'didelis', zi: 'dantis',
};
