import { CHAPTER_TWO_STAGE, VEIKAI_STAGE } from './quests';

export const DIALOGUES: Readonly<Record<string, readonly string[]>> = {
  Taroth: [
    'Sustok, keliaivi. Kas nori įeiti į Orutar, pirmiausia pasako savo vardą.',
    'Tyli... Vadinasi, vardo nebeturi. Kaip ir pusė mūsų miesto.',
    'Tavo veidas man kažkur matytas, bet dabar tai nesvarbu.',
    'Eik į miestą ir susirask senolę Orume. Ji geriausiai žino, kas nutiko mūsų vardams.',
  ],
  Orume: [
    'Vadinasi, Taroth tave praleido. Prieik arčiau, keliaivi, papasakosiu, kas čia dedasi.',
    'Prieš metus užgeso Lempa, kuri saugojo visų gyvųjų vardus. Kai žmogus netenka vardo, jis pamažu virsta šešėliu.',
    'Tau reikės ginklo, jei nori išgyventi už miesto sienų. Eik pas kalvį Dulkan — jo kalvė yra dešinėje, netoli vartų.',
    'Pasakyk jam, kad siunčia Orume. Jis supras.',
  ],
  Dulkan: [
    'Orume siuntė? Tada imk šį ginklą. Pinigų neprašysiu — mieste ir taip per daug šešėlių.',
    'Prie vartų, miško pusėje, ėmė slankioti Shoilk. Tai maži šešėliai, puolantys šuoliu.',
    'Nugalėk tris iš jų, kad žmonės vėl galėtų ramiai praeiti pro vartus. Kai jie šoka, pašok ir smok atgal.',
  ],
  Ziveth: [
    'Sveikas atvykęs į mano krautuvėlę. Gyvybės eliksyras — 30 aukso, penki — 135. Kelyje jie gydo pusę gyvybių.',
    'Auksą priimu iš visų, net ir iš tų, kurie nebeturi vardo. Tik į skolą neduodu: šešėliai skolų negrąžina.',
  ],
  Ilme: [
    'Palauk... Tavo balsas man pažįstamas. Ar mes anksčiau nebuvome susitikę?',
    'Aš Ilme, prižiūriu Lempą. Nuo tos nakties, kai ji užgeso, ji vis dar šalta kaip akmuo.',
    'Jei rasi būdą ją vėl uždegti, visas miestas tau bus dėkingas.',
  ],
  Bendravardis: ['Čia aš gyvenu. Gyvenau. Neira žino tiksliau.', 'Jūra už vartų. Tarkai tave išleis, jei patikės.'],
  Veitar: ['Tu dar neturi ko parduoti.'],
  Tarkai: ['Stovėk ten. Leisk į tave pasižiūrėti.', 'Čia Veikai. Pas mus visi turi vardus. Kol kas.'],
  Neira: ['Tu turi jo vardą. Akis turi kitas. Sėsk, valgyk.', 'Klausimą užduosiu vėliau.'],
  Duloru: ['Neskubėk. Pagal žingsnius sveri daugiau, negu atrodai.', 'Kalvė čia, kaltas ten, akių man nereikia. Rodyk ginklą.'],
  Umilka: ['Tu iš ten, kur yra Lempa? Ar ji tikrai kalba?', 'Turiu eliksyrų. Radau juos laive. Nieko nevogiau!'],
};
export interface NpcDef {
  readonly name: string; readonly role: string; readonly x: number; readonly sheet: string;
  readonly fromStage?: number; readonly untilStage?: number; readonly scale?: number;
}
export const npcPresent = (npc: { readonly fromStage?: number | undefined; readonly untilStage?: number | undefined }, stage: number): boolean =>
  stage >= (npc.fromStage ?? 0) && stage < (npc.untilStage ?? Infinity);
