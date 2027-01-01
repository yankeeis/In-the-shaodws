import type { ZoneId } from './zones';
// Main quests 1-27 + side quests S1-S14 (Marius, 2026-12-27). This list
// REPLACES the earlier quest list as design data; gameplay still runs the
// old stage-1 chain until each zone is built and approved.
// One main quest at a time; several side quests may run in parallel.
// suggestedLevel: if the hero is below it, the quest bar shows
// „Pasiek X lygį“ and offers a side quest instead (level gate, not a lock
// on the story: the main quest stays visible).
export interface QuestTarget {
  type: 'talk' | 'kill' | 'collect' | 'interact' | 'enter';
  /** Enemy id for kill, item/NPC/object name otherwise. */
  id: string; count: number; zone: ZoneId;
}
export interface MainQuestDef {
  n: number; id: string; title: string; giver: string; objective: string;
  targets: readonly QuestTarget[]; xp: number; gold: number; item: string | null;
  line: string; lineSpeaker: string; zone: ZoneId; suggestedLevel: number;
  unlocks: string;
}
const q = (n: number, id: string, title: string, giver: string, objective: string,
  targets: QuestTarget[], xp: number, gold: number, item: string | null,
  line: string, zone: ZoneId, suggestedLevel: number, unlocks: string, lineSpeaker = giver): MainQuestDef =>
  ({ n, id, title, giver, objective, targets, xp, gold, item, line, lineSpeaker, zone, suggestedLevel, unlocks });
const t = (type: QuestTarget['type'], id: string, count: number, zone: ZoneId): QuestTarget => ({ type, id, count, zone });

