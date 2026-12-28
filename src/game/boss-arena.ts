import { BOSS_LOCATIONS } from './locations';
import type { BossLocationDef } from './locations';

// Separate boss arena flow (every mini and main boss): a gate stands at the
// edge of a live boss's location and the hero enters it on purpose, with the
// action button. Its own intro plays into a separate arena; the hero is locked
// inside while the boss lives, and on defeat returns to the spot before the
// gate. A defeated main boss's location is simply walkable (grave inside); a
// mini-boss arena can be entered again once respawned.

export interface BossArenaState {
  kind: string;
  /** Original spot before the trigger, returned to after victory. */
  returnX: number;
  returnFacing: 1 | -1;
}

export const ARENA_ENTRY_OFFSET = 64;
export const ARENA_RETURN_OFFSET = 70;
/** Mini and main boss locations sit almost back-to-back (20-40px gap), so
 *  the return spot must fit in the gap, never inside the neighbour boss's
 *  location. */
export const ARENA_EDGE_MARGIN = 24;

/** Where the hero appears inside the arena, entering from `side`. */
export const arenaEntryX = (gate: BossLocationDef, side: 1 | -1): number =>
  side > 0 ? gate.arenaFromX + ARENA_ENTRY_OFFSET : gate.arenaToX - ARENA_ENTRY_OFFSET;

/** Gate line at the boss-location edge. */
export const bossTriggerX = (gate: BossLocationDef): number => gate.arenaFromX;

/** Original spot before the trigger on the side the hero came from. */
export const arenaReturnX = (gate: BossLocationDef, side: 1 | -1): number => {
  if (side > 0) {
    const prev = BOSS_LOCATIONS.filter((g) => g.arenaToX < gate.arenaFromX)
      .sort((a, b) => b.arenaToX - a.arenaToX)[0];
    const floor = prev ? prev.arenaToX + 4 : -Infinity;
    return Math.max(floor, bossTriggerX(gate) - ARENA_RETURN_OFFSET);
  }
  const next = BOSS_LOCATIONS.filter((g) => g.arenaFromX > gate.arenaToX)
    .sort((a, b) => a.arenaFromX - b.arenaFromX)[0];
  const ceil = next ? next.arenaFromX - 4 : Infinity;
  return Math.min(ceil, gate.arenaToX + ARENA_RETURN_OFFSET);
};

/**
 * Crossing the invisible boss-location edge into a live boss's arena starts
 * the arena flow. Locked bosses, dead bosses (main-boss grave, mini not yet
 * respawned) and already being inside never trigger it.
 */
export const arenaCrossingSide = (
  gate: BossLocationDef, prevX: number, nextX: number,
  unlocked: boolean, bossAlive: boolean, alreadyInArena: boolean,
): 1 | -1 | null => {
  if (!unlocked || !bossAlive || alreadyInArena) return null;
  if (prevX < bossTriggerX(gate) && nextX >= bossTriggerX(gate)) return 1;
  if (prevX > gate.arenaToX && nextX <= gate.arenaToX) return -1;
  return null;
};

/** Hero movement locked inside the arena while the fight is on. */
export const clampArenaHeroX = (gate: BossLocationDef, x: number): number =>
  Math.min(gate.arenaToX - ARENA_EDGE_MARGIN, Math.max(gate.arenaFromX + ARENA_EDGE_MARGIN, x));

/** Camera locked to the arena: the fight is its own separate location,
 *  the world outside the arena is never shown during it. */
export const arenaCameraX = (
  gate: BossLocationDef, heroX: number, viewportWidth: number, camLead: number,
): number => {
  const span = gate.arenaToX - gate.arenaFromX;
  if (span <= viewportWidth) return Math.round(gate.arenaFromX - (viewportWidth - span) / 2);
  const wanted = heroX - viewportWidth * camLead;
  return Math.round(Math.min(gate.arenaToX - viewportWidth, Math.max(gate.arenaFromX, wanted)));
};

export type BossIntroMotion = 'chop' | 'charge' | 'burrow' | 'slam' | 'swell' | 'drift' | 'flicker' | 'shadow' | 'signal';
export interface BossIntro {
  epithet: string;
  motion: BossIntroMotion;
  /** Attack sprite strip (6 frames) shown animated on the loading screen. */
  spriteFile: string;
  frameWidth: number;
  frameHeight: number;
}
export const BOSS_INTROS: Readonly<Record<string, BossIntro>> = {
  veitar: { epithet: 'Vardų pirkėjas', motion: 'shadow', spriteFile: 'assets/zones/veitar_attack.png', frameWidth: 192, frameHeight: 160 },
  kethtar: { epithet: 'Miško sargas', motion: 'chop', spriteFile: 'assets/stage1/kethtar_attack.png', frameWidth: 144, frameHeight: 112 },
  orunash: { epithet: 'Užgesusių žibintų elnias', motion: 'charge', spriteFile: 'assets/stage1/orunash_attack.png', frameWidth: 224, frameHeight: 168 },
  dulzigra: { epithet: 'Akmens kirminas', motion: 'burrow', spriteFile: 'assets/zones/dulzigra_attack.png', frameWidth: 192, frameHeight: 160 },
  gradul: { epithet: 'Mėlynos širdies milžinas', motion: 'slam', spriteFile: 'assets/zones/gradul_attack.png', frameWidth: 192, frameHeight: 160 },
  umgra: { epithet: 'Pelkės rijikė', motion: 'swell', spriteFile: 'assets/zones/umgra_attack.png', frameWidth: 192, frameHeight: 160 },
  nashvei: { epithet: 'Mirusių vardų žynė', motion: 'drift', spriteFile: 'assets/zones/nashvei_attack.png', frameWidth: 192, frameHeight: 160 },
  oruzi: { epithet: 'Šviesos rijikas', motion: 'flicker', spriteFile: 'assets/zones/oruzi_attack.png', frameWidth: 192, frameHeight: 160 },
  shovei: { epithet: 'Tavo vardo šešėlis', motion: 'shadow', spriteFile: 'assets/zones/shovei_attack.png', frameWidth: 192, frameHeight: 160 },
  tarren: { epithet: 'Paskutinis signalininkas', motion: 'signal', spriteFile: 'assets/zones/tarren_attack.png', frameWidth: 192, frameHeight: 160 },
};
export const bossIntroFor = (kind: string): BossIntro => BOSS_INTROS[kind] ?? BOSS_INTROS['kethtar']!;
/** Boss intro/loading stays up long enough to actually see the animation. */
export const BOSS_INTRO_TIMING = { swapMs: 700, fadeOutAtMs: 2300, totalMs: 2600 } as const;