export const NPCS: readonly NpcDef[] = [
  { name: 'Taroth', role: 'vartų sargas', x: 300, sheet: 'taroth' },
  { name: 'Orume', role: 'senolė', x: 520, sheet: 'orume' },
  { name: 'Dulkan', role: 'kalvis', x: 740, sheet: 'town-bearded-idle' },
  { name: 'Ziveth', role: 'prekeivė', x: 900, sheet: 'town-woman-idle', untilStage: VEIKAI_STAGE },
  { name: 'Ilme', role: 'Lempos prižiūrėtoja', x: 1060, sheet: 'ilme' },
  { name: 'Bendravardis', role: 'žmogus su tavo vardu', x: 100, sheet: 'town-hat-man-idle', fromStage: CHAPTER_TWO_STAGE, untilStage: VEIKAI_STAGE },
  { name: 'Veitar', role: 'vardų pirkėjas', x: 16730, sheet: 'taroth' },
  { name: 'Tarkai', role: 'vartų sargas', x: 15620, sheet: 'tarkai' },
  { name: 'Neira', role: 'užeigos šeimininkė', x: 15800, sheet: 'neira' },
  { name: 'Bendravardis', role: 'žmogus su tavo vardu', x: 15950, sheet: 'town-hat-man-idle' },
  { name: 'Duloru', role: 'akla kalvė', x: 16270, sheet: 'duloru' },
  { name: 'Umilka', role: 'jūros radinių pardavėja', x: 16430, sheet: 'umilka', scale: 0.8 },
  { name: 'Ziveth', role: 'prekeivė', x: 16560, sheet: 'town-woman-idle', fromStage: VEIKAI_STAGE },
];
export const QUEST_DIALOGUES: Readonly<Record<string, readonly string[]>> = {
  '0:Taroth': [
    'Sustok, keliaivi. Kas nori įeiti į Orutar, pirmiausia pasako savo vardą.',
    'Tyli... Vadinasi, vardo nebeturi. Kaip ir pusė mūsų miesto.',
    'Vardas? Ne? Tada eik pas Orume, kol tamsa nepaklausė.',
  ],
  '1:Taroth': ['Orume gyvena mieste, netoli vartų. Eik pas ją.'],
  '1:Orume': [
    'Vadinasi, Taroth tave praleido. Prieik arčiau, keliaivi.',
    'Prieš metus užgeso Lempa, kuri saugojo visų gyvųjų vardus. Netekęs vardo žmogus virsta šešėliu.',
    'Tau reikės ginklo. Eik pas kalvį Dulkan ir pasakyk, kad siunčia Orume.',
  ],
  '2:Dulkan': [
    'Orume siuntė? Tada imk šį ginklą. Pinigų neprašysiu.',
    'Prie vartų slankioja Shoilk — maži šešėliai, puolantys šuoliu. Čia buvo kaimynai. Nežiūrėk jiems į akis.',
    'Nugalėk tris, kad žmonės vėl galėtų praeiti pro vartus.',
  ],
  '3:Dulkan': ['Shoilk prie vartų, miško pusėje. Nugalėk tris — juosta viršuje rodo pažangą.'],
  '4:Orume': ['Lovos dar šiltos, o žmonių nebėra metus. Apžiūrėk tris tuščius namus mieste.'],
  '5:Orume': ['Medkirčiai išėjo į Shoketh su žibintais ir negrįžo. Jie išėjo su žibintais. Grįžo tik žibintai. Rask tris.'],
  '6:Taroth': ['Kethzi naktį stovi prie vartų ir klausosi. Nugalėk šešis vilkus miške.'],
  '7:Ilme': ['Lempai reikia kuro, kuris dar prisimena saulę. Atnešk penkis sakus iš Kethum gleivių.'],
  '8:Orume': ['Kethtar saugojo mišką nuo mūsų. Teisingai darė. Bet dabar jis stovi tavo kelyje į laukymę.'],
  '9:Ilme': ['Orunash raguose kabo užgesę žibintai. Nugalėk jį ir parnešk kibirkštį Lempai.'],
  '10:Ilme': ['Lempa kvėpuoja. Tavo balsas man pažįstamas. Miestas po truputį atgyja.'],
  // Stage 16 = quest 15 'Taroth tiesa' (talk). Without this entry the scene
  // fell back to Taroth's first-meeting intro dialogue.
  '16:Taroth': [
    'Grįžai. Gradul nutilo, o Lempa vėl rusena — miestas tai jaučia.',
    'Aš tave pažinojau. Vardo neprisimena niekas, bet tavo žingsnius prie vartų prisimenu.',
    'Dabar kelias į Nashum. Tiltus per pelkę nugriovėm patys, nes iš ten kažkas ėjo. Pataisyk tris — ir eik atsargiai.',
  ],
  '32:Taroth': [
    'Grįžai. Ir šešėlis tau iš paskos nebeseka.',
    'Kai pirmą kartą stovėjai prie šitų vartų, paklausiau tavo vardo. Tylėjai.',
    'Umbrakh jo nebeturi. Vadinasi, jis vėl tavo. Klausiu dar kartą.',
  ],
  '33:Taroth': ['Prie vartų stovi žmogus. Paklausiau vardo.', 'Eik pats. Aš nežinau, kaip tau tai pasakyti.'],
  '33:Bendravardis': [
    'Taroth|Stok. Kas nori įeiti, pasako savo vardą.',
    'Nepažįstamasis|{VARDAS}.',
    'Taroth|...Pakartok.',
    'Nepažįstamasis|{VARDAS}. Kodėl taip žiūrit?',
    'Taroth|Nes {VARDAS} stovi tau už nugaros.',
    'Bendravardis|Tada jis ir yra tas, kuris mane žudo.',
    'Bendravardis|Aš tavęs nekaltinu. Vakar pabudau, žmona pavadino mane {VARDAS}, ir pirmą kartą neatsisukau.',
    'Bendravardis|Už išdžiūvusios jūros yra mano miestas. Ten gęsta langai. Padėk, kol dar žinau, ko prašau.',
  ],
  '34:Tarkai': [
    'Kuo tu vardu?',
    'Tu|{VARDAS}.',
    'Tarkai|{VARDAS} prieš tris dienas išėjo pro šituos vartus. Su kitu veidu.',
    'Tarkai|Vadinasi, tu tas, dėl kurio pas mus temsta. Sakyčiau, eik lauk. Bet man trūksta rankų.',
    'Tarkai|Iš sausos jūros lenda Umrenzi. Plaukia smėliu, lyg vanduo dar būtų. Nugalėk dešimt, tada pakalbėsim.',
  ],
  '34:Bendravardis': ['Pirma Tarkai. Jis senas ir piktas, bet vartus atidaro tik jis.'],
  '35:Tarkai': ['Umrenzi – už vartų, dešinėje. Kai smėlis ima kunkuliuoti, šok į šalį.'],
  '36:Neira': ['Druskos krante guli kriauklės. Jos kartoja, ką išgirdo paskutinį kartą.', 'Paklausyk keturių. Noriu žinoti, ar ten yra jo balsas.'],
  '37:Bendravardis': ['Už kranto guli laivai. Jūreiviai liko prie inkarų, niekas jiems nepasakė, kad plaukti nebėra kur.', 'Saltar meta inkarą ir traukia. Pašok, kai grandinė įsitempia.'],
  '38:Bendravardis': ['Girdi? Tarren vėl pučia trimitą. Jis pūsdavo, kai grįždavo laivai.', 'Jis atkartoja viską, ką išgirsta. Ir tavo smūgius. Po aido jam pritrūksta oro.'],
  '39:Bendravardis': ['Trimitas nutilo. Bet pažiūrėk į horizontą.', 'Švyturys... jis stovėjo kairiau.'],
  '0:Dulkan': ['Pirma pasikalbėk su Taroth prie vartų.'],
  '1:Dulkan': ['Pirma eik pas senolę Orume.'],
};

