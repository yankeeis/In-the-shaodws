export type PerchMob = 'shoilk' | 'kethzi' | 'kethum';

export interface PlatformDef {
  readonly id: string;
  readonly image: 1 | 2 | 3 | 4 | 5 | 6;
  readonly x: number;
  readonly width: number;
  readonly rise: number;
  readonly surface: number;
  readonly chestGold: number | null;
  readonly mob: PerchMob | null;
}

export interface Platform extends PlatformDef {
  readonly y: number;
}

export const PLATFORM_LOW_RISE = 96;
export const PLATFORM_HIGH_RISE = 195;
export const PLATFORM_EDGE_PX = 8;

export const SHOKETH_PLATFORMS: readonly PlatformDef[] = [
  { id: 'p1', image: 1, x: 1330, width: 104, rise: 90, surface: 2, chestGold: null, mob: null },
  { id: 'p2', image: 3, x: 1460, width: 132, rise: 190, surface: 4, chestGold: 40, mob: null },
  { id: 'p3', image: 2, x: 1660, width: 168, rise: 95, surface: 2, chestGold: null, mob: 'shoilk' },
  { id: 'p4', image: 4, x: 1920, width: 150, rise: 185, surface: 3, chestGold: null, mob: 'kethzi' },
  { id: 'p5', image: 1, x: 2130, width: 104, rise: 90, surface: 2, chestGold: null, mob: null },
  { id: 'p6', image: 6, x: 2470, width: 150, rise: 96, surface: 7, chestGold: null, mob: 'kethum' },
  { id: 'p7', image: 3, x: 2660, width: 132, rise: 195, surface: 4, chestGold: 60, mob: null },
  { id: 'p8', image: 5, x: 2920, width: 150, rise: 175, surface: 3, chestGold: null, mob: 'shoilk' },
  { id: 'p9', image: 1, x: 3110, width: 104, rise: 85, surface: 2, chestGold: null, mob: null },
  { id: 'p10', image: 3, x: 3300, width: 132, rise: 195, surface: 4, chestGold: 90, mob: null },
  { id: 'p11', image: 2, x: 3600, width: 168, rise: 95, surface: 2, chestGold: null, mob: 'kethzi' },
];

export const buildPlatforms = (defs: readonly PlatformDef[], ground: (x: number) => number): readonly Platform[] =>
  defs.map((def) => ({ ...def, y: ground(def.x) - def.rise }));

export const onPlatformX = (platform: Platform, x: number): boolean =>
  Math.abs(x - platform.x) <= platform.width / 2 - PLATFORM_EDGE_PX;

export const floorAt = (platforms: readonly Platform[], x: number, feetY: number, groundY: number): number =>
  platforms.reduce((floor, platform) => (onPlatformX(platform, x) && platform.y >= feetY - 1 && platform.y < floor ? platform.y : floor), groundY);

export const sameLevel = (
  platforms: readonly Platform[], heroX: number, heroY: number, grounded: boolean, perch: Platform | null,
): boolean => {
  const below = floorAt(platforms, heroX, heroY, Number.POSITIVE_INFINITY);
  const support = platforms.find((platform) => platform.y === below && onPlatformX(platform, heroX));
  if (support) return perch?.id === support.id;
  return perch === null || (!grounded && Math.abs(perch.y - heroY) <= 60);
};

export const parseOpenedChests = (raw: string | null): string[] =>
  raw ? raw.split(',').filter((id) => id.length > 0) : [];