export const bossArenaContent = (gate: BossLocationDef, locationName: string): { title: string; subtitle: string; intro: BossIntro } => {
  const intro = bossIntroFor(gate.kind);
  return {
    title: gate.name,
    subtitle: `${intro.epithet} · ${locationName}`,
    intro,
  };
};

/**
 * A boss/mini-boss is never drawn standing in the open world: outside its
 * arena nothing shows at all (no gate, no boss). The boss itself appears
 * only once the intro/loading transition has put the hero inside.
 * Ordinary enemies are always world-visible (outside boss locations).
 */
export const bossVisibleInWorld = (
  kind: string, gateKinds: ReadonlySet<string>, activeArenaKind: string | null | undefined,
): boolean => !gateKinds.has(kind) || activeArenaKind === kind;

/** Hero physically inside this boss location (fight, or walking past the
 *  grave/bones of a killed boss). */
export const insideArena = (gate: BossLocationDef, heroX: number): boolean =>
  heroX >= gate.arenaFromX && heroX <= gate.arenaToX;

/** Boss location containing x, if any (trigger edge inclusive). */
export const bossLocationAtX = (x: number): BossLocationDef | undefined =>
  BOSS_LOCATIONS.find((gate) => insideArena(gate, x));

/**
 * After a boss is killed, only its grave/bones remain in the location:
 * main bosses forever, mini-bosses until they return. The grave is shown
 * only to a hero actually inside that boss location — never from outside,
 * and never while the boss is alive.
 */
export const bossGraveVisible = (input: {
  bossAlive: boolean;
  heroX: number;
  gate: BossLocationDef;
  /** Main boss defeated in the save (grave even before this session's kill). */
  mainGone: boolean;
}): boolean => {
  if (input.bossAlive || !insideArena(input.gate, input.heroX)) return false;
  // Mini-boss bones show while it is dead; a main boss grave shows only
  // once it is truly gone (defeated in the save), then forever.
  return input.gate.mini ? true : input.mainGone;
};

/** Context targets (talk/mine/interact/secret) must be on the same side of
 *  a boss location as the hero: no talk/interact icon for something inside
 *  the boss location while standing outside it, and vice versa. */
export const sameBossSide = (heroX: number, targetX: number): boolean =>
  bossLocationAtX(heroX)?.kind === bossLocationAtX(targetX)?.kind;

/** Ordinary mobs never walk into/behind a boss location: clamp them to the
 *  edge on their home side. */
export const clampMobOutOfBossLocations = (x: number, homeX: number): number => {
  const gate = bossLocationAtX(x);
  if (!gate) return x;
  if (homeX < gate.arenaFromX) return gate.arenaFromX - 28;
  if (homeX > gate.arenaToX) return gate.arenaToX + 28;
  return x - gate.arenaFromX < gate.arenaToX - x ? gate.arenaFromX - 28 : gate.arenaToX + 28;
};

/** Boss never stands on top of the hero: keep a body-width gap in the arena. */
export const bossHeroSeparationX = (
  bossX: number, heroX: number, gate: BossLocationDef, minGap = 58,
): number => {
  if (Math.abs(bossX - heroX) >= minGap) return bossX;
  const side = bossX >= heroX ? 1 : -1;
  return Math.min(gate.arenaToX - ARENA_EDGE_MARGIN,
    Math.max(gate.arenaFromX + ARENA_EDGE_MARGIN, heroX + side * minGap));
};

export const GATE_REACH = 64;
export const GATE_CALM_MS = 1200;

export const gateSide = (gate: BossLocationDef, heroX: number): 1 | -1 | null =>
  heroX < gate.arenaFromX ? 1 : heroX > gate.arenaToX ? -1 : null;

export const gateEdgeX = (gate: BossLocationDef, side: 1 | -1): number => (side > 0 ? gate.arenaFromX : gate.arenaToX);

export const gateInReach = (gate: BossLocationDef, heroX: number): 1 | -1 | null => {
  const side = gateSide(gate, heroX);
  return side !== null && Math.abs(gateEdgeX(gate, side) - heroX) <= GATE_REACH ? side : null;
};

export const spotBeforeGate = (returnX: number, facing: 1 | -1): number => {
  const spot = returnX - facing * 200;
  const other = bossLocationAtX(spot);
  if (!other) return spot;
  return facing > 0 ? other.arenaFromX - 60 : other.arenaToX + 60;
};
