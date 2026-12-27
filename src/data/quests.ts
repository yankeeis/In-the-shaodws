export interface QuestReward { gold: number; xp: number; item: string }
export type QuestEventType = 'talk' | 'kill' | 'interact' | 'collect';
export interface QuestDef {
  id: string; n: number; title: string; label: string; target: string;
  kind: 'main' | 'side'; total: number; reward: QuestReward;
  event: QuestEventType; suggestedLevel: number; giver: string; line: string;
  subStep?: boolean;
}
const q = (id: string, n: number, title: string, label: string, target: string,
  event: QuestEventType, total: number, xp: number, gold: number, item: string,
  suggestedLevel: number, giver: string, line: string, subStep = false): QuestDef =>
  ({ id, n, title, label, target, kind: 'main', total, reward: { gold, xp, item }, event, suggestedLevel, giver, line, subStep });
export const QUESTS: readonly QuestDef[] = [
  q('bevardis-taroth', 1, 'Bevardis', 'Pakalbėk su Taroth prie vartų', 'Taroth', 'talk', 1, 0, 0, '', 1, 'Taroth', 'Vardas? Ne? Tada eik pas Orume, kol tamsa nepaklausė.', true),
  q('bevardis', 1, 'Bevardis', 'Pakalbėk su Orume', 'Orume', 'talk', 1, 20, 10, '', 1, 'Taroth', 'Vardas? Ne? Tada eik pas Orume, kol tamsa nepaklausė.'),
  q('pirmas-plienas-dulkan', 2, 'Pirmas plienas', 'Pasiimk ginklą iš kalvio Dulkan', 'Dulkan', 'talk', 1, 0, 0, '', 1, 'Orume', 'Čia buvo kaimynai. Nežiūrėk jiems į akis.', true),
  q('pirmas-plienas', 2, 'Pirmas plienas', 'Nugalėk Shoilk prie vartų', 'shoilk', 'kill', 3, 30, 20, '', 1, 'Orume', 'Čia buvo kaimynai. Nežiūrėk jiems į akis.'),
  q('tuscios-lovos', 3, 'Tuščios lovos', 'Apžiūrėk tuščius namus', 'namas', 'interact', 3, 40, 25, '', 1, 'Orume', 'Lovos dar šiltos, o žmonių nebėra metus.'),
  q('dinge-medkirciai', 4, 'Dingę medkirčiai', 'Rask medkirčių žibintus Shoketh', 'žibintas', 'interact', 3, 60, 40, 'hood', 2, 'Orume', 'Jie išėjo su žibintais. Grįžo tik žibintai.'),
  q('ragai-tarp-saku', 5, 'Ragai tarp šakų', 'Nugalėk Kethzi', 'kethzi', 'kill', 6, 70, 50, '', 3, 'Taroth', 'Naktį jie stovi prie vartų ir klausosi.'),
  q('gyvi-sakai', 6, 'Gyvi sakai', 'Surink sakus iš Kethum', 'sakai', 'collect', 5, 90, 60, 'elixir2', 3, 'Ilme', 'Lempai reikia kuro, kuris dar prisimena saulę.'),
  q('misko-sargas', 7, 'Miško sargas', 'Nugalėk Kethtar', 'kethtar', 'kill', 1, 130, 90, 'key', 4, 'Orume', 'Jis saugojo mišką nuo mūsų. Teisingai darė.'),
  q('pirma-kibirkstis', 8, 'Pirma kibirkštis', 'Nugalėk Orunash, parnešk kibirkštį', 'orunash', 'kill', 1, 200, 150, 'rare', 5, 'Ilme', 'Lempa kvėpuoja. Tavo balsas man pažįstamas.'),
  // Quests 9-27 from src/data/flow/quests.ts. Stage 10 (the old
  // 'shoketh-iveiktas' placeholder) is now quest 9, so finished-Shoketh
  // saves land straight on it. Multi-target quests split into a rewardless
  // subStep plus the main entry carrying the flow reward; item rewards use
  // the existing item codes (armor/boots/ring/amulet/epic/legendary).
  // Scene interact points only fire 'interact', so object objectives use
  // that event (not 'collect') with these exact targets: kristalas,
  // keltuvas, sklende, tiltas, giesmės dalis, varpo-liezuvis, keliones-plokste,
  // prisiminimas, fakelas, sargo-zenklas, pabaiga.
  q('kuo-maitinasi-sviesa', 9, 'Kuo maitinasi šviesa', 'Iškask kristalus Umdul', 'kristalas', 'interact', 6, 150, 120, '', 5, 'Ilme', 'Kibirkštis alkana.'),
  q('akmens-kasejai', 10, 'Akmens kasėjai', 'Nugalėk Dultar', 'dultar', 'kill', 8, 180, 140, 'armor', 6, 'Dulkan', 'Mano brolis dirbo apačioje. Jei turės žiedą, atnešk.'),
  q('balsai-sachtoje', 11, 'Balsai šachtoje', 'Įjunk keltuvus', 'keltuvas', 'interact', 3, 220, 160, '', 7, 'Dulkan', 'Keltuvai stovi, bet kažkas juos vis kviečia.'),
  q('po-zeme', 12, 'Po žeme', 'Nugalėk Dulzigra', 'dulzigra', 'kill', 1, 280, 220, 'boots', 8, 'Dulkan', 'Ji suėda tunelius greičiau, nei mes juos iškasam.'),
  q('skestanti-sachta', 13, 'Skęstanti šachta', 'Atidaryk sklendes ir nuleisk vandenį', 'sklende', 'interact', 4, 270, 200, '', 8, 'Taroth', 'Vanduo atėjo tą pačią naktį, kai užgeso Lempa.'),
  q('milzino-sirdis', 14, 'Milžino širdis', 'Nugalėk Gradul', 'gradul', 'kill', 1, 450, 350, 'epic', 10, 'Ilme', 'Šitas ženklas tinka tavo delnui.'),
  q('taroth-tiesa', 15, 'Taroth tiesa', 'Pakalbėk su Taroth naktį prie vartų', 'Taroth', 'talk', 1, 200, 0, '', 10, 'Taroth', 'Aš tave pažinojau. Vardo neprisimena niekas.'),
  q('kelias-per-pelke', 16, 'Kelias per pelkę', 'Pataisyk tiltus per pelkę', 'tiltas', 'interact', 3, 450, 300, '', 10, 'Taroth', 'Tiltus nugriovėm patys. Iš ten kažkas ėjo.'),
  q('skenduoliu-giesme', 17, 'Skenduolių giesmė', 'Surink giesmės dalis', 'giesmės dalis', 'interact', 4, 600, 380, '', 11, 'Orume', 'Jie dainuoja vardus, kurių mes nebeturim.'),
  q('varpas-be-garso-umtar', 18, 'Varpas be garso', 'Nugalėk Umtar', 'umtar', 'kill', 10, 0, 0, '', 12, 'Orume', 'Varpas skambėdavo, kai kas nors gimdavo.', true),
  q('varpas-be-garso', 18, 'Varpas be garso', 'Rask varpo liežuvį', 'varpo-liezuvis', 'interact', 1, 650, 420, 'ring', 12, 'Orume', 'Varpas skambėdavo, kai kas nors gimdavo.'),
  q('pelkes-pilvas', 19, 'Pelkės pilvas', 'Nugalėk Umgra', 'umgra', 'kill', 1, 800, 550, 'amulet', 13, 'Ziveth', 'Ji prarijo mano vežimą. Ir arklį. Ir vyrą.'),
  q('netikros-sviesos', 20, 'Netikros šviesos', 'Išsklaidyk Nashoru', 'nashoru', 'kill', 8, 700, 480, '', 13, 'Ilme', 'Ne kiekviena šviesa nori, kad grįžtum namo.'),
  q('zyne', 21, 'Žynė', 'Nugalėk Nashvei', 'nashvei', 'kill', 1, 1400, 900, 'epic', 15, 'Orume', 'Niekas jo iš tavęs nepavogė. Tu atidavei pats.'),
  q('apverstas-miestas', 22, 'Apverstas miestas', 'Pereik vartus ir paliesk kelionės plokštę', 'keliones-plokste', 'interact', 1, 900, 600, '', 15, 'Taroth', 'Čia mūsų miestas. Tik be mūsų.'),
  q('keturi-prisiminimai', 23, 'Keturi prisiminimai', 'Rask prisiminimus', 'prisiminimas', 'interact', 4, 1200, 700, '', 16, 'niekas', 'Rodo: sergančią Ilme, herojų prie Lempos, sandorį, tamsą.'),
  q('sargu-eile-shotar', 24, 'Sargų eilė', 'Nugalėk Shotar', 'shotar', 'kill', 5, 0, 0, '', 17, 'Taroth šešėlis', 'Mes stovėjom iki galo. Tu ne.', true),
  q('sargu-eile', 24, 'Sargų eilė', 'Nugalėk Tarnash', 'tarnash', 'kill', 5, 1200, 800, '', 17, 'Taroth šešėlis', 'Mes stovėjom iki galo. Tu ne.'),
  q('sviesos-rijikas-fakelai', 25, 'Šviesos rijikas', 'Uždek fakelus', 'fakelas', 'interact', 5, 0, 0, '', 18, 'Ilme', 'Aš prisiminiau. Tu mano brolis.', true),
  q('sviesos-rijikas', 25, 'Šviesos rijikas', 'Nugalėk Oruzi', 'oruzi', 'kill', 1, 1700, 1100, 'legendary', 18, 'Ilme', 'Aš prisiminiau. Tu mano brolis.'),
  q('lempos-kambarys', 26, 'Lempos kambarys', 'Surink sargų ženklus', 'sargo-zenklas', 'interact', 3, 1200, 900, '', 19, 'Ilme', 'Nenoriu, kad už mane mokėtum dar kartą.'),
  q('tavo-vardas-shovei', 27, 'Tavo vardas', 'Nugalėk Shovei', 'shovei', 'kill', 1, 0, 0, '', 20, 'Shovei', 'Pasakyk mano vardą, ir viskas baigsis.', true),
  q('tavo-vardas', 27, 'Tavo vardas', 'Pasirink pabaigą', 'pabaiga', 'interact', 1, 1500, 2000, '', 20, 'niekas', 'Pasakyk mano vardą, ir viskas baigsis.'),
  q('tavo-vardas-iveiktas', 27, 'Tavo vardas', 'Istorija baigta – pabaiga pasirinkta, Lempa dega toliau', '', 'talk', 1, 0, 0, '', 20, 'Ilme', 'Pasakyk mano vardą, ir viskas baigsis.'),
];
export const QUEST_DONE_STAGE = QUESTS.length - 1;
// Zone gates: a zone opens once the previous zone's boss quest is done,
// i.e. when the stage reaches the next quest (Umdul at quest 9 after
// Orunash, Nashum at quest 15 after Gradul, Veinash at quest 22 after
// Nashvei). Scene gate checks compare the saved stage against these.
export type ZoneGateId = 'umdul' | 'nashum' | 'veinash';
const stageOfQuest = (id: string): number => QUESTS.findIndex((quest) => quest.id === id);
export const ZONE_GATE_STAGES: Record<ZoneGateId, number> = {
  umdul: stageOfQuest('kuo-maitinasi-sviesa'),
  nashum: stageOfQuest('taroth-tiesa'),
  veinash: stageOfQuest('apverstas-miestas'),
};
export function zoneUnlocked(zone: ZoneGateId, stage: number): boolean {
  return stage >= ZONE_GATE_STAGES[zone];
}
export const BAG_CAPACITY = 30;
export const SHOILK_QUEST_ID = 'pirmas-plienas';
export const QUEST_SAVE_VERSION = 2;
export interface QuestEntry { quest: QuestDef; status: 'completed' | 'active'; progress: number }
export interface QuestState { stage: number; kills: number; progress: number; claimed: string[]; pending: string[] }
const hasReward = (quest: QuestDef): boolean => quest.reward.gold > 0 || quest.reward.xp > 0 || quest.reward.item !== '';
export function questQueue(stage: number, progress: number, pendingIds: readonly string[]): QuestEntry[] {
  const entries: QuestEntry[] = [];
  for (const id of pendingIds) {
    const quest = QUESTS.find((item) => item.id === id);
    if (quest) entries.push({ quest, status: 'completed', progress: quest.total });
  }
  const active = QUESTS[stage];
  if (active && stage < QUEST_DONE_STAGE && !pendingIds.includes(active.id)) {
    entries.push({ quest: active, status: 'active', progress: Math.min(Math.max(0, progress), active.total) });
  }
  const rank = (entry: QuestEntry): number => (entry.status === 'completed' ? 0 : 2) + (entry.quest.kind === 'main' ? 0 : 1);
  return entries.sort((a, b) => rank(a) - rank(b));
}
export function completeQuest(pendingIds: readonly string[], claimedIds: readonly string[], id: string): string[] {
  const quest = QUESTS.find((item) => item.id === id);
  if (!quest || !hasReward(quest) || pendingIds.includes(id) || claimedIds.includes(id)) return [...pendingIds];
  return [...pendingIds, id];
}
export function claimQuest(pendingIds: readonly string[], claimedIds: readonly string[], id: string): { pending: string[]; claimed: string[]; reward: QuestReward | null } {
  const quest = QUESTS.find((item) => item.id === id);
  if (!quest || claimedIds.includes(id) || !pendingIds.includes(id)) return { pending: [...pendingIds], claimed: [...claimedIds], reward: null };
  return { pending: pendingIds.filter((p) => p !== id), claimed: [...claimedIds, id], reward: quest.reward };
}
export function deliverItem(slotCount: number, alreadyHasSlot: boolean, item: string, waiting: readonly string[]): { delivered: boolean; waiting: string[] } {
  if (!item) return { delivered: true, waiting: [...waiting] };
  if (alreadyHasSlot || slotCount < BAG_CAPACITY) return { delivered: true, waiting: [...waiting] };
  return { delivered: false, waiting: [...waiting, item] };
}
export function normalizeQuest(stage: number, progress: number): { stage: number; kills: number; progress: number } {
  const safeStage = Math.max(0, Math.min(QUEST_DONE_STAGE, Math.floor(stage) || 0));
  const safeProgress = Math.max(0, Math.floor(progress) || 0);
  const quest = QUESTS[safeStage];
  if (quest && safeStage < QUEST_DONE_STAGE && safeProgress >= quest.total && quest.total > 1) {
    return { stage: Math.min(safeStage + 1, QUEST_DONE_STAGE), kills: safeProgress, progress: 0 };
  }
  return { stage: safeStage, kills: safeProgress, progress: safeProgress };
}
export function repairQuestState(stage: number, progress: number, claimed: readonly string[], pending: readonly string[]): QuestState {
  const valid = new Set(QUESTS.map((item) => item.id));
  const claimedClean = [...new Set(claimed.filter((id) => valid.has(id)))];
  let pendingClean = [...new Set(pending.filter((id) => valid.has(id) && !claimedClean.includes(id)))];
  const normalized = normalizeQuest(stage, progress);
  let nextStage = normalized.stage;
  let nextProgress = normalized.progress;
  const current = QUESTS[stage];
  if (current && stage < QUEST_DONE_STAGE && progress >= current.total && current.total > 1) {
    pendingClean = completeQuest(pendingClean, claimedClean, current.id);
  }
  for (const [index, quest] of QUESTS.entries()) {
    if ((claimedClean.includes(quest.id) || pendingClean.includes(quest.id)) && nextStage <= index) {
      nextStage = Math.min(index + 1, QUEST_DONE_STAGE); nextProgress = 0;
    }
  }
  for (const [index, quest] of QUESTS.entries()) {
    if (index < nextStage && hasReward(quest)) pendingClean = completeQuest(pendingClean, claimedClean, quest.id);
  }
  const active = QUESTS[nextStage];
  if (active) nextProgress = Math.min(nextProgress, Math.max(0, active.total - 1));
  return { stage: nextStage, kills: nextProgress, progress: nextProgress, claimed: claimedClean, pending: pendingClean };
}
const OLD_ID_MAP: Readonly<Record<string, string>> = { 'bevardis-orume': 'bevardis', 'pirmas-ginklas-shoilk': 'pirmas-plienas' };
export function migrateQuestSave(stage: number, kills: number, claimedRaw: string | null, pendingRaw: string | null, version = 1, progressRaw: string | null = null): QuestState {
  const parse = (raw: string | null): string[] => {
    try {
      const value = JSON.parse(raw ?? '[]') as unknown;
      return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
    } catch { return []; }
  };
  if (version >= QUEST_SAVE_VERSION) {
    return repairQuestState(stage, progressRaw === null ? kills : Number(progressRaw) || 0, parse(claimedRaw), parse(pendingRaw));
  }
  const oldClaimed = parse(claimedRaw);
  const oldPending = parse(pendingRaw);
  const claimed = oldClaimed.map((id) => OLD_ID_MAP[id] ?? id);
  const pending = oldPending.map((id) => OLD_ID_MAP[id] ?? id);
  const shoilkDone = kills >= 3 || oldClaimed.includes('pirmas-ginklas-shoilk') || oldPending.includes('pirmas-ginklas-shoilk') || stage >= 4;
  let nextStage = Math.max(0, Math.min(5, Math.floor(stage) || 0));
  if (nextStage >= 4) nextStage = 4;
  let progress = nextStage === 3 ? Math.min(kills, 2) : 0;
  if (shoilkDone && nextStage <= 3) { nextStage = 4; progress = 0; }
  if (shoilkDone && !claimed.includes(SHOILK_QUEST_ID)) pending.push(SHOILK_QUEST_ID);
  return repairQuestState(nextStage, progress, claimed, pending);
}
export interface QuestEventResult extends QuestState { completedNow: boolean; advanced: boolean }
export function recordQuestEvent(state: QuestState, event: QuestEventType, target: string, amount = 1): QuestEventResult {
  const repaired = repairQuestState(state.stage, state.progress, state.claimed, state.pending);
  const quest = QUESTS[repaired.stage];
  if (!quest || repaired.stage >= QUEST_DONE_STAGE || quest.event !== event || quest.target !== target) {
    return { ...repaired, completedNow: false, advanced: false };
  }
  const progress = event === 'collect' ? Math.min(quest.total, Math.max(repaired.progress, amount)) : Math.min(quest.total, repaired.progress + amount);
  if (progress < quest.total) return { ...repaired, kills: progress, progress, completedNow: false, advanced: false };
  return {
    stage: Math.min(repaired.stage + 1, QUEST_DONE_STAGE), kills: 0, progress: 0,
    claimed: repaired.claimed, pending: completeQuest(repaired.pending, repaired.claimed, quest.id),
    completedNow: hasReward(quest), advanced: true,
  };
}
export function advanceQuestOnTalk(stage: number, npcName: string): number {
  return recordQuestEvent({ stage, kills: 0, progress: 0, claimed: [], pending: [] }, 'talk', npcName).stage;
}
export function recordShoilkKill(state: QuestState): QuestEventResult {
  return recordQuestEvent(state, 'kill', 'shoilk');
}
export function advanceQuestOnKill(stage: number, kills: number): { stage: number; kills: number } {
  const next = recordQuestEvent({ stage, kills, progress: kills, claimed: [], pending: [] }, 'kill', 'shoilk');
  return { stage: next.stage, kills: next.stage === stage ? next.progress : kills + 1 };
}
export function questBarLabel(quest: QuestDef, progress: number, heroLevel: number): string {
  const base = `${quest.label}${quest.total > 1 ? ` ${Math.min(progress, quest.total)}/${quest.total}` : ''}`;
  return heroLevel < quest.suggestedLevel ? `Pasiek ${quest.suggestedLevel} lygį · ${base}` : base;
}
export function sideQuestHint(heroLevel: number): string {
  return heroLevel >= 3
    ? 'Šalutinė: Įkaitęs priekalas — atnešk Dulkan 10 rūdos iš Shoketh uolų.'
    : 'Šalutinė: medžiok Shoilk prie vartų ir rink patirtį.';
}
