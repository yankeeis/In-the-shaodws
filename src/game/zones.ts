import { balance } from './balance';
import type { BossId, EnemyType, ResourceType } from './balance';
import type { PlayerState } from './logic';
import { enemyPlacements, resourcePlacements } from './zone1';

export type ZoneId = 1 | 2 | 3;

export interface ZoneEnemyPlacement {
  readonly id: string;
  readonly type: EnemyType;
  readonly x: number;
}

export interface ZoneResourcePlacement {
  readonly id: string;
  readonly type: ResourceType;
  readonly x: number;
}

export interface ZoneLayer {
  readonly imageKey: string;
  readonly parallax: number;
  readonly sourceHeight: number;
}

export interface ZoneDef {
  readonly id: ZoneId;
  readonly width: number;
  readonly skyTop: number;
  readonly skyBottom: number;
  readonly ground: number;
  readonly groundLine: number;
  readonly layers: readonly ZoneLayer[];
  readonly enemies: readonly ZoneEnemyPlacement[];
  readonly resources: readonly ZoneResourcePlacement[];
  readonly torches: readonly number[];
  readonly bossId: BossId;
  readonly enemyTypes: readonly EnemyType[];
}

const layer = (imageKey: string, parallax: number, sourceHeight: number): ZoneLayer => ({
  imageKey,
  parallax,
  sourceHeight,
});

export const ZONES: Readonly<Record<ZoneId, ZoneDef>> = {
  1: {
    id: 1,
    width: balance.zoneWidth,
    skyTop: 0xc46048,
    skyBottom: 0xe8a05c,
    ground: 0x1e1c2c,
    groundLine: 0xe8a05c,
    layers: [
      layer('bg-sunset-forest-layer1', 0.05, 180),
      layer('bg-sunset-forest-layer2', 0.08, 180),
      layer('bg-sunset-forest-layer3', 0.25, 180),
      layer('bg-sunset-forest-layer4', 0.45, 180),
      layer('bg-sunset-forest-layer5', 0.65, 180),
      layer('bg-sunset-forest-layer6', 0.85, 180),
    ],
    enemies: enemyPlacements,
    resources: resourcePlacements,
    torches: [],
    bossId: 1,
    enemyTypes: ['goblin', 'slime', 'skeleton', 'eye'],
  },
  2: {
    id: 2,
    width: 4600,
    skyTop: 0x182a5c,
    skyBottom: 0x24386e,
    ground: 0x101834,
    groundLine: 0x7ab8e8,
    layers: [
      layer('bg-cave-back', 0.1, 250),
      layer('bg-cave-mid', 0.4, 250),
      layer('bg-cave-front', 0.7, 250),
      layer('bg-cave-ground', 0.9, 250),
    ],
    enemies: [
      { id: 'c1', type: 'rat', x: 780 },
      { id: 'c2', type: 'caveSlime', x: 1120 },
      { id: 'c3', type: 'rat', x: 1460 },
      { id: 'c4', type: 'warlock', x: 1820 },
      { id: 'c5', type: 'rat', x: 2140 },
      { id: 'c6', type: 'skeletonWarrior', x: 2480 },
      { id: 'c7', type: 'caveSlime', x: 2840 },
      { id: 'c8', type: 'warlock', x: 3160 },
      { id: 'c9', type: 'rat', x: 3480 },
      { id: 'c10', type: 'caveSlime', x: 3780 },
      { id: 'c11', type: 'warlock', x: 4040 },
      { id: 'c12', type: 'skeletonWarrior', x: 4300 },
    ],
    resources: [
      { id: 'cr1', type: 'ore', x: 540 },
      { id: 'cr2', type: 'ore', x: 960 },
      { id: 'cr3', type: 'wood', x: 1300 },
      { id: 'cr4', type: 'ore', x: 1660 },
      { id: 'cr5', type: 'ore', x: 2000 },
      { id: 'cr6', type: 'ore', x: 2340 },
      { id: 'cr7', type: 'wood', x: 2680 },
      { id: 'cr8', type: 'ore', x: 3000 },
      { id: 'cr9', type: 'ore', x: 3340 },
      { id: 'cr10', type: 'ore', x: 3660 },
      { id: 'cr11', type: 'wood', x: 3920 },
      { id: 'cr12', type: 'ore', x: 4180 },
    ],
    torches: [420, 1050, 1720, 2380, 3060, 3720, 4380],
    bossId: 2,
    enemyTypes: ['rat', 'caveSlime', 'warlock', 'skeletonWarrior'],
  },
  3: {
    id: 3,
    width: 4800,
    skyTop: 0x2e2720,
    skyBottom: 0x4a3a2c,
    ground: 0x17120e,
    groundLine: 0x8a653c,
    layers: [
      layer('dark-forest-main', 0.12, 576),
      layer('dark-forest-trees-4', 0.35, 288),
      layer('dark-forest-trees-3', 0.55, 288),
      layer('dark-forest-trees-1', 0.8, 288),
    ],
    enemies: [
      { id: 'f1', type: 'advancedGoblin', x: 800 },
      { id: 'f2', type: 'forestWarlock', x: 1160 },
      { id: 'f3', type: 'advancedGoblin', x: 1500 },
      { id: 'f4', type: 'reaper', x: 1860 },
      { id: 'f5', type: 'advancedGoblin', x: 2200 },
      { id: 'f6', type: 'forestWarlock', x: 2540 },
      { id: 'f7', type: 'reaper', x: 2880 },
      { id: 'f8', type: 'advancedGoblin', x: 3200 },
      { id: 'f9', type: 'eliteGoblin', x: 3540 },
      { id: 'f10', type: 'forestWarlock', x: 3900 },
      { id: 'f11', type: 'reaper', x: 4200 },
      { id: 'f12', type: 'advancedGoblin', x: 4480 },
    ],
    resources: [
      { id: 'fr1', type: 'wood', x: 560 },
      { id: 'fr2', type: 'wood', x: 980 },
      { id: 'fr3', type: 'ore', x: 1340 },
      { id: 'fr4', type: 'wood', x: 1700 },
      { id: 'fr5', type: 'wood', x: 2040 },
      { id: 'fr6', type: 'ore', x: 2380 },
      { id: 'fr7', type: 'wood', x: 2720 },
      { id: 'fr8', type: 'wood', x: 3060 },
      { id: 'fr9', type: 'ore', x: 3380 },
      { id: 'fr10', type: 'wood', x: 3740 },
      { id: 'fr11', type: 'wood', x: 4060 },
      { id: 'fr12', type: 'ore', x: 4360 },
    ],
    torches: [],
    bossId: 3,
    enemyTypes: ['advancedGoblin', 'forestWarlock', 'reaper', 'eliteGoblin'],
  },
};

