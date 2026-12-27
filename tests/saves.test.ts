import { describe, expect, it } from 'vitest';
import {
  QUESTS, claimQuest, migrateQuestSave, parseQuestItems, questQueue,
  reconcileQuestInteractProgress, recordQuestEvent, repairQuestState,
} from '../src/data/quests';
import type { QuestState } from '../src/data/quests';
import { createPlayer } from '../src/game/logic';
import { replacePlayer } from '../src/game/session';
import { writeSaveEntries } from '../src/game/reset';
import { gainStepAXp, parseStepAState } from '../src/game/step-a';

const stageOf = (id: string): number => QUESTS.findIndex((quest) => quest.id === id);

describe('quest save repair', () => {
  it('total-1 interact progress saved without the stage still completes', () => {
    // varpo-liezuvis is a single interact point; once done it stays hidden,
    // so dropping progress 1 would softlock quest 18.
    const stage = stageOf('varpas-be-garso');
    const repaired = repairQuestState(stage, 1, [], []);
    expect(repaired.stage).toBe(stage + 1);
    expect(repaired.pending).toContain('varpas-be-garso');
    const migrated = migrateQuestSave(stage, 0, '[]', '[]', 2, '1');
    expect(migrated.stage).toBe(stage + 1);
  });

  it('rewardless pending subSteps never block the quest bar', () => {
    const repaired = repairQuestState(1, 0, [], ['bevardis-taroth', 'bevardis']);
    expect(repaired.pending).toEqual(['bevardis']);
    expect(questQueue(1, 0, ['bevardis-taroth', 'bevardis', 'bevardis'])
      .map((entry) => entry.quest.id)).toEqual(['bevardis']);
    const claimed = claimQuest(['bevardis-taroth'], [], 'bevardis-taroth');
    expect(claimed.reward).toBeNull();
    expect(claimed.pending).toEqual([]);
  });

  it('unknown claimed/pending ids round-trip, retired placeholder drops', () => {
    const repaired = repairQuestState(10, 0, ['future-quest', 'shoketh-iveiktas'], ['future-pending']);
    expect(repaired.claimed).toContain('future-quest');
    expect(repaired.claimed).not.toContain('shoketh-iveiktas');
    expect(repaired.pending).toContain('future-pending');
  });

  it('negative or NaN event amounts never reduce progress', () => {
    const state: QuestState = { stage: stageOf('pirmas-plienas'), kills: 2, progress: 2, claimed: [], pending: [] };
    expect(recordQuestEvent(state, 'kill', 'shoilk', -5).progress).toBe(2);
    expect(recordQuestEvent(state, 'kill', 'shoilk', Number.NaN).progress).toBe(2);
    expect(recordQuestEvent(state, 'kill', 'shoilk', 1).stage).toBe(state.stage + 1);
  });
});

describe('quest items save blob', () => {
  it('corrupt blobs reset every field, including doneInteracts', () => {
    for (const raw of [null, 'not json', 'null', '[1,2]', '"x"']) {
      expect(parseQuestItems(raw)).toEqual({
        elixirCount: 0, sapCount: 0, waitingItems: [], questItems: {},
        inspectedHouses: [], foundLanterns: [], doneInteracts: [],
      });
    }
  });

  it('sanitizes counts and dedupes points', () => {
    const parsed = parseQuestItems(JSON.stringify({
      elixir: 2.9, sap: -3, waiting: ['epic', 'epic', 4, ''],
      extra: { key: 1, rare: 0, bogus: 'x' },
      houses: [240, 240, Number.NaN, '600'], lanterns: [1520],
      done: ['namas:240', 'namas:240', 'kristalas:4950'],
    }));
    expect(parsed.elixirCount).toBe(2);
    expect(parsed.sapCount).toBe(0);
    expect(parsed.waitingItems).toEqual(['epic', 'epic']);
    expect(parsed.questItems).toEqual({ key: 1 });
    expect(parsed.inspectedHouses).toEqual([240]);
    expect(parsed.doneInteracts).toEqual(['namas:240', 'kristalas:4950']);
  });

  it('reconciles done interact points into quest progress', () => {
    const houses: QuestState = { stage: stageOf('tuscios-lovos'), kills: 0, progress: 0, claimed: [], pending: [] };
    const partial = reconcileQuestInteractProgress(houses, ['namas:240', 'namas:600', 'namas:600']);
    expect(partial.progress).toBe(2);
    expect(partial.stage).toBe(houses.stage);
    const done = reconcileQuestInteractProgress(houses, ['namas:240', 'namas:600', 'namas:920']);
    expect(done.stage).toBe(houses.stage + 1);
    expect(done.pending).toContain('tuscios-lovos');
    // Non-interact quests are untouched by done points.
    const kill: QuestState = { stage: stageOf('pirmas-plienas'), kills: 1, progress: 1, claimed: [], pending: [] };
    expect(reconcileQuestInteractProgress(kill, ['namas:240']).progress).toBe(1);
  });
});

describe('save writing and session timing', () => {
  it('one failing key neither throws nor skips the rest', () => {
    const written: string[] = [];
    const storage = {
      setItem: (key: string): void => {
        if (key === 'bad') throw new Error('quota');
        written.push(key);
      },
    };
    expect(writeSaveEntries(storage, [['a', '1'], ['bad', '2'], ['c', '3']])).toEqual(['bad']);
    expect(written).toEqual(['a', 'c']);
  });

  it('replacePlayer computes offline rewards against the injected now', () => {
    const now = 1_000_000_000_000;
    const player = createPlayer(240);
    player.lastSeenAt = now - 600_000;
    const session = replacePlayer(player, now);
    expect(session.pendingOffline?.status).toBe('ready');
    expect(session.pendingOffline?.elapsedMs).toBe(600_000);
  });

  it('step-a save xp covering the next level levels up on load', () => {
    const parsed = parseStepAState(JSON.stringify({ level: 1, xp: 40, gold: 5 }));
    expect(parsed.level).toBe(2);
    expect(parsed.xp).toBe(0);
    expect(parsed.gold).toBe(5);
    const state = parseStepAState(null);
    expect(gainStepAXp(state, Number.NaN)).toBe(0);
    expect(state.xp).toBe(0);
  });
});
