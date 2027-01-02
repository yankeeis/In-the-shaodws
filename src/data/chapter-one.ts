export const CHAPTER_ONE_TITLE = 'Tavo vardas';

export const NAME_QUESTION = 'Tai kuo tu vardu?';

export const CHAPTER_ONE_RELIT_LINE = 0;

export const chapterOneEnding = (name: string, umbrakhStayed = false): readonly string[] => [
  'Lempa suliepsnojo. Vienas po kito užsidegė langai.',
  'Žmonės grįžo, ir po kiekvienu vėl gulėjo šešėlis.',
  `„${name}“, — tyliai tarė Taroth. — Aš tau atleidžiu.`,
  '— O aš dar ne, — pasakė Orume. — Per ilgai sėdėjau tamsoje.',
  'Ilme apkabino brolį. — Tu mane parsivedei.',
  'Ir sukosėjo.',
  ...(umbrakhStayed ? ['Aikštės pakraštyje Umbrakh tyliai drožė pirmą amuletą.'] : []),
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
