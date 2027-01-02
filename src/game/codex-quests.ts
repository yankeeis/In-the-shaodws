import { ENEMIES } from '../data/enemies';
import type { EnemyKind } from '../data/enemies';
import { QUESTS, questStageOf } from '../data/quests';
import { isMainBoss } from './boss-encounters';

export const ENEMY_KINDS = Object.keys(ENEMIES) as EnemyKind[];
export const GLOBAL_TIERS = [500, 1000, 1500] as const;

export interface SideQuestDef {
  id: string; title: string; giver: string; target: EnemyKind | 'ore';
  total: number; minStage: number; minLevel: number;
  gold: number; xp: number; elixirs: number; line: string;
}
const s = (id: string, title: string, giver: string, target: SideQuestDef['target'], total: number,
  minStage: number, minLevel: number, gold: number, xp: number, elixirs: number, line: string): SideQuestDef =>
  ({ id, title, giver, target, total, minStage, minLevel, gold, xp, elixirs, line });

export const SIDE_QUESTS: readonly SideQuestDef[] = [
  s('sq-shoilk-10', 'Šešėliai prie vartų', 'Taroth', 'shoilk', 10, 4, 2, 90, 70, 1, 'Shoilk vis grįžta prie vartų. Nugalėk dešimt.'),
  s('sq-kethilk-10', 'Kankorėžių lietus', 'Taroth', 'kethilk', 10, 5, 3, 110, 90, 1, 'Kethilk mėto kankorėžius į praeivius. Nugalėk dešimt.'),
  s('sq-kethzi-12', 'Vilku takas', 'Taroth', 'kethzi', 12, 7, 4, 160, 130, 1, 'Kethzi gauja per didelė. Nugalėk dvylika.'),
  s('sq-kethum-10', 'Sakų atsargos', 'Taroth', 'kethum', 10, 7, 4, 170, 140, 2, 'Lempai vis reikia sakų. Nugalėk dešimt Kethum.'),
  s('sq-ore-15', 'Įkaitęs priekalas', 'Dulkan', 'ore', 15, 4, 3, 150, 110, 0, 'Atnešk penkiolika rūdos — priekalas neturi aušti.'),
  s('sq-kethgra-6', 'Medžiai, kurie eina', 'Orume', 'kethgra', 6, 8, 5, 240, 200, 2, 'Kethgra užstoja takus. Nugalėk šešis.'),
  s('sq-dulilk-12', 'Krabų sriuba', 'Dulkan', 'dulilk', 12, 11, 6, 320, 260, 2, 'Dulilk kiautai brangūs. Nugalėk dvylika krabų.'),
  s('sq-shozi-15', 'Sparnai šachtoje', 'Dulkan', 'shozi', 15, 11, 6, 340, 280, 1, 'Shozi trukdo kasėjams. Nugalėk penkiolika.'),
  s('sq-dultar-15', 'Suakmenėję kasėjai', 'Dulkan', 'dultar', 15, 12, 7, 450, 380, 2, 'Dultar vis meta kirtiklius. Nugalėk penkiolika.'),
  s('sq-orudul-10', 'Kristalų akys', 'Dulkan', 'orudul', 10, 13, 8, 520, 440, 2, 'Orudul spinduliai ardo šachtą. Nugalėk dešimt.'),
  s('sq-umilk-15', 'Skenduoliai', 'Orume', 'umilk', 15, 18, 11, 700, 600, 2, 'Umilk tempia žmones į pelkę. Nugalėk penkiolika.'),
  s('sq-nashoru-15', 'Netikros monetos', 'Taroth', 'nashoru', 15, 20, 12, 850, 720, 3, 'Nashoru mėto netikras monetas. Nugalėk penkiolika.'),
  s('sq-umtar-15', 'Varpų sargai', 'Taroth', 'umtar', 15, 20, 13, 950, 800, 2, 'Umtar vis saugo kapines. Nugalėk penkiolika.'),
  s('sq-shotar-12', 'Tušti šarvai', 'Taroth', 'shotar', 12, 25, 16, 1300, 1100, 3, 'Shotar sargyba per stipri. Nugalėk dvylika.'),
  s('sq-tarnash-12', 'Mirę lankininkai', 'Orume', 'tarnash', 12, 25, 16, 1300, 1100, 3, 'Tarnash strėlės skrieja iš tamsos. Nugalėk dvylika.'),
  s('sq-veizi-15', 'Pavogtos raidės', 'Ilme', 'veizi', 15, 25, 17, 1500, 1300, 3, 'Veizi vagia raides nuo lentelių. Nugalėk penkiolika.'),
  s('sq-nashgra-8', 'Susiuoti šešėliai', 'Ilme', 'nashgra', 8, 27, 18, 1800, 1600, 4, 'Nashgra auga iš kitų šešėlių. Nugalėk aštuonis.'),
  s('sq-return-orume', 'Kas liko tamsoje', 'Orume', 'dulilk', 8, questStageOf('kuo-maitinasi-sviesa'), 1, 300, 250, 2, 'Grįžau, bet mano namų raktas liko urvuose, pas krabus. Nugalėk aštuonis Dulilk.'),
  s('sq-return-ilme', 'Žolės nuo kosulio', 'Ilme', 'umilk', 8, questStageOf('taroth-tiesa'), 1, 600, 500, 3, 'Grįžau, o kosulys liko. Umilk trypia vaistažoles pelkėje. Nugalėk aštuonis.'),
  s('sq-return-ziveth', 'Pamestos prekės', 'Ziveth', 'shotar', 8, questStageOf('apverstas-miestas'), 1, 1200, 1000, 3, 'Grįžau tuščiomis. Mano prekes pasiėmė Shotar. Nugalėk aštuonis.'),
  s('sq-ore-40', 'Kalvės atsargos', 'Dulkan', 'ore', 40, 14, 9, 900, 700, 2, 'Dideliam darbui reikia keturiasdešimties rūdos.'),
];

