import { describe, expect, it } from 'vitest';
import { ALL_MOB_PLACEMENTS, ENEMIES, MOB_PLACEMENTS, ZONE_PLACEMENTS, mobLevelAt, mobStats } from '../src/data/enemies';
import type { EnemyKind } from '../src/data/enemies';
import { FLOW_ENEMIES } from '../src/data/flow/enemies';
import {
  CHAPTER_TWO_STAGE, QUESTS, QUEST_DONE_STAGE, ZONE_GATE_STAGES, claimQuest, migrateQuestSave,
  questQueue, recordQuestEvent, zoneUnlocked,
} from '../src/data/quests';
import type { QuestEventType, QuestState } from '../src/data/quests';

describe('zone enemies: Umdul, Nashum, Veinash', () => {
  it('all 32 kinds exist with flow multipliers/drops and sensible heights', () => {
    expect(Object.keys(ENEMIES)).toHaveLength(37);
    for (const flow of FLOW_ENEMIES) {
      const def = ENEMIES[flow.id as EnemyKind];
      expect(def, flow.id).toBeDefined();
      expect(def.name).toBe(flow.name);
      if (flow.hpMult !== null) expect(def.hpMult).toBe(flow.hpMult);
      if (flow.damageMult !== null) expect(def.damageMult).toBe(flow.damageMult);
      if (flow.drop !== null) expect(def.drop).toBe(flow.drop);
      if (flow.kind === 'mini-boss') expect(def.height).toBe(85);
      else if (flow.kind === 'boss') { expect(def.height).toBeGreaterThanOrEqual(130); expect(def.height).toBeLessThanOrEqual(145); }
      else { expect(def.height).toBeGreaterThanOrEqual(20); expect(def.height).toBeLessThanOrEqual(80); }
      expect(['melee', 'pinecone', 'explode', 'split', 'boss']).toContain(def.behaviour);
    }
    // Ranged kinds reuse pinecone for now; Nashgra splits.
    for (const kind of ['orudul', 'dultar', 'tarnash'] as const) expect(ENEMIES[kind].behaviour).toBe('pinecone');
    expect(ENEMIES.nashgra.behaviour).toBe('split');
  });
  it('mini/boss fixed levels 8/10, 13/15, 18/20 regardless of x', () => {
    const fixed: [EnemyKind, number][] = [
      ['dulzigra', 8], ['gradul', 10], ['umgra', 13],
      ['nashvei', 15], ['oruzi', 18], ['shovei', 20],
    ];
    for (const [kind, level] of fixed) {
      expect(ENEMIES[kind].fixedLevel).toBe(level);
      expect(ENEMIES[kind].behaviour).toBe('boss');
      expect(mobStats(kind, 1200).level).toBe(level);
    }
  });
  it('mobLevelAt: Shoketh unchanged, then 5-10 / 10-15 / 15-20 by zone x', () => {
    expect([mobLevelAt(1200), mobLevelAt(1800), mobLevelAt(2400), mobLevelAt(2900), mobLevelAt(4599)])
      .toEqual([1, 2, 3, 4, 5]);
    expect([mobLevelAt(4600), mobLevelAt(5199), mobLevelAt(5200), mobLevelAt(7600), mobLevelAt(8199)])
      .toEqual([5, 5, 6, 10, 10]);
    expect([mobLevelAt(8200), mobLevelAt(8799), mobLevelAt(8800), mobLevelAt(11200), mobLevelAt(11799)])
      .toEqual([10, 10, 11, 15, 15]);
    expect([mobLevelAt(11800), mobLevelAt(12399), mobLevelAt(12400), mobLevelAt(14800), mobLevelAt(15399)])
      .toEqual([15, 15, 16, 20, 20]);
    expect([mobLevelAt(16700), mobLevelAt(18130), mobLevelAt(99999)]).toEqual([20, 22, 25]);
  });
  it('mixed placements per zone with quest counts and bosses near zone ends', () => {
    const count = (zone: keyof typeof ZONE_PLACEMENTS, kind: EnemyKind): number =>
      ZONE_PLACEMENTS[zone].filter(([k]) => k === kind).length;
    expect(count('umdul', 'dultar')).toBeGreaterThanOrEqual(8);
    expect(count('nashum', 'umtar')).toBeGreaterThanOrEqual(10);
    expect(count('nashum', 'nashoru')).toBeGreaterThanOrEqual(8);
    expect(count('veinash', 'shotar')).toBeGreaterThanOrEqual(5);
    expect(count('veinash', 'tarnash')).toBeGreaterThanOrEqual(5);
    const at = (zone: keyof typeof ZONE_PLACEMENTS, kind: EnemyKind): number | undefined =>
      ZONE_PLACEMENTS[zone].find(([k]) => k === kind)?.[1];
    expect(at('umdul', 'dulzigra')).toBe(7600);
    expect(at('umdul', 'gradul')).toBe(8000);
    expect(at('nashum', 'umgra')).toBe(11200);
    expect(at('nashum', 'nashvei')).toBe(11600);
    expect(at('veinash', 'oruzi')).toBe(14600);
    expect(at('veinash', 'shovei')).toBe(15100);
    for (const placements of [ZONE_PLACEMENTS.umdul, ZONE_PLACEMENTS.nashum, ZONE_PLACEMENTS.veinash]) {
      expect(new Set(placements.map(([k]) => k)).size).toBe(8); // every zone kind placed
      for (let i = 1; i < placements.length; i += 1) {
        expect(placements[i]![0]).not.toBe(placements[i - 1]![0]); // no identical neighbours
        expect(placements[i]![1]).toBeGreaterThan(placements[i - 1]![1]);
      }
    }
    expect(ZONE_PLACEMENTS.umdul.every(([, x]) => x >= 4600 && x < 8200)).toBe(true);
    expect(ZONE_PLACEMENTS.nashum.every(([, x]) => x >= 8200 && x < 11800)).toBe(true);
    expect(ZONE_PLACEMENTS.veinash.every(([, x]) => x >= 11800)).toBe(true);
    expect(ALL_MOB_PLACEMENTS).toHaveLength(
      MOB_PLACEMENTS.length + ZONE_PLACEMENTS.umdul.length
      + ZONE_PLACEMENTS.nashum.length + ZONE_PLACEMENTS.veinash.length + ZONE_PLACEMENTS.renum.length);
  });
});

