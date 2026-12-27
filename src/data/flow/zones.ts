// Full game flow data (Marius, 2026-12-27). DATA ONLY: nothing here is wired
// into gameplay yet, and existing saves/gameplay files are untouched.
// Flow: city -> zone -> mini-boss -> boss -> spark to the Lamp -> city revives
// -> next zone. A zone unlocks only after the previous zone's boss falls.
export type ZoneId = 'orutar' | 'shoketh' | 'umdul' | 'nashum' | 'veinash';
export interface ZoneDef {
  id: ZoneId; name: string; subtitle: string;
  levelMin: number; levelMax: number;
  /** Main quest number whose boss kill unlocks this zone; null = open at start. */
  unlockedByMainQuest: number | null;
  miniBossId: string | null; bossId: string | null;
}
export const ZONES: readonly ZoneDef[] = [
  { id: 'orutar', name: 'Orutar', subtitle: 'miestas', levelMin: 1, levelMax: 20, unlockedByMainQuest: null, miniBossId: null, bossId: null },
  { id: 'shoketh', name: 'Shoketh', subtitle: 'šešėlių miškas', levelMin: 1, levelMax: 5, unlockedByMainQuest: null, miniBossId: 'kethtar', bossId: 'orunash' },
  { id: 'umdul', name: 'Umdul', subtitle: 'užlieta kasykla', levelMin: 5, levelMax: 10, unlockedByMainQuest: 8, miniBossId: 'dulzigra', bossId: 'gradul' },
  { id: 'nashum', name: 'Nashum', subtitle: 'mirusi pelkė', levelMin: 10, levelMax: 15, unlockedByMainQuest: 14, miniBossId: 'umgra', bossId: 'nashvei' },
  { id: 'veinash', name: 'Veinash', subtitle: 'apverstas miestas', levelMin: 15, levelMax: 20, unlockedByMainQuest: 21, miniBossId: 'oruzi', bossId: 'shovei' },
];
export const zoneById = (id: ZoneId): ZoneDef => ZONES.find((z) => z.id === id)!;
/** Zone order index for unlock comparisons (orutar/shoketh open from start). */
export const zoneOrder = (id: ZoneId): number => ZONES.findIndex((z) => z.id === id);
