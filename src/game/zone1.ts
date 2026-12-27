import type { EnemyType, ResourceType } from './balance';

export interface EnemyPlacement {
  readonly id: string;
  readonly type: EnemyType;
  readonly x: number;
}

export interface ResourcePlacement {
  readonly id: string;
  readonly type: ResourceType;
  readonly x: number;
}

export interface SpawnPoint {
  readonly id: 'zone1' | 'town';
  readonly x: number;
  readonly enabled: boolean;
}

export const spawnPoints: readonly SpawnPoint[] = [
  { id: 'zone1', x: 240, enabled: true },
  { id: 'town', x: 240, enabled: false },
];

export const resolveSpawn = (): SpawnPoint => {
  const town = spawnPoints.find((spawn) => spawn.id === 'town' && spawn.enabled);
  if (town) return town;
  const zone1 = spawnPoints.find((spawn) => spawn.id === 'zone1');
  if (!zone1) throw new Error('Missing zone1 spawn');
  return zone1;
};

export const enemyPlacements: readonly EnemyPlacement[] = [
  { id: 'e1', type: 'goblin', x: 760 },
  { id: 'e2', type: 'slime', x: 1080 },
  { id: 'e3', type: 'goblin', x: 1420 },
  { id: 'e4', type: 'eye', x: 1760 },
  { id: 'e5', type: 'skeleton', x: 2100 },
  { id: 'e6', type: 'slime', x: 2420 },
  { id: 'e7', type: 'goblin', x: 2720 },
  { id: 'e8', type: 'eye', x: 3020 },
  { id: 'e9', type: 'skeleton', x: 3340 },
  { id: 'e10', type: 'slime', x: 3620 },
  { id: 'e11', type: 'goblin', x: 3900 },
  { id: 'e12', type: 'skeleton', x: 4020 },
];

export const resourcePlacements: readonly ResourcePlacement[] = [
  { id: 'r1', type: 'wood', x: 520 },
  { id: 'r2', type: 'ore', x: 920 },
  { id: 'r3', type: 'wood', x: 1260 },
  { id: 'r4', type: 'ore', x: 1600 },
  { id: 'r5', type: 'wood', x: 1940 },
  { id: 'r6', type: 'ore', x: 2280 },
  { id: 'r7', type: 'wood', x: 2580 },
  { id: 'r8', type: 'ore', x: 2880 },
  { id: 'r9', type: 'wood', x: 3180 },
  { id: 'r10', type: 'ore', x: 3480 },
  { id: 'r11', type: 'wood', x: 3760 },
  { id: 'r12', type: 'ore', x: 4040 },
];
