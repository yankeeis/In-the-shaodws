export const MEMORY_SCENES: readonly (readonly string[])[] = [
  [
    'Prisiminimas|Naktis. Ilme guli prie židinio ir kosti. Žolės nebepadeda, žynės tyli.',
    'Ilme|Broli... tu dar nemiegi?',
    'Tu|Kol tu kvėpuoji, nemiegosiu.',
  ],
  [
    'Prisiminimas|Už uždarytų vartų stovi karvedys. Į miestą jis įeiti negali, kol dega Lempa.',
    'Umbrakh|Žinau, kaip ji kosti. Užpūsk Lempą, atidaryk vartus, ir ji nebesirgs.',
    'Tu|Prisiek.',
    'Umbrakh|Ji nebekosės. Prisiekiu.',
  ],
  [
    'Prisiminimas|Tavo ranka ant Lempos. Taroth mato iš sargybos ir nusisuka.',
    'Tu|Tik šiąnakt. Tik vieną kartą.',
    'Prisiminimas|Liepsna užgęsta. Vartai girgžda iš vidaus.',
  ],
  [
    'Prisiminimas|Šešėliai plyšta nuo žmonių vienas po kito. Ilme nebekosti, nes jos nebėra.',
    'Tu|Tu melavai!',
    'Umbrakh|Aš nemelavau. Ji nebeserga.',
    'Prisiminimas|Puoli jį su katana ir krenti. Paskutinis dalykas, kurį jis iš tavęs paima, yra atmintis.',
  ],
];

const memoryNumber = (found: number): number => Math.min(Math.max(found, 1), MEMORY_SCENES.length);

export const memoryScene = (found: number): readonly string[] => MEMORY_SCENES[memoryNumber(found) - 1] ?? [];

export const memoryArtPath = (found: number): string => `assets/story/memory-${memoryNumber(found)}.webp`;
