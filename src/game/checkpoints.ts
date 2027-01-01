import { NAME_STAGE, QUESTS, QUEST_SAVE_VERSION, questStageOf } from '../data/quests';
import { ENCOUNTER_BOSS_KINDS } from './boss-encounters';
import { GEAR_SLOTS, bestTierForLevel } from './gear';
import type { GearPiece } from './gear';
import { LOCATIONS, inferredDefeatedBosses } from './locations';
import { POWER_IDS, offerCount } from './name-letters';

const KEY = 'in-the-shadows-step-a-v1';

export interface Checkpoint {
  readonly id: string;
  readonly chapter: 1 | 2;
  readonly name: string;
  readonly quest: string;
  readonly level: number;
  readonly gold: number;
  readonly spawn: string;
  readonly spawnX?: number;
  readonly elixirs?: number;
  readonly soldAll?: boolean;
}
const at = (id: string, chapter: 1 | 2, name: string, quest: string, level: number, gold: number, spawn: string): Checkpoint =>
  ({ id, chapter, name, quest, level, gold, spawn });

export const CHAPTERS = [
  { chapter: 1, name: 'Bevardis' },
  { chapter: 2, name: 'Kitas tu' },
] as const;

export const CHECKPOINTS: readonly Checkpoint[] = [
  at('start', 1, 'Nuo pradžios', 'bevardis-taroth', 1, 0, 'orutar'),
  { ...at('orunash', 1, 'Prieš Orunash', 'pirma-kibirkstis', 5, 300, 'shoketh-3'), spawnX: 4180, elixirs: 3 },
  at('umdul', 1, 'Umdul kasykla', 'kuo-maitinasi-sviesa', 6, 600, 'umdul-1'),
  at('nashum', 1, 'Nashum pelkė', 'kelias-per-pelke', 11, 1500, 'nashum-1'),
  at('veinash', 1, 'Veinash miestas', 'keturi-prisiminimai', 16, 3000, 'veinash-1'),
  at('shovei', 1, 'Prieš Umbrakh', 'tavo-vardas-shovei', 20, 5000, 'veinash-3'),
  at('veikai', 2, 'Nuo pradžios', 'du-tie-patys', 21, 6000, 'orutar'),
  at('renum', 2, 'Renum jūra', 'jura-kuri-isejo', 21, 6000, 'renum-1'),
  at('tarren', 2, 'Prieš Tarren', 'paskutinis-signalas', 23, 8000, 'renum-2'),
  { ...at('veitar', 2, 'Prieš Veitar', 'paskutinis-signalas', 24, 8000, 'shoketh-1'), spawnX: 1520, soldAll: true },
];

export const needsName = (checkpoint: Checkpoint): boolean => questStageOf(checkpoint.quest) > NAME_STAGE;

export const checkpointEntries = (checkpoint: Checkpoint, heroName: string): readonly (readonly [string, string])[] => {
  const stage = questStageOf(checkpoint.quest);
  const { level } = checkpoint;
  if (stage <= 0) return [];
  const owned: GearPiece[] = GEAR_SLOTS.flatMap((slot) => {
    const tier = bestTierForLevel(slot, level);
    return tier > 0 ? [{ id: `${slot}-t${tier}`, slot, tier, upgrade: Math.min(5, Math.floor(level / 5)) }] : [];
  });
  const bosses = inferredDefeatedBosses(stage).filter((kind) => (ENCOUNTER_BOSS_KINDS as readonly string[]).includes(kind));
  const claimed = QUESTS.slice(0, stage).filter((quest) => quest.reward.gold > 0 || quest.reward.xp > 0 || quest.reward.item)
    .map((quest) => quest.id);
  return [
    [KEY, JSON.stringify({ level, xp: 0, gold: checkpoint.gold, wave: 1, loop: 1, kills: level * 30, bossKills: bosses.length })],
    [`${KEY}-ore`, String(level * 2)],
    [`${KEY}-quest`, String(stage)],
    [`${KEY}-qkills`, '0'],
    [`${KEY}-qprogress`, '0'],
    [`${KEY}-qv`, String(QUEST_SAVE_VERSION)],
    [`${KEY}-qclaimed`, JSON.stringify(claimed)],
    [`${KEY}-qpending`, '[]'],
    [`${KEY}-has-weapon`, '1'],
    [`${KEY}-qitems`, JSON.stringify({ elixir: checkpoint.elixirs ?? 10 })],
    [`${KEY}-gear`, JSON.stringify({ owned, equipped: Object.fromEntries(owned.map((piece) => [piece.slot, piece.id])) })],
    [`${KEY}-bosses`, JSON.stringify(bosses)],
    [`${KEY}-boss-rewards`, JSON.stringify(bosses)],
    [`${KEY}-reached`, JSON.stringify(LOCATIONS.filter((entry) => entry.requiredStage <= stage).map((entry) => entry.id))],
    [`${KEY}-spawn`, checkpoint.spawn],
    ...(checkpoint.spawnX ? [[`${KEY}-spawn-x`, String(checkpoint.spawnX)] as const] : []),
    ...(needsName(checkpoint) ? [[`${KEY}-hero-name`, heroName] as const] : []),
    ...(checkpoint.soldAll ? [
      [`${KEY}-letters`, JSON.stringify({ sold: POWER_IDS.slice(0, offerCount(heroName)), restored: [], spoken: [] })] as const,
      [`${KEY}-veitar`, 'found'] as const,
      [`${KEY}-shadow-heard`, '1'] as const,
    ] : []),
  ];
};

export const chapterOfStage = (stage: number): 1 | 2 => (stage > NAME_STAGE ? 2 : 1);
