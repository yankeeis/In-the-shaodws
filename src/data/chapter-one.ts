export const CHAPTER_ONE_TITLE = 'Tavo vardas';

export const NAME_QUESTION = 'Tai kuo tu vardu?';

export const chapterOneEnding = (name: string): readonly string[] => [
  `„${name}“, — pakartojo Taroth. — Taip. Dabar prisimenu.`,
  'Lempa suliepsnojo, ir Orutar žmonės vienas po kito ėmė tarti savo vardus.',
  'Tą naktį niekas nebijojo tamsos.',
  `Tik toli už vartų kažkas tyliai ištarė: „${name}“.`,
];

export const namedGreeting = (npc: string, name: string): string | null => {
  const lines: Readonly<Record<string, string>> = {
    Taroth: `Vartai tau atviri, ${name}. Dabar žinau, ką praleidžiu.`,
    Orume: `${name}... Įrašiau tavo vardą į lentelę. Antrą kartą jo nepamesk.`,
    Dulkan: `Sveikas, ${name}. Ant ginklo iškalsiu ir tavo vardą.`,
    Ziveth: `${name}, tau nuolaidos vis tiek nebus. Bet vardas gražus.`,
    Ilme: `${name}. Kai Lempa plazda, girdžiu ją kartojant tavo vardą.`,
    Tarkai: `${name}. Du tokie viename mieste. Vartai to nepamena.`,
    Neira: `Jo irgi klausiau, ar alkanas. Sėsk, ${name}.`,
    Umilka: `Tu irgi ${name}? Tada tau tiks tie patys batai!`,
  };
  return lines[npc] ?? null;
};
