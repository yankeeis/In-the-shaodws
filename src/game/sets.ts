import type { GearPiece, GearSlotId, GearState } from './gear';

export type SetKey = 'kethtar';

export interface GearSet {
  readonly name: string;
  readonly tier: number;
  readonly pieces: readonly { readonly slot: GearSlotId; readonly name: string }[];
  readonly bonuses: readonly [string, string];
}

export const GEAR_SETS: Record<SetKey, GearSet> = {
  kethtar: {
    name: 'Miško sargo setas',
    tier: 4,
    pieces: [
      { slot: 'hood', name: 'Miško sargo šalmas' },
      { slot: 'amulet', name: 'Miško sargo amuletas' },
      { slot: 'ring', name: 'Miško sargo žiedas' },
    ],
    bonuses: ['+60 gyvybių', 'Smūgis 10 % šansu apsvaigina priešą 1,5 sek. (bosą sulėtina)'],
  },
};

export const SET_HP_BONUS = 60;
export const SET_STUN_CHANCE = 0.1;
export const SET_STUN_MS = 1500;
export const SET_STUN_COOLDOWN_MS = 6000;
export const SET_DROP_CHANCE = 0.3;
export const SET_PITY_KILLS = 5;

const pieceId = (key: SetKey, slot: GearSlotId): string => `set-${key}-${slot}`;

export const isSetKey = (kind: string): kind is SetKey => kind in GEAR_SETS;

export const setPiecesWorn = (gear: GearState, key: SetKey): number =>
  GEAR_SETS[key].pieces.filter(({ slot }) => gear.equipped[slot] === pieceId(key, slot)).length;

export interface SetDrop {
  readonly piece: GearPiece | null;
  readonly misses: number;
}

export const rollSetDrop = (gear: GearState, key: SetKey, misses: number, bagFull: boolean, random: () => number = Math.random): SetDrop => {
  const set = GEAR_SETS[key];
  const missing = set.pieces.filter(({ slot }) => !gear.owned.some((piece) => piece.id === pieceId(key, slot)));
  if (missing.length === 0) return { piece: null, misses: 0 };
  const first = missing.length === set.pieces.length;
  const lucky = first || misses + 1 >= SET_PITY_KILLS || random() < SET_DROP_CHANCE;
  if (!lucky || bagFull) return { piece: null, misses: misses + 1 };
  const chosen = first ? missing[0] : missing[Math.floor(random() * missing.length)];
  if (!chosen) return { piece: null, misses };
  const piece: GearPiece = { id: pieceId(key, chosen.slot), slot: chosen.slot, tier: set.tier, upgrade: 0, name: chosen.name };
  gear.owned.push(piece);
  return { piece, misses: 0 };
};
