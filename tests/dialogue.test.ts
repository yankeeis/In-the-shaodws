import { describe, expect, it } from 'vitest';
import { TALK_RANGE_PX, autoQuestAction, canTalkToNpc, nearestTalkNpc } from '../src/game/dialogue';
import { resolveContextAction } from '../src/game/mining';
import { QUESTS } from '../src/data/quests';
import { DIALOGUES, QUEST_DIALOGUES, dialogueLinesFor } from '../src/data/dialogues';

// Orutar NPC positions from src/data/dialogues.ts.
const ORUME = { name: 'Orume', x: 520 };
const DULKAN = { name: 'Dulkan', x: 740 };
const NPCS = [ORUME, DULKAN];

describe('dialogue proximity', () => {
  it('talk range is about 70px', () => {
    expect(TALK_RANGE_PX).toBe(70);
    expect(canTalkToNpc(ORUME, ORUME.x + 70)).toBe(true);
    expect(canTalkToNpc(ORUME, ORUME.x - 70)).toBe(true);
    expect(canTalkToNpc(ORUME, ORUME.x + 71)).toBe(false);
    expect(canTalkToNpc(ORUME, ORUME.x - 71)).toBe(false);
  });

  it('standing between Orume and Dulkan opens no dialogue (Marius screenshot)', () => {
    const midway = (ORUME.x + DULKAN.x) / 2; // 630: 110px from each
    expect(nearestTalkNpc(NPCS, midway)).toBeNull();
    // Context button must not offer talk from there.
    expect(resolveContextAction(nearestTalkNpc(NPCS, midway) !== null, false, null)).toBe('attack');
  });

  it('only the NPC the hero stands next to can be talked to', () => {
    expect(nearestTalkNpc(NPCS, ORUME.x + 40)?.name).toBe('Orume');
    expect(nearestTalkNpc(NPCS, DULKAN.x - 40)?.name).toBe('Dulkan');
    expect(nearestTalkNpc(NPCS, ORUME.x)?.name).toBe('Orume');
  });
});

describe('auto never opens dialogue', () => {
  it('auto walks up to a quest NPC then waits for a manual press', () => {
    expect(autoQuestAction('talk', 300, ORUME.x)).toBe('move-right');
    expect(autoQuestAction('talk', 800, ORUME.x)).toBe('move-left');
    expect(autoQuestAction('talk', ORUME.x + 30, ORUME.x)).toBe('wait-manual-talk');
    expect(autoQuestAction('talk', ORUME.x, ORUME.x)).toBe('wait-manual-talk');
  });

  it('auto quest-object interaction is unchanged', () => {
    expect(autoQuestAction('interact', 300, 1000)).toBe('move-right');
    expect(autoQuestAction('interact', 980, 1000)).toBe('interact');
  });
});

describe('quest dialogue mapping', () => {
  it('every talk quest has quest-specific dialogue, not the intro fallback', () => {
    QUESTS.forEach((quest, stage) => {
      if (quest.event !== 'talk' || !quest.target) return;
      expect(QUEST_DIALOGUES[`${stage}:${quest.target}`], `${stage}:${quest.target}`).toBeDefined();
      expect(dialogueLinesFor(stage, quest.target)).not.toEqual(DIALOGUES[quest.target]);
    });
  });

  it('Taroth truth (stage 16) is not his first-meeting intro', () => {
    const lines = dialogueLinesFor(16, 'Taroth');
    expect(lines.join(' ')).toContain('pažinojau');
    expect(lines.join(' ')).toContain('Tiltus');
    expect(lines).not.toEqual(DIALOGUES['Taroth']);
  });
});