export const MAIN_QUESTS: readonly MainQuestDef[] = [
  // SHOKETH
  q(1, 'bevardis', 'Bevardis', 'Taroth', 'pakalbėk su Orume', [t('talk', 'Orume', 1, 'orutar')], 20, 10, null, 'Vardas? Ne? Tada eik pas Orume, kol tamsa nepaklausė.', 'orutar', 1, 'užduotį 2'),
  q(2, 'pirmas-plienas', 'Pirmas plienas', 'Orume', 'pasiimk ginklą iš Dulkan, nugalėk 3 Shoilk prie vartų', [t('talk', 'Dulkan', 1, 'orutar'), t('kill', 'shoilk', 3, 'shoketh')], 30, 20, 'ginklas', 'Čia buvo kaimynai. Nežiūrėk jiems į akis.', 'shoketh', 1, 'užduotį 3'),
  q(3, 'tuscios-lovos', 'Tuščios lovos', 'Orume', 'apžiūrėk 3 namus', [t('interact', 'namas', 3, 'orutar')], 40, 25, null, 'Lovos dar šiltos, o žmonių nebėra metus.', 'orutar', 1, 'užduotį 4'),
  q(4, 'dinge-medkirciai', 'Dingę medkirčiai', 'Orume', 'rask 3 žibintus Shoketh', [t('collect', 'žibintas', 3, 'shoketh')], 60, 40, 'gobtuvas', 'Jie išėjo su žibintais. Grįžo tik žibintai.', 'shoketh', 2, 'užduotį 5'),
  q(5, 'ragai-tarp-saku', 'Ragai tarp šakų', 'Taroth', 'nugalėk 6 Kethzi', [t('kill', 'kethzi', 6, 'shoketh')], 70, 50, null, 'Naktį jie stovi prie vartų ir klausosi.', 'shoketh', 3, 'užduotį 6'),
  q(6, 'gyvi-sakai', 'Gyvi sakai', 'Ilme', 'atnešk 5 sakus', [t('collect', 'sakai', 5, 'shoketh')], 90, 60, '2 eliksyrai', 'Lempai reikia kuro, kuris dar prisimena saulę.', 'shoketh', 3, 'užduotį 7'),
  q(7, 'misko-sargas', 'Miško sargas', 'Orume', 'nugalėk Kethtar', [t('kill', 'kethtar', 1, 'shoketh')], 130, 90, 'laukymės raktas', 'Jis saugojo mišką nuo mūsų. Teisingai darė.', 'shoketh', 4, 'boso laukymę ir užduotį 8'),
  q(8, 'pirma-kibirkstis', 'Pirma kibirkštis', 'Ilme', 'nugalėk Orunash, parnešk kibirkštį', [t('kill', 'orunash', 1, 'shoketh')], 200, 150, 'retas daiktas', 'Lempa kvėpuoja. Tavo balsas man pažįstamas.', 'shoketh', 5, 'Umdul zoną ir užduotį 9'),
  // UMDUL
  q(9, 'kuo-maitinasi-sviesa', 'Kuo maitinasi šviesa', 'Ilme', 'iškask 6 kristalus', [t('collect', 'kristalas', 6, 'umdul')], 150, 120, null, 'Kibirkštis alkana.', 'umdul', 5, 'užduotį 10'),
  q(10, 'akmens-kasejai', 'Akmens kasėjai', 'Dulkan', 'nugalėk 8 Dultar', [t('kill', 'dultar', 8, 'umdul')], 180, 140, 'šarvas', 'Mano brolis dirbo apačioje. Jei turės žiedą, atnešk.', 'umdul', 6, 'užduotį 11 ir S5'),
  q(11, 'balsai-sachtoje', 'Balsai šachtoje', 'Dulkan', 'įjunk 3 keltuvus', [t('interact', 'keltuvas', 3, 'umdul')], 220, 160, null, 'Keltuvai stovi, bet kažkas juos vis kviečia.', 'umdul', 7, 'užduotį 12'),
  q(12, 'po-zeme', 'Po žeme', 'Dulkan', 'nugalėk Dulzigra', [t('kill', 'dulzigra', 1, 'umdul')], 280, 220, 'batai', 'Ji suėda tunelius greičiau, nei mes juos iškasam.', 'umdul', 8, 'užduotį 13'),
  q(13, 'skestanti-sachta', 'Skęstanti šachta', 'Taroth', 'atidaryk 4 sklendes, nuleisk vandenį', [t('interact', 'sklendė', 4, 'umdul')], 270, 200, null, 'Vanduo atėjo tą pačią naktį, kai užgeso Lempa.', 'umdul', 8, 'boso areną ir užduotį 14'),
  q(14, 'milzino-sirdis', 'Milžino širdis', 'Ilme', 'nugalėk Gradul', [t('kill', 'gradul', 1, 'umdul')], 450, 350, 'epinis daiktas, sargo ženklas', 'Šitas ženklas tinka tavo delnui.', 'umdul', 10, 'Nashum zoną ir užduotį 15'),
  q(15, 'taroth-tiesa', 'Taroth tiesa', 'Taroth', 'pakalbėk su juo naktį prie vartų', [t('talk', 'Taroth', 1, 'orutar')], 200, 0, null, 'Aš tave pažinojau. Vardo neprisimena niekas.', 'orutar', 10, 'užduotį 16'),
  // NASHUM
  q(16, 'kelias-per-pelke', 'Kelias per pelkę', 'Taroth', 'pataisyk 3 tiltus', [t('interact', 'tiltas', 3, 'nashum')], 450, 300, null, 'Tiltus nugriovėm patys. Iš ten kažkas ėjo.', 'nashum', 10, 'užduotį 17'),
  q(17, 'skenduoliu-giesme', 'Skenduolių giesmė', 'Orume', 'surink 4 giesmės dalis', [t('collect', 'giesmės dalis', 4, 'nashum')], 600, 380, null, 'Jie dainuoja vardus, kurių mes nebeturim.', 'nashum', 11, 'užduotį 18'),
  q(18, 'varpas-be-garso', 'Varpas be garso', 'Orume', 'nugalėk 10 Umtar, rask varpo liežuvį', [t('kill', 'umtar', 10, 'nashum'), t('collect', 'varpo liežuvis', 1, 'nashum')], 650, 420, 'žiedas', 'Varpas skambėdavo, kai kas nors gimdavo.', 'nashum', 12, 'užduotį 19'),
  q(19, 'pelkes-pilvas', 'Pelkės pilvas', 'Ziveth', 'nugalėk Umgra', [t('kill', 'umgra', 1, 'nashum')], 800, 550, 'amuletas', 'Ji prarijo mano vežimą. Ir arklį. Ir vyrą.', 'nashum', 13, 'užduotį 20'),
  q(20, 'netikros-sviesos', 'Netikros šviesos', 'Ilme', 'išsklaidyk 8 Nashoru', [t('kill', 'nashoru', 8, 'nashum')], 700, 480, null, 'Ne kiekviena šviesa nori, kad grįžtum namo.', 'nashum', 13, 'boso areną ir užduotį 21'),
  q(21, 'zyne', 'Žynė', 'Orume', 'nugalėk Nashvei', [t('kill', 'nashvei', 1, 'nashum')], 1400, 900, 'epinis daiktas', 'Niekas jo iš tavęs nepavogė. Tu atidavei pats.', 'nashum', 15, 'Veinash zoną ir užduotį 22', 'Nashvei'),
  // VEINASH
  q(22, 'apverstas-miestas', 'Apverstas miestas', 'Taroth', 'pereik vartus, paliesk kelionės plokštę', [t('enter', 'veinash', 1, 'veinash'), t('interact', 'kelionės plokštė', 1, 'veinash')], 900, 600, null, 'Čia mūsų miestas. Tik be mūsų.', 'veinash', 15, 'užduotį 23'),
  q(23, 'keturi-prisiminimai', 'Keturi prisiminimai', 'niekas', 'rask 4 prisiminimus', [t('collect', 'prisiminimas', 4, 'veinash')], 1200, 700, null, 'Rodo: sergančią Ilme, herojų prie Lempos, sandorį, tamsą.', 'veinash', 16, 'užduotį 24'),
  q(24, 'sargu-eile', 'Sargų eilė', 'Taroth šešėlis', 'nugalėk 5 Shotar ir 5 Tarnash', [t('kill', 'shotar', 5, 'veinash'), t('kill', 'tarnash', 5, 'veinash')], 1200, 800, null, 'Mes stovėjom iki galo. Tu ne.', 'veinash', 17, 'užduotį 25'),
  q(25, 'sviesos-rijikas', 'Šviesos rijikas', 'Ilme', 'uždek 5 fakelus, nugalėk Oruzi', [t('interact', 'fakelas', 5, 'veinash'), t('kill', 'oruzi', 1, 'veinash')], 1700, 1100, 'legendinis daiktas', 'Aš prisiminiau. Tu mano brolis.', 'veinash', 18, 'užduotį 26'),
  q(26, 'lempos-kambarys', 'Lempos kambarys', 'Ilme', 'surink 3 sargų ženklus', [t('collect', 'sargo ženklas', 3, 'veinash')], 1200, 900, null, 'Nenoriu, kad už mane mokėtum dar kartą.', 'veinash', 19, 'užduotį 27'),
  q(27, 'tavo-vardas', 'Tavo vardas', 'niekas', 'nugalėk Umbrakh, pasirink pabaigą', [t('kill', 'shovei', 1, 'veinash')], 1500, 2000, null, 'Pasakyk mano vardą, ir viskas baigsis.', 'veinash', 20, 'pabaigą A arba B', 'Umbrakh'),
];
export const ENDINGS = [
  { id: 'A', text: 'Atsiimi vardą, jį įvedi pats, Lempa silpna, Ilme blėsta.' },
  { id: 'B', text: 'Atiduodi vardą Lempai, miestas išgelbėtas, tavęs neprisimena niekas. Taroth vėl klausia vardo.' },
] as const;

