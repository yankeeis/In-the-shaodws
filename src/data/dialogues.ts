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
};
export const NPCS = [
  { name: 'Taroth', role: 'vartų sargas', x: 300, sheet: 'taroth' },
  { name: 'Orume', role: 'senolė', x: 520, sheet: 'orume' },
  { name: 'Dulkan', role: 'kalvis', x: 740, sheet: 'town-bearded-idle' },
  { name: 'Ziveth', role: 'prekeivė', x: 900, sheet: 'town-woman-idle' },
  { name: 'Ilme', role: 'Lempos prižiūrėtoja', x: 1060, sheet: 'ilme' },
] as const;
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
    'Shovei jo nebeturi. Vadinasi, jis vėl tavo. Klausiu dar kartą.',
  ],
  '0:Dulkan': ['Pirma pasikalbėk su Taroth prie vartų.'],
  '1:Dulkan': ['Pirma eik pas senolę Orume.'],
};

/** Quest-specific lines for the current stage, else the NPC's generic lines. */
export const dialogueLinesFor = (stage: number, name: string): readonly string[] =>
  QUEST_DIALOGUES[`${stage}:${name}`] ?? DIALOGUES[name] ?? [];
