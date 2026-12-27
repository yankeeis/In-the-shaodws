// Dialogue is a close-range interaction: the hero must stand right next to
// the person. 70 px is about one hero width on either side — close enough to
// read as "talking to them", far enough that passing between two NPCs in
// Orutar (Orume x520, Dulkan x740) never opens a dialogue from the middle.
export const TALK_RANGE_PX = 70;

export interface TalkNpc {
  readonly x: number;
}

export const canTalkToNpc = (npc: TalkNpc, heroX: number): boolean =>
  Math.abs(npc.x - heroX) <= TALK_RANGE_PX;

export const nearestTalkNpc = <T extends TalkNpc>(
  npcs: readonly T[],
  heroX: number,
): T | null => {
  let best: T | null = null;
  for (const npc of npcs) {
    if (!canTalkToNpc(npc, heroX)) continue;
    if (!best || Math.abs(npc.x - heroX) < Math.abs(best.x - heroX)) best = npc;
  }
  return best;
};

export type AutoQuestAction = 'move-left' | 'move-right' | 'interact' | 'wait-manual-talk';

// Auto may walk the hero up to a quest NPC, but it never opens the dialogue:
// talking is always a manual button press next to the person. Quest objects
// (interact) keep their previous auto behaviour.
export const autoQuestAction = (
  event: 'talk' | 'interact',
  heroX: number,
  targetX: number,
): AutoQuestAction => {
  const stopAt = event === 'talk' ? 56 : 64;
  if (Math.abs(targetX - heroX) > stopAt) return targetX > heroX ? 'move-right' : 'move-left';
  return event === 'talk' ? 'wait-manual-talk' : 'interact';
};
