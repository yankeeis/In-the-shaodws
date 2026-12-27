import type { SkillClass, SkillDef, SkillKind } from './skills';

/**
 * Integration points for generated skill sprite sheets.
 *
 * Expected sliced strip per skill (parent generates the sheet, then slices):
 *   public/assets/skills/<kind>.png
 *   6 frames in one row, each frame 192x112, origin (64,104),
 *   transparent background, effect centred, facing right.
 * To enable one: drop the file in and set `available: true` below.
 * The scene preloads only available sheets, registers animation
 * `skill-<kind>`, and plays it on cast (see playSkillSprite in
 * step-a-scene.ts); skills without a sheet keep the current pixel FX.
 */
export const SKILL_SPRITE_FRAME_W = 192;
export const SKILL_SPRITE_FRAME_H = 112;
export const SKILL_SPRITE_ORIGIN_X = 64 / 192;
export const SKILL_SPRITE_ORIGIN_Y = 104 / 112;
export const SKILL_SPRITE_FRAMES = 6;
export const SKILL_SPRITE_FPS = 16;

export interface SkillSpriteSpec {
  kind: SkillKind;
  /** Phaser texture/animation key. */
  key: string;
  /** Path under public/, loaded relative to the artifact root. */
  file: string;
  frameWidth: number;
  frameHeight: number;
  frames: number;
  fps: number;
  /** Flip to true once the sliced strip exists in public/assets/skills/. */
  available: boolean;
  /** Where the effect plays: on the hero, on the target, or between them. */
  anchor: 'hero' | 'target' | 'between';
}

const spec = (kind: SkillKind, anchor: SkillSpriteSpec['anchor']): SkillSpriteSpec => ({
  kind,
  key: `skill-${kind}`,
  file: `assets/skills/${kind}.png`,
  frameWidth: SKILL_SPRITE_FRAME_W,
  frameHeight: SKILL_SPRITE_FRAME_H,
  frames: SKILL_SPRITE_FRAMES,
  fps: SKILL_SPRITE_FPS,
  available: true,
  anchor,
});

export const SKILL_SPRITES: Record<SkillKind, SkillSpriteSpec> = {
  'shadow-dash': spec('shadow-dash', 'hero'),
  'dagger-fan': spec('dagger-fan', 'hero'),
  'death-dance': spec('death-dance', 'hero'),
  'piercing-arrow': spec('piercing-arrow', 'hero'),
  'arrow-rain': spec('arrow-rain', 'hero'),
  'explosive-arrow': spec('explosive-arrow', 'hero'),
  'fireball': spec('fireball', 'hero'),
  'frost-ring': spec('frost-ring', 'hero'),
  'starfall': spec('starfall', 'hero'),
};

export const availableSkillSprites = (): SkillSpriteSpec[] =>
  Object.values(SKILL_SPRITES).filter((entry) => entry.available);

/** Assassin effect strips (generated sheet, no hero): 6 frames of 128x96. */
export const ASSASSIN_EFFECTS = ['slash', 'dagger', 'smoke', 'cross', 'blood'] as const;
export type AssassinEffect = (typeof ASSASSIN_EFFECTS)[number];
export const assassinEffectKey = (name: AssassinEffect): string => `assassin-fx-${name}`;
export const assassinEffectFile = (name: AssassinEffect): string => `assets/skills/assassin-${name}.png`;
export const ASSASSIN_EFFECT_FRAME_W = 128;
export const ASSASSIN_EFFECT_FRAME_H = 96;
export const ASSASSIN_ICON_FILES = [1, 2, 3].map((i) => `assets/skills/icon-assassin-${i}.png`);
export const ARCHER_ICON_FILES = [1, 2, 3].map((i) => `assets/skills/icon-archer-${i}.png`);
export const MAGE_ICON_FILES = [1, 2, 3].map((i) => `assets/skills/icon-mage-${i}.png`);

/** Archer effect strips (generated sheet, no hero): 6 frames of 128x96. */
export const ARCHER_EFFECTS = ['arrow', 'pierce', 'falling', 'explosion', 'trap', 'target'] as const;
export type ArcherEffect = (typeof ARCHER_EFFECTS)[number];
export const archerEffectKey = (name: ArcherEffect): string => `archer-fx-${name}`;
export const archerEffectFile = (name: ArcherEffect): string => `assets/skills/archer-${name}.png`;

/** Mage effect strips (generated sheet, no hero): 6 frames of 128x96. */
export const MAGE_EFFECTS = ['flame', 'ball', 'explosion', 'ring', 'block', 'star', 'impact', 'frost'] as const;
export type MageEffect = (typeof MAGE_EFFECTS)[number];
export const mageEffectKey = (name: MageEffect): string => `mage-fx-${name}`;
export const mageEffectFile = (name: MageEffect): string => `assets/skills/mage-${name}.png`;
export const EFFECT_FRAME_W = 128;
export const EFFECT_FRAME_H = 96;

/**
 * Generated 32x32 skill icons per class, in skill order (1/2/3).
 * null = no generated icon yet; UI keeps the existing glyph until replaced.
 * All three classes use generated icons (Archer/Mage cropped from their
 * generated effect sheets, gold frame from CSS).
 */
/** Generated talent icon per class+talent id (own distinct set per class). */
export const talentIconFile = (heroClass: SkillClass, talentId: string): string =>
  `assets/skills/talent-${heroClass}-${talentId}.png`;

export const CLASS_SKILL_ICON_FILES: Record<SkillClass, readonly (string | null)[]> = {
  assassin: ASSASSIN_ICON_FILES,
  archer: ARCHER_ICON_FILES,
  mage: MAGE_ICON_FILES,
};

/** Existing menu glyphs, kept for classes without generated icons yet. */
export const CLASS_SKILL_GLYPHS: Record<SkillClass, readonly string[]> = {
  assassin: ['⚔', '➤', '♥'],
  mage: ['●', '◐', '❄'],
  archer: ['➶', '❧', '◎'],
};

/**
 * One skill icon as HTML for menu hero cards and panels: generated image
 * when available, otherwise the existing glyph in the same gold frame.
 */
const escapeAttr = (value: string): string => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Full one-line skill tooltip: name, unlock level and short description. */
export const skillTooltip = (def: SkillDef): string =>
  `${def.name} · nuo lygio ${def.unlockLevel} — ${def.description}`;

export const skillIconHtml = (heroClass: SkillClass, index: number, def: SkillDef): string => {
  const file = CLASS_SKILL_ICON_FILES[heroClass][index] ?? null;
  const title = escapeAttr(skillTooltip(def));
  const data = `data-skill-class="${heroClass}" data-skill-index="${index}" title="${title}" aria-label="${title}"`;
  return file
    ? `<i class="skill-icon-img" ${data}><img src="${file}" alt="" /></i>`
    : `<i ${data}>${CLASS_SKILL_GLYPHS[heroClass][index] ?? '✦'}</i>`;
};