export const RETURN_QUEST_IDS: readonly string[] = ['sq-return-orume', 'sq-return-ilme', 'sq-return-ziveth'];

export interface CodexQuestState {
  killsByKind: Record<string, number>;
  seen: string[];
  talked: string[];
  sideActive: string[];
  sideProgress: Record<string, number>;
  sideClaimed: string[];
  globalClaimed: string[]; // `${kind}:${tier}`
}
export const emptyCodex = (): CodexQuestState => ({
  killsByKind: {}, seen: [], talked: [], sideActive: [], sideProgress: {}, sideClaimed: [], globalClaimed: [],
});
const cleanCount = (v: unknown): number => {
  const n = Number(v); return Number.isFinite(n) ? Math.min(100000000, Math.max(0, Math.floor(n))) : 0;
};
const cleanList = (v: unknown, valid?: ReadonlySet<string>): string[] =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is string =>
    typeof x === 'string' && (!valid || valid.has(x))))].slice(0, 500) : [];

export function parseCodex(raw: string | null): CodexQuestState {
  if (!raw) return emptyCodex();
  try {
    const p = JSON.parse(raw) as Record<string, unknown>;
    const kills: Record<string, number> = {};
    const rawKills = p['killsByKind'];
    if (rawKills && typeof rawKills === 'object' && !Array.isArray(rawKills)) {
      for (const kind of ENEMY_KINDS) {
        const n = cleanCount((rawKills as Record<string, unknown>)[kind]);
        if (n > 0) kills[kind] = n;
      }
    }
    const progress: Record<string, number> = {};
    const rawProgress = p['sideProgress'];
    if (rawProgress && typeof rawProgress === 'object' && !Array.isArray(rawProgress)) {
      for (const q of SIDE_QUESTS) {
        const n = cleanCount((rawProgress as Record<string, unknown>)[q.id]);
        if (n > 0) progress[q.id] = Math.min(n, q.total);
      }
    }
    const sideIds = new Set(SIDE_QUESTS.map((q) => q.id));
    return {
      killsByKind: kills,
      seen: cleanList(p['seen'], new Set(ENEMY_KINDS)),
      talked: cleanList(p['talked']),
      sideActive: cleanList(p['sideActive'], sideIds),
      sideProgress: progress,
      sideClaimed: cleanList(p['sideClaimed'], sideIds),
      globalClaimed: cleanList(p['globalClaimed']),
    };
  } catch { return emptyCodex(); }
}

/** Old saves only had total kills: infer minimum per-kind kills from main
 *  quest progress and defeated bosses, and mark reached-zone kinds seen. */