export const bossDefeatedFlag = (player: PlayerState, bossId: BossId): boolean =>
  bossId === 1 ? player.bossDefeated : bossId === 2 ? player.boss2Defeated : player.boss3Defeated;

export const zoneUnlocked = (player: PlayerState, zoneId: ZoneId): boolean =>
  zoneId === 1 || (zoneId === 2 ? player.bossDefeated : player.boss2Defeated);

export const zoneKills = (player: PlayerState, zoneId: ZoneId): number =>
  ZONES[zoneId].enemyTypes.reduce((sum, type) => sum + (player.killsByType[type] ?? 0), 0);

export interface DoorStatus {
  readonly unlocked: boolean;
  readonly kills: number;
  readonly requiredKills: number;
  readonly level: number;
  readonly requiredLevel: number;
  readonly missingKills: number;
  readonly missingLevels: number;
}

export const doorStatusFor = (player: PlayerState, zoneId: ZoneId): DoorStatus => {
  const boss = balance.bosses[ZONES[zoneId].bossId];
  const kills = zoneId === 1 ? player.kills : zoneKills(player, zoneId);
  const missingKills = Math.max(0, boss.requiredKills - kills);
  const missingLevels = Math.max(0, boss.requiredLevel - player.level);
  return {
    unlocked: bossDefeatedFlag(player, ZONES[zoneId].bossId) || (missingKills === 0 && missingLevels === 0),
    kills,
    requiredKills: boss.requiredKills,
    level: player.level,
    requiredLevel: boss.requiredLevel,
    missingKills,
    missingLevels,
  };
};

export type TravelNodeId = 'village' | 'zone1' | 'boss1' | 'zone2' | 'boss2' | 'zone3' | 'boss3';

export interface TravelNode {
  readonly id: TravelNodeId;
  readonly unlocked: boolean;
  readonly lockReason: string | null;
  readonly done: boolean;
}

export const travelNodes = (player: PlayerState): TravelNode[] => [
  { id: 'village', unlocked: true, lockReason: null, done: false },
  { id: 'zone1', unlocked: true, lockReason: null, done: player.bossDefeated },
  {
    id: 'boss1',
    unlocked: doorStatusFor(player, 1).unlocked,
    lockReason: doorStatusFor(player, 1).unlocked ? null : 'boss1',
    done: player.bossDefeated,
  },
  {
    id: 'zone2',
    unlocked: zoneUnlocked(player, 2),
    lockReason: zoneUnlocked(player, 2) ? null : 'zone2',
    done: player.boss2Defeated,
  },
  {
    id: 'boss2',
    unlocked: zoneUnlocked(player, 2) && doorStatusFor(player, 2).unlocked,
    lockReason: zoneUnlocked(player, 2) && doorStatusFor(player, 2).unlocked ? null : 'boss2',
    done: player.boss2Defeated,
  },
  {
    id: 'zone3',
    unlocked: zoneUnlocked(player, 3),
    lockReason: zoneUnlocked(player, 3) ? null : 'zone3',
    done: player.boss3Defeated,
  },
  {
    id: 'boss3',
    unlocked: zoneUnlocked(player, 3) && doorStatusFor(player, 3).unlocked,
    lockReason: zoneUnlocked(player, 3) && doorStatusFor(player, 3).unlocked ? null : 'boss3',
    done: player.boss3Defeated,
  },
];

export const highestZone = (player: PlayerState): ZoneId =>
  player.boss2Defeated ? 3 : player.bossDefeated ? 2 : 1;
