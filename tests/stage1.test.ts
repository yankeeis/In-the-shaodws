import { describe, expect, it } from 'vitest';
import { INTRO_TEXTS, LANGUAGE } from '../src/data/story';
import { QUESTS, QUEST_DONE_STAGE, claimQuest, migrateQuestSave, questBarLabel, questQueue, recordQuestEvent, sideQuestHint } from '../src/data/quests';
import type { QuestState } from '../src/data/quests';
import { DIALOGUES, NPCS } from '../src/data/dialogues';
describe('stage1', () => {
  it('intro 5 exact, language 11, quests 1-8 and npcs', () => {
    expect(INTRO_TEXTS).toHaveLength(5);
    expect(INTRO_TEXTS[4]).toContain('neturėjo ką atsakyti');
    expect(Object.keys(LANGUAGE)).toHaveLength(11);
    expect(QUESTS.filter((q) => !q.subStep && q.id !== 'tavo-vardas-iveiktas').slice(0, 8).map((q) => q.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(QUESTS.map((q) => q.title)).toContain('Pirmas plienas');
    expect(NPCS.map((n) => n.name)).toEqual(['Taroth', 'Orume', 'Dulkan', 'Ziveth', 'Ilme']);
    for (const npc of NPCS) expect(DIALOGUES[npc.name]?.length).toBeGreaterThan(0);
  });
  it('flow rewards 1-8 exact', () => {
    const rewards = QUESTS.filter((q) => !q.subStep && q.id !== 'tavo-vardas-iveiktas').slice(0, 8)
      .map((q) => [q.reward.xp, q.reward.gold, q.reward.item]);
    expect(rewards).toEqual([
      [20, 10, ''], [30, 20, ''], [40, 25, ''], [60, 40, 'hood'],
      [70, 50, ''], [90, 60, 'elixir2'], [130, 90, 'key'], [200, 150, 'rare'],
    ]);
  });
});
describe('quests 1-8 full Shoketh playthrough', () => {
  it('Taroth->Orume->Dulkan->Shoilk->houses->lanterns->Kethzi->sap->Kethtar->Orunash, claim each', () => {
    let state: QuestState = { stage: 0, kills: 0, progress: 0, claimed: [], pending: [] };
    let gold = 0; let xp = 0; const items: string[] = [];
    const claimTop = (): void => {
      const top = questQueue(state.stage, state.progress, state.pending)[0];
      expect(top?.status).toBe('completed');
      const result = claimQuest(state.pending, state.claimed, top?.quest.id ?? '');
      expect(result.reward).not.toBeNull();
      gold += result.reward?.gold ?? 0; xp += result.reward?.xp ?? 0;
      if (result.reward?.item) items.push(result.reward.item);
      state = { ...state, pending: result.pending, claimed: result.claimed };
      // double claim pays nothing
      expect(claimQuest(state.pending, state.claimed, top?.quest.id ?? '').reward).toBeNull();
    };
    const ev = (type: 'talk' | 'kill' | 'interact' | 'collect', target: string, amount = 1): void => {
      state = recordQuestEvent(state, type, target, amount);
    };
    ev('kill', 'shoilk'); // before quest: does not count
    expect(state.progress).toBe(0);
    ev('talk', 'Orume'); expect(state.stage).toBe(0);
    ev('talk', 'Taroth'); expect(QUESTS[state.stage]?.label).toBe('Pakalbėk su Orume');
    ev('talk', 'Orume'); claimTop();
    ev('talk', 'Dulkan');
    for (let i = 0; i < 3; i += 1) ev('kill', 'shoilk');
    claimTop();
    for (let i = 0; i < 3; i += 1) ev('interact', 'namas');
    claimTop();
    for (let i = 0; i < 3; i += 1) ev('interact', 'žibintas');
    claimTop();
    for (let i = 0; i < 6; i += 1) ev('kill', 'kethzi');
    claimTop();
    ev('collect', 'sakai', 3); expect(state.progress).toBe(3);
    ev('collect', 'sakai', 5); claimTop();
    ev('kill', 'orunash'); expect(QUESTS[state.stage]?.id).toBe('misko-sargas'); // boss early does not count
    ev('kill', 'kethtar'); claimTop();
    ev('kill', 'orunash'); claimTop();
    // Stage 10 was the old finished-Shoketh placeholder; it is quest 9 now.
    expect(state.stage).toBe(10);
    expect(state.stage).toBeLessThan(QUEST_DONE_STAGE);
    expect(QUESTS[state.stage]?.id).toBe('kuo-maitinasi-sviesa');
    expect(questQueue(state.stage, state.progress, state.pending)[0]?.quest.id).toBe('kuo-maitinasi-sviesa');
    expect([gold, xp]).toEqual([445, 640]);
    expect(items).toEqual(['hood', 'elixir2', 'key', 'rare']);
    expect(state.claimed).toHaveLength(8);
  });
  it('level gate label and side hint', () => {
    const quest = QUESTS.find((q) => q.id === 'pirma-kibirkstis')!;
    expect(questBarLabel(quest, 0, 3)).toContain('Pasiek 5 lygį');
    expect(questBarLabel(quest, 0, 5)).not.toContain('Pasiek');
    expect(sideQuestHint(3)).toContain('Įkaitęs priekalas');
  });
  it('old stuck first-location saves migrate into quests 1-8 with owed rewards', () => {
    const done = migrateQuestSave(5, 3, '[]', '[]');
    expect(QUESTS[done.stage]?.id).toBe('tuscios-lovos');
    expect(done.pending).toContain('bevardis');
    expect(done.pending).toContain('pirmas-plienas');
    expect(questQueue(done.stage, done.progress, done.pending)[0]?.status).toBe('completed');
    const mid = migrateQuestSave(3, 2, '["bevardis-taroth","bevardis-orume","pirmas-ginklas-dulkan"]', '[]');
    expect(QUESTS[mid.stage]?.id).toBe('pirmas-plienas');
    expect(mid.progress).toBe(2);
    const claimedAll = migrateQuestSave(5, 3, '["bevardis-orume","pirmas-ginklas-shoilk"]', '[]');
    expect(claimedAll.pending).toEqual([]);
    expect(QUESTS[claimedAll.stage]?.id).toBe('tuscios-lovos');
    const fresh = migrateQuestSave(0, 0, null, null);
    expect(fresh).toMatchObject({ stage: 0, progress: 0, pending: [] });
    // new-version save round-trips progress
    const v2 = migrateQuestSave(6, 0, '["bevardis","pirmas-plienas","tuscios-lovos","dinge-medkirciai"]', '[]', 2, '4');
    expect(QUESTS[v2.stage]?.id).toBe('ragai-tarp-saku');
    expect(v2.progress).toBe(4);
  });
});
import { ENEMIES, MOB_PLACEMENTS, kethilkAction, kethumSplit, mobLevelAt, dulilkDamage, mobStats, oruilkBlastHits, oruilkShouldFuse, pineconeHits, xpForKill } from '../src/data/enemies';
describe('mobs: all six Shoketh kinds mixed, zone levels, Marius stats', () => {
  it('mixed placements of 3 kinds, Shoilk at gates, levels 1-5 by x', () => {
    expect(MOB_PLACEMENTS.length).toBeGreaterThanOrEqual(16);
    expect(new Set(MOB_PLACEMENTS.map(([k]) => k))).toEqual(new Set(['shoilk', 'kethilk', 'oruilk', 'kethum', 'kethzi', 'kethgra']));
    expect(MOB_PLACEMENTS[0]?.[0]).toBe('shoilk');
    expect(MOB_PLACEMENTS.filter(([k]) => k === 'shoilk').length).toBeGreaterThanOrEqual(3);
    for (let i = 2; i < MOB_PLACEMENTS.length; i += 1) {
      const trio = [MOB_PLACEMENTS[i - 2]?.[0], MOB_PLACEMENTS[i - 1]?.[0], MOB_PLACEMENTS[i]?.[0]];
      expect(new Set(trio).size).toBeGreaterThanOrEqual(2); // never 3 identical in a row
    }
    expect(MOB_PLACEMENTS.every(([, x]) => x > 1000)).toBe(true);
    expect([mobLevelAt(1200), mobLevelAt(1800), mobLevelAt(2400), mobLevelAt(2900), mobLevelAt(3500)])
      .toEqual([1, 2, 3, 4, 5]);
  });
  it('base 75 HP / 9 damage, normal mob 4-6 hero hits with multipliers and 1.18/1.12 growth', () => {
    expect(mobStats('shoilk', 1200)).toMatchObject({ level: 1, maxHp: 60, damage: 7 });
    expect(mobStats('kethzi', 1200)).toMatchObject({ level: 1, maxHp: 75, damage: 10 });
    expect(mobStats('kethgra', 1200)).toMatchObject({ level: 1, maxHp: 188, damage: 14 });
    expect(mobStats('kethzi', 3500).maxHp).toBe(Math.round(75 * 1.18 ** 4));
    expect(mobStats('kethgra', 3500).damage).toBe(Math.round(9 * 1.6 * 1.12 ** 4));
    expect(mobStats('kethilk', 1200)).toMatchObject({ level: 1, maxHp: 45, damage: 7, behaviour: 'pinecone', drop: 'kankorėžis' });
    expect(mobStats('oruilk', 1200)).toMatchObject({ level: 1, maxHp: 30, damage: 14, behaviour: 'explode', drop: 'žiežirba' });
    expect(mobStats('kethum', 1200)).toMatchObject({ level: 1, maxHp: 90, damage: 6, behaviour: 'split', drop: 'sakai' });
    // Hero hits ~18 at level 1 (11 base + 7 weapon): normal mobs take 4-6.
    for (const kind of ['shoilk', 'kethum', 'kethzi'] as const) {
      const hits = Math.ceil(mobStats(kind, 1200).maxHp / 18);
      expect(hits).toBeGreaterThanOrEqual(4);
      expect(hits).toBeLessThanOrEqual(6);
    }
    expect(ENEMIES.kethgra.height).toBeGreaterThan(ENEMIES.kethzi.height);
    expect(ENEMIES.kethzi.speed).toBeGreaterThan(ENEMIES.kethgra.speed);
  });
  it('behaviours: pinecone range, explode fuse/blast, split into two small', () => {
    expect(kethilkAction(300)).toBe('approach');
    expect(kethilkAction(200)).toBe('throw');
    expect(kethilkAction(-200)).toBe('throw');
    expect(kethilkAction(80)).toBe('retreat');
    expect(pineconeHits(1000, 1030)).toBe(true);
    expect(pineconeHits(1000, 1100)).toBe(false);
    expect(oruilkShouldFuse(44)).toBe(true);
    expect(oruilkShouldFuse(60)).toBe(false);
    expect(oruilkBlastHits(80)).toBe(true);
    expect(oruilkBlastHits(120)).toBe(false);
    const children = kethumSplit(36);
    expect(children).toHaveLength(2);
    expect(children[0]).toMatchObject({ hp: 14, scale: 0.6 });
    expect(children[0]!.offsetX).toBeLessThan(0);
    expect(children[1]!.offsetX).toBeGreaterThan(0);
  });
  it('xp 6 + 4*level, 25% when 4+ levels weaker', () => {
    expect(xpForKill(1, 1)).toBe(10);
    expect(xpForKill(5, 5)).toBe(26);
    expect(xpForKill(1, 4)).toBe(10);
    expect(xpForKill(1, 5)).toBe(2);
  });
});

describe('dulilk shell', () => {
  it('full damage from every side, just more HP', () => {
    expect(dulilkDamage(40, 110, 100, 1)).toBe(40);
    expect(dulilkDamage(40, 90, 100, -1)).toBe(40);
    expect(ENEMIES.dulilk.hpMult).toBe(2);
  });
});