/** Quest-specific lines for the current stage, else the NPC's generic lines. */
export const dialogueLinesFor = (stage: number, name: string): readonly string[] =>
  QUEST_DIALOGUES[`${stage}:${name}`] ?? DIALOGUES[name] ?? [];

export interface DialogueLine { readonly speaker: string; readonly text: string }
export const dialogueLine = (raw: string, speaker: string, heroName: string): DialogueLine => {
  const split = raw.indexOf('|');
  const name = heroName || 'Bevardis';
  return {
    speaker: split > 0 ? raw.slice(0, split) : speaker,
    text: raw.slice(split + 1).replaceAll('{VARDAS}', name),
  };
};

export const OWN_SHADOW = 'Tavo šešėlis';
export const OWN_SHADOW_FAREWELL = '„Dar susitiksim. Tu juk visada grįžti.“';

export const ownShadowLines = (named: boolean, gold: number): readonly string[] => [
  ...(named
    ? [
      '{VARDAS}. Vardą atsiėmei. O mane palikai čia.',
      'Tu|Kas tu?',
      'Tas, kuris lieka gulėti, kai tu keliesi.',
      'Ar bent kartą paklausei, kas tavo vardą nešiojo iki tavęs?',
    ]
    : [
      'Greitai grįžai. Aš dar nespėjau atvėsti.',
      'Tu|Kas tu?',
      'Tas, kuris lieka gulėti, kai tu keliesi.',
      'Tu|Ar žinai mano vardą?',
      'Girdžiu jį kas vakarą. Kažkur toli moteris juo kviečia vakarienės. Ir kažkas ateina.',
      'Tik ne tu.',
    ]),
  gold > 0 ? 'Tavo auksas pas mane. Nori jo – pasiimk.' : 'Nori žinoti daugiau? Pirma praeik pro mane.',
];
