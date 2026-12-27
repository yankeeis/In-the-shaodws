// Generated sprite pack for every interactive world object (34 sprites in
// public/assets/interactives/, sliced by scripts/slice-interactives.py from
// reference/generated-interactives/). No code-drawn object shapes.
export const INTERACTIVE_SPRITES = [
  'sluice-closed', 'sluice-open', 'mine-lift', 'bridge-broken', 'bridge-fixed',
  'crystal-cluster', 'ore-rock', 'sap-tree', 'lantern-branch', 'house', 'crate', 'chest',
  'travel-tablet', 'name-tablet', 'torch-unlit',
  'torch-lit', 'bell', 'bell-clapper', 'song-part', 'memory', 'guardian-sign', 'secret-door',
  'campfire', 'well', 'grave', 'notice-board', 'signpost', 'lamp-weak', 'lamp-bright',
  'lift-lever', 'secret-runes', 'sluice-wheel', 'bell-shrine', 'upside-house',
] as const;
export type InteractiveSprite = (typeof INTERACTIVE_SPRITES)[number];
export const interactiveKey = (name: InteractiveSprite): string => `obj-${name}`;
export const interactiveFile = (name: InteractiveSprite): string => `assets/interactives/${name}.png`;

export interface InteractSpriteDef {
  before: InteractiveSprite | null; // null: object already drawn elsewhere (house/tablet)
  after: InteractiveSprite | null;  // null: collected, sprite disappears when done
  height: number;
}
/** Quest interact target -> sprite before/after completion. */
export const INTERACT_SPRITES: Readonly<Record<string, InteractSpriteDef>> = {
  namas: { before: null, after: null, height: 0 },
  'žibintas': { before: 'lantern-branch', after: null, height: 64 },
  kristalas: { before: 'crystal-cluster', after: null, height: 46 },
  keltuvas: { before: 'mine-lift', after: 'mine-lift', height: 96 },
  sklende: { before: 'sluice-closed', after: 'sluice-open', height: 72 },
  tiltas: { before: 'bridge-broken', after: 'bridge-fixed', height: 54 },
  'giesmės dalis': { before: 'song-part', after: null, height: 40 },
  'varpo-liezuvis': { before: 'bell-clapper', after: null, height: 36 },
  'keliones-plokste': { before: null, after: null, height: 0 },
  prisiminimas: { before: 'memory', after: null, height: 44 },
  fakelas: { before: 'torch-unlit', after: 'torch-lit', height: 68 },
  'sargo-zenklas': { before: 'guardian-sign', after: null, height: 54 },
  pabaiga: { before: 'lamp-weak', after: 'lamp-weak', height: 88 },
  // Sap trees: quest objects for the 'gyvi-sakai' COLLECT quest — they
  // appear only while that quest is active (see interactVisible).
  sakai: { before: 'sap-tree', after: null, height: 50 },
};
/** The two ending lamps: A (weak) at the first point, B (bright) at the second. */
export const endingSprite = (x: number): InteractiveSprite => (x < 15280 ? 'lamp-weak' : 'lamp-bright');
/** Secret-place marker sprite per location (rotates through the pack). */
export const SECRET_SPRITES: readonly InteractiveSprite[] = [
  'well', 'secret-runes', 'name-tablet', 'sluice-wheel', 'chest', 'secret-door',
  'bell-shrine', 'grave', 'upside-house', 'secret-door', 'name-tablet', 'secret-runes', 'bell',
];
export const secretSprite = (index: number): InteractiveSprite =>
  SECRET_SPRITES[index % SECRET_SPRITES.length] ?? 'secret-runes';
/** Decorative-but-real props placed in the world: [sprite, x, height]. */
export const WORLD_PROPS: readonly (readonly [InteractiveSprite, number, number])[] = [
  ['notice-board', 430, 62], ['signpost', 1095, 56],
];
/** Display height (px) per sprite, scaled against the 57px hero: small
 *  pickups below waist height, furniture ~hero height, only houses
 *  and the mine lift clearly taller. Width always follows the PNG ratio. */
export const PROP_HEIGHTS: Readonly<Record<InteractiveSprite, number>> = {
  'sluice-closed': 72, 'sluice-open': 72, 'mine-lift': 96, 'bridge-broken': 54,
  'bridge-fixed': 54, 'crystal-cluster': 46, 'ore-rock': 44, 'sap-tree': 50,
  'lantern-branch': 64, house: 132, crate: 30, chest: 32, 'travel-tablet': 68,
  'name-tablet': 48,
  'torch-unlit': 68, 'torch-lit': 68, bell: 78, 'bell-clapper': 36,
  'song-part': 40, memory: 44, 'guardian-sign': 54, 'secret-door': 84,
  campfire: 42, well: 56, grave: 54, 'notice-board': 62, signpost: 56,
  'lamp-weak': 88, 'lamp-bright': 88, 'lift-lever': 40, 'secret-runes': 58,
  'sluice-wheel': 56, 'bell-shrine': 72, 'upside-house': 92,
};

/** Quest objects appear only once their quest is the active one; a finished
 *  object stays only if it has an 'after' state (open sluice, fixed bridge,
 *  lit torch). Before the quest is taken nothing shows in the world. */
export const interactVisible = (
  target: string, done: boolean, questTarget: string | undefined, questEvent: string | undefined,
): boolean => {
  if (!done) {
    return questTarget === target
      && (questEvent === 'interact' || (target === 'sakai' && questEvent === 'collect'));
  }
  return INTERACT_SPRITES[target]?.after != null;
};

/**
 * Ore rock display size at a given HP. Full rock is PROP_HEIGHTS['ore-rock']
 * (44px, below the 57px hero) and it shrinks a little per pickaxe hit.
 * Width follows the PNG ratio. Respawn must restore THIS size — restoring
 * a raw scale instead blew the 178x224 PNG up to a gigantic boulder.
 */
export const oreDisplaySize = (
  hp: number, maxHp: number, nativeWidth: number, nativeHeight: number,
): { width: number; height: number } => {
  const missing = Math.max(0, Math.min(maxHp, maxHp - hp));
  const height = Math.max(26, PROP_HEIGHTS['ore-rock'] - missing * 6);
  const ratio = nativeWidth / Math.max(1, nativeHeight);
  return { width: Math.round(height * ratio), height };
};