export function inferCodex(state: CodexQuestState, questStage: number, questProgress: number,
  defeatedBosses: readonly string[]): CodexQuestState {
  const next: CodexQuestState = {
    ...state, killsByKind: { ...state.killsByKind }, seen: [...state.seen],
  };
  const seen = new Set(next.seen);
  const zoneKinds: EnemyKind[][] = [
    ENEMY_KINDS.slice(0, 8), ENEMY_KINDS.slice(8, 16),
    ENEMY_KINDS.slice(16, 24), ENEMY_KINDS.slice(24, 32),
  ];
  const zonesReached = questStage >= 24 ? 4 : questStage >= 17 ? 3 : questStage >= 10 ? 2 : 1;
  for (let z = 0; z < zonesReached; z += 1) for (const kind of zoneKinds[z] ?? []) seen.add(kind);
  QUESTS.forEach((quest, index) => {
    if (quest.event !== 'kill' || !(quest.target in ENEMIES)) return;
    const done = index < questStage ? quest.total : index === questStage ? questProgress : 0;
    if (done > 0) {
      next.killsByKind[quest.target] = Math.max(next.killsByKind[quest.target] ?? 0, done);
      seen.add(quest.target);
    }
  });
  for (const boss of defeatedBosses) {
    if (boss in ENEMIES) {
      next.killsByKind[boss] = Math.max(next.killsByKind[boss] ?? 0, 1);
      seen.add(boss);
    }
  }
  for (const kind of Object.keys(next.killsByKind)) seen.add(kind);
  next.seen = [...seen];
  return next;
}

