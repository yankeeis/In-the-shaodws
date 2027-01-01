export const INTRO_TEXTS = [
  'Orutar naktimis niekas nebijojo tamsos. Miestą saugojo Lempa.',
  'Vieną naktį kažkas ją užpūtė.',
  'Žmonės neteko šešėlių. Paskui dingo ir patys.',
  'Praėjo metai. Tu atsibundi kelyje ir neprisimeni, kas esi.',
  'Prie vartų dega vienas fakelas. Sargas klausia, kas tu, o tu neturi ką atsakyti.',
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
