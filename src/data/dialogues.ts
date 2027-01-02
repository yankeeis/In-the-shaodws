import { CHAPTER_TWO_STAGE, VEIKAI_STAGE, questStageOf } from './quests';

export const DIALOGUES: Readonly<Record<string, readonly string[]>> = {
  Taroth: [
    'Stok. Žmonės meta šešėlį. O kas meta tave?',
    'Tyli. Pikti šešėliai leidimo neklausia, o tu sustojai. Eik pas kalvį Dulkan.',
  ],
  Umbrakh: [
    'Anksčiau ėmiau šešėlius. Dabar drožiu amuletus, kad niekas jų nebeatimtų.',
    'Dar ne visi man atleido. Turiu laiko.',
  ],
  Orume: [
    'Tą naktį girdėjau vartus. Juos kažkas atidarė iš vidaus.',
  ],
  Dulkan: [
    'Šešėlis be šeimininko... Metus kalu tuščiam miestui, tad manęs tuo nenustebinsi.',
  ],
  Ziveth: [
    'Sveikas atvykęs į mano krautuvėlę. Gyvybės eliksyras — 30 aukso, penki — 135. Kelyje jie gydo pusę gyvybių.',
    'Auksą priimu iš visų, net ir iš šešėlių. Tik į skolą neduodu: šešėliai skolų negrąžina.',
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
  { name: 'Orume', role: 'senolė', x: 520, sheet: 'orume', fromStage: questStageOf('kuo-maitinasi-sviesa') },
  { name: 'Dulkan', role: 'kalvis', x: 740, sheet: 'dulkan' },
  { name: 'Ziveth', role: 'prekeivė', x: 900, sheet: 'ziveth', fromStage: questStageOf('apverstas-miestas'), untilStage: VEIKAI_STAGE },
  { name: 'Ilme', role: 'Lempos prižiūrėtoja', x: 1060, sheet: 'ilme', fromStage: questStageOf('taroth-tiesa') },
  { name: 'Bendravardis', role: 'žmogus su tavo vardu', x: 100, sheet: 'town-hat-man-idle', fromStage: CHAPTER_TWO_STAGE, untilStage: VEIKAI_STAGE },
  { name: 'Veitar', role: 'vardų pirkėjas', x: 16730, sheet: 'taroth' },
  { name: 'Tarkai', role: 'vartų sargas', x: 15620, sheet: 'tarkai' },
  { name: 'Neira', role: 'užeigos šeimininkė', x: 15800, sheet: 'neira' },
  { name: 'Bendravardis', role: 'žmogus su tavo vardu', x: 15950, sheet: 'town-hat-man-idle' },
  { name: 'Duloru', role: 'akla kalvė', x: 16270, sheet: 'duloru' },
  { name: 'Umilka', role: 'jūros radinių pardavėja', x: 16430, sheet: 'umilka', scale: 0.8 },
  { name: 'Ziveth', role: 'prekeivė', x: 16560, sheet: 'ziveth', fromStage: VEIKAI_STAGE },
  { name: 'Umbrakh', role: 'amuletų meistras', x: 640, sheet: 'meistras' },
];
export const QUEST_DIALOGUES: Readonly<Record<string, readonly string[]>> = {
  '0:Taroth': [
    'Stok. Žmonės meta šešėlį. O kas meta tave?',
    'Tyli. Pikti šešėliai leidimo neklausia, o tu sustojai.',
    'Eik pas Dulkan. Liko tik jis ir aš.',
  ],
  '1:Taroth': ['Dulkan kalvėje, mieste. Eik pas jį.'],
  '1:Dulkan': [
    'Šešėlis be šeimininko... Metus kalu tuščiam miestui, tad manęs tuo nenustebinsi.',
    'Vieną naktį užgeso Lempa, ir žmonės neteko šešėlių. Paskui dingo patys. Mane išgelbėjo žaizdro ugnis.',
    'Imk plieną. Jei rankos jį prisimena, vadinasi, kažkada buvai žmogus.',
    'Prie vartų slankioja Shoilk, šuoliais puolantys padarai. Nugalėk tris.',
  ],
  '2:Dulkan': [
    'Imk plieną. Jei rankos jį prisimena, vadinasi, kažkada buvai žmogus.',
    'Prie vartų slankioja Shoilk. Nugalėk tris.',
  ],
  '3:Dulkan': ['Shoilk prie vartų, miško pusėje. Nugalėk tris — juosta viršuje rodo pažangą.'],
  '4:Taroth': ['Lovos dar šiltos, o žmonių nėra metus. Apžiūrėk tris namus mieste.'],
  '5:Taroth': ['Medkirčiai išėjo į Shoketh su žibintais. Grįžo tik žibintai. Rask tris.'],
  '6:Taroth': ['Kethzi naktį stovi prie vartų ir klausosi. Nugalėk šešis miške.'],
  '7:Taroth': ['Jei kada vėl degsime Lempą, reikės kuro, kuris prisimena saulę. Surink penkis sakus iš Kethum.'],
  '8:Taroth': ['Kethtar saugojo mišką. Dabar saugo kažką kita ir metus nieko neprileidžia. Nugalėk jį.'],
  '9:Taroth': ['Orunash raguose kabo užgesę žibintai. Nugalėk jį ir parnešk kibirkštį.'],
  '10:Orume': [
    'Kur aš buvau? Tamsu, ir visi tylėjo.',
    'Tą naktį girdėjau vartus. Juos kažkas atidarė iš vidaus.',
    'Lempa alkana. Apačioje, Umdul šachtose, auga šviesos kristalai.',
  ],
  '11:Dulkan': ['Umdul šachtininkai tą naktį dirbo tamsoje. Dingo visi.', 'Dultar ten dabar šeimininkauja. Nugalėk aštuonis.'],
  '12:Dulkan': ['Keltuvai stovi, bet iš apačios kažkas vis kviečia. Įjunk tris.'],
  '13:Dulkan': ['Dulzigra ryja tunelius greičiau, nei mes juos kasėm. Nugalėk ją.'],
  '14:Taroth': ['Vanduo užliejo šachtą tą naktį, kai užgeso Lempa. Atidaryk sklendes.'],
  '15:Taroth': ['Giliausiai sėdi Gradul. Jis kažką laiko saujoje ir neatgniaužia.'],
  '16:Ilme': [
    'Palauk... Ar Lempa dar šilta?',
    'Ji neužgeso pati. Ją užpūtė žmogus. Mačiau tik nugarą.',
    'Man vėl skauda krūtinę. Su šešėliu grįžo ir liga.',
    'Tavo balsas man pažįstamas. Iš kur?',
  ],
  '16:Taroth': [
    'Grįžai. Gradul nutilo, ir Ilme vėl namie.',
    'Aš tave pažinojau. Veido neprisimenu, bet tavo žingsnius prie vartų pažįstu.',
    'Toliau kelias į Nashum. Tiltus ten reikės pataisyti.',
  ],
  '17:Taroth': ['Tiltus į Nashum nugriovėm patys, nes iš ten kažkas ėjo. Pataisyk tris.'],
  '18:Orume': ['Pelkėje kažkas dainuoja tai, ką žmonės niūniuodavo namie. Surink keturias giesmės dalis.'],
  '19:Orume': ['Varpas skambėdavo, kai kas nors gimdavo. Umtar jo neprileidžia. Nugalėk dešimt.'],
  '20:Orume': ['Dabar rask varpo liežuvį.'],
  '21:Taroth': ['Umgra prarijo prekiautojos vežimą. Gal ir ją pačią. Nugalėk ją.'],
  '22:Ilme': ['Pelkėje dega netikros šviesos. Ne kiekviena nori, kad grįžtum namo.'],
  '23:Orume': [
    'Žynė Nashvei matė, kas atidarė vartus.',
    'Ji sako, kad tai padarė tas, kuris mylėjo labiausiai. Priversk ją pasakyti daugiau.',
  ],
  '24:Ziveth': [
    'Mano vežimas! Na, bent aš sveika.',
    'Tą naktį mačiau, kaip žmogus su katana ėjo prie vartų.',
  ],
  '24:Taroth': ['...Tu irgi nešiojiesi kataną.', 'Eik pro vartus į apverstą miestą. Ten laikomi visi likusieji.'],
  '28:Ilme': ['Dabar prisiminiau. Tu mano brolis.', 'Kad ir ką padarei, padarei dėl manęs. Uždek fakelus.'],
  '29:Ilme': ['Oruzi ryja šviesą. Nugalėk jį, broli.'],
  '30:Ilme': ['Surink sargų ženklus. Ir pažadėk, kad už mane daugiau nemokėsi.'],
  '32:Taroth': [
    'Grįžai. Umbrakh nugalėtas.',
    'Žinau, kas atidarė vartus. Mačiau tave tą naktį ir tylėjau, nes pats būčiau padaręs tą patį.',
    'Pirmą kartą negalėjai man atsakyti. Klausiu dar kartą: kas tu?',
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