export function recordSeen(state: CodexQuestState, kind: EnemyKind): boolean {
  if (state.seen.includes(kind)) return false;
  state.seen.push(kind); return true;
}
export function recordCodexKill(state: CodexQuestState, kind: EnemyKind): string[] {
  recordSeen(state, kind);
  state.killsByKind[kind] = (state.killsByKind[kind] ?? 0) + 1;
  const completed: string[] = [];
  for (const q of SIDE_QUESTS) {
    if (q.target !== kind || !state.sideActive.includes(q.id) || state.sideClaimed.includes(q.id)) continue;
    const before = state.sideProgress[q.id] ?? 0;
    state.sideProgress[q.id] = Math.min(q.total, before + 1);
    if (before < q.total && (state.sideProgress[q.id] ?? 0) >= q.total) completed.push(q.id);
  }
  return completed;
}
export function recordSideMine(state: CodexQuestState): string[] {
  const completed: string[] = [];
  for (const q of SIDE_QUESTS) {
    if (q.target !== 'ore' || !state.sideActive.includes(q.id) || state.sideClaimed.includes(q.id)) continue;
    const before = state.sideProgress[q.id] ?? 0;
    state.sideProgress[q.id] = Math.min(q.total, before + 1);
    if (before < q.total && (state.sideProgress[q.id] ?? 0) >= q.total) completed.push(q.id);
  }
  return completed;
}
export type SideStatus = 'locked' | 'available' | 'active' | 'claimable' | 'claimed';
export function sideStatus(state: CodexQuestState, q: SideQuestDef, stage: number, level: number): SideStatus {
  if (state.sideClaimed.includes(q.id)) return 'claimed';
  if ((state.sideProgress[q.id] ?? 0) >= q.total && state.sideActive.includes(q.id)) return 'claimable';
  if (state.sideActive.includes(q.id)) return 'active';
  return stage >= q.minStage && level >= q.minLevel ? 'available' : 'locked';
}
export function acceptSide(state: CodexQuestState, id: string): boolean {
  if (state.sideActive.includes(id) || state.sideClaimed.includes(id)) return false;
  if (!SIDE_QUESTS.some((q) => q.id === id)) return false;
  state.sideActive.push(id); state.sideProgress[id] = state.sideProgress[id] ?? 0; return true;
}
export function acceptReturnQuests(state: CodexQuestState, stage: number): SideQuestDef[] {
  return SIDE_QUESTS.filter((q) => RETURN_QUEST_IDS.includes(q.id) && stage >= q.minStage && acceptSide(state, q.id));
}
export function claimSide(state: CodexQuestState, id: string): SideQuestDef | null {
  const q = SIDE_QUESTS.find((entry) => entry.id === id);
  if (!q || state.sideClaimed.includes(id) || (state.sideProgress[id] ?? 0) < q.total) return null;
  state.sideClaimed.push(id);
  state.sideActive = state.sideActive.filter((x) => x !== id);
  return q;
}
export interface GlobalTier { kind: EnemyKind; tier: number; kills: number; gold: number; xp: number; elixirs: number }
export function globalReward(kind: EnemyKind, tier: number): GlobalTier {
  const boss = ENEMIES[kind].behaviour === 'boss';
  const base = tier === 500 ? 1 : tier === 1000 ? 2.4 : 4.5;
  return {
    kind, tier, kills: 0,
    gold: Math.round((boss ? 5000 : 2000) * base),
    xp: Math.round((boss ? 4000 : 1500) * base),
    elixirs: tier === 500 ? 5 : tier === 1000 ? 10 : 20,
  };
}
export function globalTiers(state: CodexQuestState): GlobalTier[] {
  const rows: GlobalTier[] = [];
  for (const kind of ENEMY_KINDS) {
    if (isMainBoss(kind)) continue; // main bosses: killed once, no global quest
    const kills = state.killsByKind[kind] ?? 0;
    for (const tier of GLOBAL_TIERS) {
      if (state.globalClaimed.includes(`${kind}:${tier}`)) continue;
      rows.push({ ...globalReward(kind, tier), kills });
      break; // only next tier per kind
    }
  }
  return rows.sort((a, b) => (b.kills / b.tier) - (a.kills / a.tier));
}
export function claimGlobal(state: CodexQuestState, kind: EnemyKind, tier: number): GlobalTier | null {
  if (isMainBoss(kind)) return null;
  const kills = state.killsByKind[kind] ?? 0;
  if (kills < tier || state.globalClaimed.includes(`${kind}:${tier}`)) return null;
  // tiers claimed in order
  const idx = GLOBAL_TIERS.indexOf(tier as typeof GLOBAL_TIERS[number]);
  if (idx < 0) return null;
  for (let i = 0; i < idx; i += 1) {
    if (!state.globalClaimed.includes(`${kind}:${GLOBAL_TIERS[i]}`)) return null;
  }
  state.globalClaimed.push(`${kind}:${tier}`);
  return { ...globalReward(kind, tier), kills };
}
export const NPC_RANDOM_LINES: Readonly<Record<string, readonly string[]>> = {
  Tarkai: ['Taroth... ar jis dar stovi? Gerai.', 'Vartai girgžda tik nuo jūros pusės.', 'Vakar langų degė daugiau.'],
  Neira: ['Sėsk. Sriuba dar šilta.', 'Turi jo vardą. Akis turi kitas.', 'Dukra klausė, kuris iš jūsų grįš vakarienės.'],
  Duloru: ['Nematau tavęs, bet girdžiu, kad ginklas atšipęs.', 'Plienas nemeluoja. Žmonės – kartais.', 'Paduok. Pagal garsą pasakysiu, kiek jam liko.'],
  Umilka: ['Šitą radau jūroje. Dabar ten galima vaikščioti!', 'Kriauklės kartais šneka. Nesakyk mamai.', 'Du eliksyrai geriau negu vienas.'],
  Bendravardis: ['Ryte pamiršau, kur padėjau batus. Vakare – kam jų reikėjo.', 'Kai tave šaukia, atsisuku aš.', 'Jei pamiršiu jos veidą, primink, kad buvo gražus.'],
  Taroth: [
    'Vartai ramūs. Kol kas.', 'Tamsa už sienų vis dar ieško šešėlių.',
    'Jei grįši gyvas — praleisiu be klausimų.', 'Fakelas dar dega. Tai geras ženklas.',
  ],
  Orume: [
    'Kaulai jaučia lietų, net kai jo nėra.', 'Miestas prisimena daugiau, nei sako.',
    'Nežiūrėk šešėliams į akis per ilgai.', 'Arbata atvėso. Metus stovėjo.',
  ],
  Dulkan: [
    'Priekalas karštas, rūdos vis trūksta.', 'Gerą ginklą reikia prižiūrėti.',
    'Šešėliai bijo ugnies. Ir plieno.', 'Ateik, kai reikės patobulinti ginklą.',
  ],
  Ziveth: [
    'Eliksyrai visada po ranka, keliaivi.', 'Auksas blizga net tamsoje.',
    'Skolų neduodu. Po anos nakties niekuo nebetikiu.', 'Kelyje gyvybės eliksyras vertas dvigubai.',
  ],
  Ilme: [
    'Lempa šiandien šiltesnė. Jauti?', 'Tavo balsas vis dar man pažįstamas.',
    'Žmonės grįžta po vieną, kaip kibirkštys.', 'Būk atsargus už miesto sienų.',
  ],
};
export function randomNpcLine(name: string, rand: () => number = Math.random): string {
  const lines = NPC_RANDOM_LINES[name] ?? ['...'];
  return lines[Math.min(lines.length - 1, Math.floor(rand() * lines.length))] ?? lines[0] ?? '...';
}