export interface SideQuestDef {
  id: string; title: string; giver: string; objective: string;
  targets: readonly QuestTarget[]; xp: number; gold: number; reward: string | null;
  requiredLevel: number; /** main quest that must be done before it can appear */ afterMainQuest: number;
  repeatable?: 'daily' | undefined;
  /** Spans several zones; later targets unlock as zones open (S13). */
  longTerm?: boolean;
}
const s = (id: string, title: string, giver: string, objective: string, targets: QuestTarget[],
  xp: number, gold: number, reward: string | null, requiredLevel: number, afterMainQuest: number,
  repeatable?: 'daily'): SideQuestDef =>
  ({ id, title, giver, objective, targets, xp, gold, reward, requiredLevel, afterMainQuest, repeatable });

export const SIDE_QUESTS: readonly SideQuestDef[] = [
  s('S1', 'Įkaitęs priekalas', 'Dulkan', '10 rūdos iš Shoketh uolų', [t('collect', 'rūda', 10, 'shoketh')], 60, 50, 'atrakina gerinimą', 3, 2),
  s('S2', 'Pavogtos dėžės', 'Ziveth', '3 dėžės Shoketh', [t('collect', 'dėžė', 3, 'shoketh')], 70, 60, 'prekės 10% pigiau', 3, 2),
  s('S3', 'Vaikas be vardo', 'vaikas aikštėje', 'rask jo vardą lentelėje „ilk“', [t('collect', 'lentelė „ilk“', 1, 'shoketh')], 80, 40, 'vaikas lieka mieste', 4, 4),
  s('S4', 'Vilkų kailiai', 'Ziveth', '8 kailiai', [t('collect', 'kailis', 8, 'shoketh')], 80, 90, null, 4, 5),
  s('S5', 'Brolio žiedas', 'Dulkan', 'iškrenta iš Dultar', [t('collect', 'brolio žiedas', 1, 'umdul')], 150, 120, 'nemokamas gerinimas', 6, 10),
  s('S6', 'Krabų sriuba', 'Ziveth', '6 kiautai', [t('collect', 'kiautas', 6, 'umdul')], 170, 150, 'eliksyras stipresnis', 7, 9),
  s('S7', 'Aklas kasėjas', 'senis šachtoje', 'palydėk iki išėjimo', [t('interact', 'aklas kasėjas', 1, 'umdul')], 200, 160, 'jis apsigyvena mieste', 8, 11),
  s('S8', 'Šuo prie vartų', 'šuo', 'antkaklis iš Nashum', [t('collect', 'antkaklis', 1, 'nashum')], 300, 0, 'šuo renka auksą', 10, 14),
  s('S9', 'Laiškas į niekur', 'Orume', 'nunešk laišką prie kapo', [t('interact', 'kapas', 1, 'orutar')], 350, 200, null, 11, 15),
  s('S10', 'Netikri pinigai', 'Ziveth', '10 netikrų monetų', [t('collect', 'netikra moneta', 10, 'nashum')], 400, 350, null, 12, 20),
  s('S11', 'Pavogtos raidės', 'Orume', '12 raidžių iš Veizi', [t('collect', 'raidė', 12, 'veinash')], 700, 400, null, 15, 22),
  s('S12', 'Dulkan šešėlis', 'Dulkan', 'nugalėk jo šešėlį', [t('kill', 'dulkan-seselis', 1, 'orutar')], 900, 500, 'ginklas iki +10', 16, 22),
  { ...s('S13', 'Senoji kalba', 'Orume', '11 lentelių: 3 Shoketh, 3 Umdul, 3 Nashum, 2 Veinash',
    [t('collect', 'lentelė', 3, 'shoketh'), t('collect', 'lentelė', 3, 'umdul'), t('collect', 'lentelė', 3, 'nashum'), t('collect', 'lentelė', 2, 'veinash')],
    550, 0, 'po 50 patirties už kiekvieną, durys su legendiniu daiktu', 1, 1), longTerm: true },
  s('S14', 'Skelbimų lenta', 'skelbimų lenta', 'kasdien 3 darbai: nugalėk 15, surink 8, nugalėk elitinį',
    [t('kill', 'bet koks priešas', 15, 'shoketh'), t('collect', 'bet koks grobis', 8, 'shoketh'), t('kill', 'elitinis priešas', 1, 'shoketh')],
    0, 0, 'atlygis pagal lygį', 3, 2, 'daily'),
];