describe('quests 9-27', () => {
  it('stages 0-9 preserved, stage 10 is quest 9, main numbers run 1-27', () => {
    expect(QUESTS.slice(0, 10).map((q) => q.id)).toEqual([
      'bevardis-taroth', 'bevardis', 'pirmas-plienas-dulkan', 'pirmas-plienas',
      'tuscios-lovos', 'dinge-medkirciai', 'ragai-tarp-saku', 'gyvi-sakai',
      'misko-sargas', 'pirma-kibirkstis',
    ]);
    expect(QUESTS[10]?.id).toBe('kuo-maitinasi-sviesa');
    expect(QUESTS.filter((q) => !q.subStep && q.target !== '').map((q) => q.n))
      .toEqual(Array.from({ length: 32 }, (_, i) => i + 1));
    expect(QUESTS[QUEST_DONE_STAGE]?.id).toBe('skyrius-2-tesinys');
    expect(QUESTS[QUEST_DONE_STAGE]?.label).toContain('tęsinys kuriamas');
  });
  it('flow rewards/items for quests 9-27 exact, subSteps rewardless', () => {
    const main = QUESTS.filter((q) => q.n >= 9 && q.n <= 27 && !q.subStep);
    expect(main.map((q) => [q.reward.xp, q.reward.gold, q.reward.item])).toEqual([
      [150, 120, ''], [180, 140, 'armor'], [220, 160, ''], [280, 220, 'boots'],
      [270, 200, ''], [450, 350, 'epic'], [200, 0, ''], [450, 300, ''],
      [600, 380, ''], [650, 420, 'ring'], [800, 550, 'amulet'], [700, 480, ''],
      [1400, 900, 'epic'], [900, 600, ''], [1200, 700, ''], [1200, 800, ''],
      [1700, 1100, 'legendary'], [1200, 900, ''], [1500, 2000, ''],
    ]);
    for (const sub of QUESTS.filter((q) => q.subStep && q.n >= 9)) {
      expect(sub.reward).toEqual({ gold: 0, xp: 0, item: '' });
    }
  });
  it('object objectives use interact with the exact scene targets', () => {
    const byId = (id: string) => QUESTS.find((q) => q.id === id)!;
    const objects: [string, string, number][] = [
      ['kuo-maitinasi-sviesa', 'kristalas', 6],
      ['balsai-sachtoje', 'keltuvas', 3],
      ['skestanti-sachta', 'sklende', 4],
      ['kelias-per-pelke', 'tiltas', 3],
      ['skenduoliu-giesme', 'giesmės dalis', 4],
      ['varpas-be-garso', 'varpo-liezuvis', 1],
      ['apverstas-miestas', 'keliones-plokste', 1],
      ['keturi-prisiminimai', 'prisiminimas', 4],
      ['sviesos-rijikas-fakelai', 'fakelas', 5],
      ['lempos-kambarys', 'sargo-zenklas', 3],
    ];
    for (const [id, target, total] of objects) {
      expect(byId(id)).toMatchObject({ event: 'interact', target, total });
    }
    // Multi-target splits: kill/interact subStep first, then the main entry.
    expect(byId('varpas-be-garso-umtar')).toMatchObject({ event: 'kill', target: 'umtar', total: 10, subStep: true });
    expect(byId('sargu-eile-shotar')).toMatchObject({ event: 'kill', target: 'shotar', total: 5, subStep: true });
    expect(byId('sargu-eile')).toMatchObject({ event: 'kill', target: 'tarnash', total: 5 });
    expect(byId('sviesos-rijikas')).toMatchObject({ event: 'kill', target: 'oruzi', total: 1 });
    expect(byId('tavo-vardas-shovei')).toMatchObject({ event: 'kill', target: 'shovei', total: 1, subStep: true });
  });
  it('zone gate stages open after each boss quest', () => {
    expect(ZONE_GATE_STAGES).toEqual({ umdul: 10, nashum: 16, veinash: 24 });
    expect(zoneUnlocked('umdul', 9)).toBe(false);
    expect(zoneUnlocked('umdul', 10)).toBe(true);
    expect(zoneUnlocked('nashum', 15)).toBe(false);
    expect(zoneUnlocked('nashum', 16)).toBe(true);
    expect(zoneUnlocked('veinash', 23)).toBe(false);
    expect(zoneUnlocked('veinash', 24)).toBe(true);
  });
  it('finished-Shoketh save (old stage 10 placeholder) migrates to quest 9', () => {
    const claimed = JSON.stringify([
      'bevardis', 'pirmas-plienas', 'tuscios-lovos', 'dinge-medkirciai',
      'ragai-tarp-saku', 'gyvi-sakai', 'misko-sargas', 'pirma-kibirkstis',
      'shoketh-iveiktas',
    ]);
    const migrated = migrateQuestSave(10, 0, claimed, '[]', 2, '0');
    expect(migrated.stage).toBe(10);
    expect(QUESTS[migrated.stage]?.id).toBe('kuo-maitinasi-sviesa');
    expect(migrated.claimed).not.toContain('shoketh-iveiktas');
    expect(migrated.pending).toEqual([]);
  });
  it('full playthrough quests 9-27 claims every reward and reaches the ending', () => {
    let state: QuestState = {
      stage: 10, kills: 0, progress: 0, pending: [],
      claimed: ['bevardis', 'pirmas-plienas', 'tuscios-lovos', 'dinge-medkirciai',
        'ragai-tarp-saku', 'gyvi-sakai', 'misko-sargas', 'pirma-kibirkstis'],
    };
    const items: string[] = [];
    const ev = (type: QuestEventType, target: string, count = 1): void => {
      for (let i = 0; i < count; i += 1) state = recordQuestEvent(state, type, target);
      for (const id of [...state.pending]) {
        const result = claimQuest(state.pending, state.claimed, id);
        if (result.reward?.item) items.push(result.reward.item);
        state = { ...state, pending: result.pending, claimed: result.claimed };
      }
    };
    ev('interact', 'kristalas', 6);
    ev('kill', 'dultar', 8);
    ev('interact', 'keltuvas', 3);
    ev('kill', 'dulzigra');
    ev('interact', 'sklende', 4);
    ev('kill', 'gradul');
    ev('talk', 'Taroth');
    ev('interact', 'tiltas', 3);
    ev('interact', 'giesmės dalis', 4);
    ev('interact', 'varpo-liezuvis'); // before Umtar kills: does not count
    expect(QUESTS[state.stage]?.id).toBe('varpas-be-garso-umtar');
    ev('kill', 'umtar', 10);
    ev('interact', 'varpo-liezuvis');
    ev('kill', 'umgra');
    ev('kill', 'nashoru', 8);
    ev('kill', 'nashvei');
    ev('interact', 'keliones-plokste');
    ev('interact', 'prisiminimas', 4);
    ev('kill', 'shotar', 5);
    ev('kill', 'tarnash', 5);
    ev('kill', 'oruzi'); // before torches: does not count
    expect(QUESTS[state.stage]?.id).toBe('sviesos-rijikas-fakelai');
    ev('interact', 'fakelas', 5);
    ev('kill', 'oruzi');
    ev('interact', 'sargo-zenklas', 3);
    ev('talk', 'Taroth'); // before Shovei: does not count
    expect(QUESTS[state.stage]?.id).toBe('tavo-vardas-shovei');
    ev('kill', 'shovei');
    ev('talk', 'Taroth');
    expect(state.stage).toBe(CHAPTER_TWO_STAGE);
    expect(questQueue(state.stage, state.progress, state.pending).map((entry) => entry.quest.id)).toEqual(['du-tie-patys']);
    expect(state.claimed).toHaveLength(27); // 8 Shoketh + 19 quests 9-27
    expect(items).toEqual(['armor', 'boots', 'epic', 'ring', 'amulet', 'epic', 'legendary']);
  });
});
