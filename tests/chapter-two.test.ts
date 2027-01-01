import { describe, expect, it } from 'vitest';
import {
  CHAPTER_TWO_STAGE, NAME_STAGE, QUESTS, QUEST_DONE_STAGE, questStageOf, VEIKAI_STAGE, migrateQuestSave, recordQuestEvent,
} from '../src/data/quests';
import type { QuestEventType, QuestState } from '../src/data/quests';
import { NPCS, QUEST_DIALOGUES, dialogueLine, npcPresent } from '../src/data/dialogues';
import { ZONE_PLACEMENTS, mobStats } from '../src/data/enemies';
import { LOCATIONS, bossLocationFor, bossLocationStatus, locationById, walkStatus } from '../src/game/locations';

const progress = (questStage: number, defeatedBosses: string[] = []) => ({ questStage, level: 22, defeatedBosses });

describe('chapter two', () => {
  it('a finished chapter one save continues at the stranger', () => {
    expect(NAME_STAGE + 1).toBe(CHAPTER_TWO_STAGE);
    expect(migrateQuestSave(33, 0, '["tavo-vardas"]', '[]', 2, '0').stage).toBe(CHAPTER_TWO_STAGE);
  });
  it('quests run from the gate to Tarren', () => {
    let state: QuestState = { stage: CHAPTER_TWO_STAGE, kills: 0, progress: 0, claimed: [], pending: [] };
    const ev = (event: QuestEventType, target: string, amount = 1): void => { state = recordQuestEvent(state, event, target, amount); };
    ev('talk', 'Bendravardis');
    expect(state.stage).toBe(VEIKAI_STAGE);
    ev('talk', 'Tarkai'); ev('kill', 'umrenzi', 10); ev('interact', 'kriaukle', 4); ev('kill', 'saltar', 6);
    expect(bossLocationStatus(bossLocationFor('tarren')!, progress(state.stage)).unlocked).toBe(true);
    ev('kill', 'tarren');
    expect(state.stage).toBe(QUEST_DONE_STAGE);
  });
  it('Veikai is reached only by ship and Renum only after Tarkai', () => {
    expect(walkStatus(locationById('veikai')!, progress(QUEST_DONE_STAGE, ['shovei'])).open).toBe(false);
    expect(walkStatus(locationById('renum-1')!, progress(VEIKAI_STAGE)).open).toBe(false);
    expect(walkStatus(locationById('renum-1')!, progress(VEIKAI_STAGE + 1)).open).toBe(true);
  });
  it('required stages match the quests they name', () => {
    expect(locationById('veikai')?.requiredStage).toBe(VEIKAI_STAGE);
    expect(QUESTS[locationById('renum-1')!.requiredStage]?.id).toBe('jura-kuri-isejo');
    expect(QUESTS[bossLocationFor('tarren')!.requiredStage]?.id).toBe('paskutinis-signalas');
  });
  it('people stand inside their town and quest givers are there on time', () => {
    const veikai = LOCATIONS.find((entry) => entry.id === 'veikai')!;
    const shore = locationById('renum-1')!;
    for (const npc of NPCS) expect(npc.name === 'Veitar' ? npc.x > shore.fromX && npc.x < shore.toX : npc.x < 1100 || (npc.x > veikai.fromX && npc.x < veikai.toX), npc.name).toBe(true);
    QUESTS.forEach((quest, stage) => {
      if (quest.event !== 'talk' || !quest.target) return;
      expect(NPCS.some((npc) => npc.name === quest.target && npcPresent(npc, stage)), quest.id).toBe(true);
    });
    for (let stage = 0; stage <= QUEST_DONE_STAGE; stage += 1) {
      expect(NPCS.filter((npc) => npc.name === 'Ziveth' && npcPresent(npc, stage))).toHaveLength(stage >= questStageOf('apverstas-miestas') ? 1 : 0);
    }
  });
  it('dialogue lines carry the speaker and the chosen name', () => {
    expect(dialogueLine('Tu|{VARDAS}.', 'Tarkai', 'Marius')).toEqual({ speaker: 'Tu', text: 'Marius.' });
    expect(dialogueLine('Sveikas.', 'Tarkai', 'Marius')).toEqual({ speaker: 'Tarkai', text: 'Sveikas.' });
    expect(QUEST_DIALOGUES[`${CHAPTER_TWO_STAGE}:Bendravardis`]?.length).toBeGreaterThan(3);
  });
  it('enough quest enemies are placed and late growth stays gentle', () => {
    const count = (kind: string): number => ZONE_PLACEMENTS.renum.filter(([placed]) => placed === kind).length;
    expect(count('umrenzi')).toBeGreaterThanOrEqual(10);
    expect(count('saltar')).toBeGreaterThanOrEqual(6);
    expect(mobStats('saltar', 18130).maxHp / mobStats('saltar', 16700).maxHp).toBeCloseTo(1.21, 1);
  });
});
