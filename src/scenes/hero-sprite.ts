import Phaser from 'phaser';
import { PARRY_ANIM_MS } from '../game/combat';
import { SKILL_SPRITE_FRAME_H, SKILL_SPRITE_FRAME_W } from '../game/skill-sprites';

export type HeroKind = 'assassin' | 'archer' | 'mage';
export const HERO_FRAME_W = 112;
export const HERO_FRAME_H = 72;
export const HERO_ORIGIN_X = 48 / 112;
export const HERO_ORIGIN_Y = 66 / 72;
export const ASSASSIN_FRAME_W = 192;
export const ASSASSIN_FRAME_H = 128;
export const heroOrigin = (kind: HeroKind): readonly [number, number] =>
  kind !== 'mage' ? [0.5, 120 / ASSASSIN_FRAME_H] : [HERO_ORIGIN_X, HERO_ORIGIN_Y];
export const HERO_KEY = 'assassin-idle';
export const HERO_SCALE = 2;
export const HERO_TINT = 0xffffff;
export const CLASS_TINT: Readonly<Record<'assassin' | 'mage' | 'archer', number>> = {
  assassin: 0xffffff,
  mage: 0xffffff,
  archer: 0xffffff,
};

const STRIPS: readonly (readonly [string, string])[] = [
  ['mage-idle', 'mage_idle.png'],
  ['mage-run', 'mage_run.png'],
  ['mage-attack', 'mage_attack.png'],
];

interface PaintedSheet { readonly keep?: string;
  readonly key: string;
  readonly light: string;
  readonly dark: string;
  readonly frameWidth: number;
  readonly frameHeight: number;
}

const samurai = (key: string, file: string): PaintedSheet =>
  ({ key, light: `assets/heroes/${file}.png`, dark: `assets/heroes/${file}_dark.png`, frameWidth: ASSASSIN_FRAME_W, frameHeight: ASSASSIN_FRAME_H });
const bow = (name: string): PaintedSheet => ({ key: `archer-${name}`, light: `assets/heroes/bow_${name}.png`, dark: `assets/heroes/bow_${name}.png`, keep: `assets/heroes/bow_${name}_keep.png`, frameWidth: ASSASSIN_FRAME_W, frameHeight: ASSASSIN_FRAME_H });
const bowCast = (kind: 'piercing-arrow' | 'arrow-rain' | 'explosive-arrow'): PaintedSheet =>
  ({ key: `skill-${kind}`, light: `assets/skills/${kind}.png`, dark: `assets/skills/${kind}.png`, keep: `assets/skills/${kind}_keep.png`, frameWidth: SKILL_SPRITE_FRAME_W, frameHeight: ASSASSIN_FRAME_H });
const cast = (kind: 'shadow-dash' | 'dagger-fan' | 'death-dance'): PaintedSheet =>
  ({ key: `skill-${kind}`, light: `assets/skills/${kind}.png`, dark: `assets/skills/${kind}_dark.png`, frameWidth: SKILL_SPRITE_FRAME_W, frameHeight: SKILL_SPRITE_FRAME_H });

const PAINTED: readonly PaintedSheet[] = [
  samurai('assassin-idle', 'samurai_idle'),
  samurai('assassin-run', 'samurai_run'),
  samurai('assassin-attack', 'samurai_attack'),
  samurai('assassin-roll', 'samurai_roll'),
  samurai('assassin-jump', 'samurai_jump'),
  samurai('assassin-charge', 'samurai_charge'),
  samurai('assassin-atk2', 'samurai_atk2'),
  samurai('assassin-atk3', 'samurai_atk3'),
  samurai('assassin-parry', 'samurai_parry'),
  samurai('assassin-fin', 'samurai_fin'),
  cast('shadow-dash'),
  cast('dagger-fan'),
  cast('death-dance'),
  ...['idle', 'run', 'attack', 'roll', 'jump', 'charge', 'parry', 'fin'].map(bow),
  bowCast('piercing-arrow'),
  bowCast('arrow-rain'),
  bowCast('explosive-arrow'),
];

export const isPaintedKey = (key: string): boolean => PAINTED.some((sheet) => sheet.key === key);

const BOW_SHOT_FRAME_MS = [60, 70, 120, 70, 80, 80] as const;
let darkEffects = false;
let shadowBody = false;

const shade = (context: CanvasRenderingContext2D, width: number, height: number): void => {
  const image = context.getImageData(0, 0, width, height);
  const source = new Uint8ClampedArray(image.data);
  const alphaAt = (x: number, y: number): number => x < 0 || y < 0 || x >= width || y >= height ? 0 : source[(y * width + x) * 4 + 3] ?? 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const at = (y * width + x) * 4;
      if (alphaAt(x, y) === 0) continue;
      const r = source[at] ?? 0;
      const g = source[at + 1] ?? 0;
      const b = source[at + 2] ?? 0;
      if ((r > 140 && g < 80 && b < 80) || Math.min(r, g, b) > 150) continue;
      const rim = alphaAt(x - 1, y) === 0 || alphaAt(x + 1, y) === 0 || alphaAt(x, y - 1) === 0;
      image.data.set(rim ? [38, 54, 92] : [7, 7, 13], at);
    }
  }
  context.putImageData(image, 0, 0);
};

export const paintHero = (scene: Phaser.Scene, dark: boolean = darkEffects, shadow: boolean = shadowBody): void => {
  const changed = dark !== darkEffects || shadow !== shadowBody;
  darkEffects = dark;
  shadowBody = shadow;
  if (changed) scene.textures.getTextureKeys().filter((key) => key.startsWith('emissive~')).forEach((key) => scene.textures.remove(key));
  for (const sheet of PAINTED) {
    const existed = scene.textures.exists(sheet.key);
    if (existed && !changed) continue;
    const sourceKey = `${sheet.key}~${dark ? 'dark' : 'light'}`;
    if (!scene.textures.exists(sourceKey)) continue;
    const source = scene.textures.get(sourceKey).getSourceImage() as HTMLImageElement;
    const found = existed ? scene.textures.get(sheet.key) : scene.textures.createCanvas(sheet.key, source.width, source.height);
    if (!(found instanceof Phaser.Textures.CanvasTexture)) continue;
    if (!existed) {
      for (let index = 0; index < source.width / sheet.frameWidth; index += 1) found.add(index, 0, index * sheet.frameWidth, 0, sheet.frameWidth, sheet.frameHeight);
    }
    found.context.clearRect(0, 0, source.width, source.height);
    found.context.drawImage(source, 0, 0);
    if (shadow) {
      shade(found.context, source.width, source.height);
      const keepKey = `${sheet.key}~keep`;
      if (sheet.keep && scene.textures.exists(keepKey)) found.context.drawImage(scene.textures.get(keepKey).getSourceImage() as HTMLImageElement, 0, 0);
    }
    found.refresh();
  }
};

export const loadHero = (scene: Phaser.Scene): void => {
  for (const sheet of PAINTED) {
    if (!scene.textures.exists(`${sheet.key}~light`)) scene.load.image(`${sheet.key}~light`, sheet.light);
    if (!scene.textures.exists(`${sheet.key}~dark`)) scene.load.image(`${sheet.key}~dark`, sheet.dark);
    if (sheet.keep && !scene.textures.exists(`${sheet.key}~keep`)) scene.load.image(`${sheet.key}~keep`, sheet.keep);
  }
  for (const [key, file] of STRIPS) {
    if (!scene.textures.exists(key)) scene.load.spritesheet(key, `assets/heroes/${file}`, { frameWidth: HERO_FRAME_W, frameHeight: HERO_FRAME_H });
  }
};

export const makeHeroAnims = (scene: Phaser.Scene): void => {
  paintHero(scene);
  const defs: readonly { key: string; sheet: string; frames: number; frameRate: number; repeat: number }[] = [
    { key: 'assassin-idle', sheet: 'assassin-idle', frames: 6, frameRate: 6, repeat: -1 },
    { key: 'assassin-run', sheet: 'assassin-run', frames: 6, frameRate: 12, repeat: -1 },
    { key: 'assassin-attack', sheet: 'assassin-attack', frames: 6, frameRate: 16, repeat: 0 },
    { key: 'archer-idle', sheet: 'archer-idle', frames: 6, frameRate: 6, repeat: -1 },
    { key: 'archer-run', sheet: 'archer-run', frames: 6, frameRate: 12, repeat: -1 },
    { key: 'mage-idle', sheet: 'mage-idle', frames: 6, frameRate: 6, repeat: -1 },
    { key: 'mage-run', sheet: 'mage-run', frames: 6, frameRate: 12, repeat: -1 },
    { key: 'mage-attack', sheet: 'mage-attack', frames: 6, frameRate: 16, repeat: 0 },
    { key: 'hooded-hero-idle', sheet: 'assassin-idle', frames: 6, frameRate: 6, repeat: -1 },
    { key: 'hooded-hero-walk', sheet: 'assassin-run', frames: 6, frameRate: 12, repeat: -1 },
    { key: 'hooded-hero-run', sheet: 'assassin-run', frames: 6, frameRate: 12, repeat: -1 },
    { key: 'hooded-hero-attack', sheet: 'assassin-attack', frames: 6, frameRate: 16, repeat: 0 },
    { key: 'hooded-hero-die', sheet: 'assassin-idle', frames: 6, frameRate: 6, repeat: 0 },
  ];
  for (const def of defs) {
    if (!scene.anims.exists(def.key)) {
      scene.anims.create({
        key: def.key,
        frames: scene.anims.generateFrameNumbers(def.sheet, { start: 0, end: def.frames - 1 }),
        frameRate: def.frameRate,
        repeat: def.repeat,
      });
    }
  }
  if (!scene.anims.exists('archer-attack')) scene.anims.create({ key: 'archer-attack', frames: BOW_SHOT_FRAME_MS.map((duration, frame) => ({ key: 'archer-attack', frame, duration })), frameRate: 1000, repeat: 0 });
  if (!scene.anims.exists('archer-loose')) scene.anims.create({ key: 'archer-loose', frames: BOW_SHOT_FRAME_MS.slice(3).map((duration, index) => ({ key: 'archer-attack', frame: index + 3, duration })), frameRate: 1000, repeat: 0 });
  const held: readonly { key: string; sheet: string; frames: number[]; frameRate: number; repeat: number }[] = [
    { key: 'archer-draw', sheet: 'archer-attack', frames: [0, 1, 2], frameRate: 14, repeat: 0 },
    { key: 'archer-ready', sheet: 'archer-charge', frames: [3, 4], frameRate: 9, repeat: -1 },
    { key: 'archer-release', sheet: 'archer-charge', frames: [5, 6], frameRate: 10, repeat: 0 },
    { key: 'mage-draw', sheet: 'mage-attack', frames: [0, 1, 2], frameRate: 10, repeat: 0 },
    { key: 'mage-ready', sheet: 'mage-attack', frames: [3, 4, 5], frameRate: 10, repeat: -1 },
    { key: 'assassin-draw', sheet: 'assassin-charge', frames: [0, 1], frameRate: 8, repeat: 0 },
    { key: 'assassin-ready', sheet: 'assassin-charge', frames: [2, 1], frameRate: 6, repeat: -1 },
    { key: 'assassin-strike', sheet: 'assassin-charge', frames: [3, 4, 5, 5, 6], frameRate: 14, repeat: 0 },
  ];
  for (const def of held) {
    if (!scene.anims.exists(def.key)) {
      scene.anims.create({
        key: def.key, frames: scene.anims.generateFrameNumbers(def.sheet, { frames: def.frames }),
        frameRate: def.frameRate, repeat: def.repeat,
      });
    }
  }
  for (const kind of ['assassin', 'archer'] as const) {
    if (!scene.anims.exists(`${kind}-parry-hit`)) scene.anims.create({ key: `${kind}-parry-hit`, frames: scene.anims.generateFrameNumbers(`${kind}-parry`, { start: 3, end: 4 }), duration: PARRY_ANIM_MS / 2, repeat: 0 });
  }
  if (!scene.anims.exists('archer-parry')) scene.anims.create({ key: 'archer-parry', frames: scene.anims.generateFrameNumbers('archer-parry', { start: 0, end: 4 }), duration: PARRY_ANIM_MS, repeat: 0 });
  for (const kind of ['assassin', 'archer', 'mage'] as const) {
    const key = `${kind}-jump`;
    if (!scene.anims.exists(key)) {
      scene.anims.create({ key, frames: [kind === 'mage' ? { key: 'mage-run', frame: 1 } : { key: `${kind}-jump`, frame: 2 }], frameRate: 1, repeat: 0 });
    }
  }
};

export const makeHeroSprite = (scene: Phaser.Scene, x: number, y: number, scale: number = HERO_SCALE, tint: number = HERO_TINT, kind: HeroKind = 'assassin'): Phaser.GameObjects.Sprite => {
  const sprite = scene.add.sprite(x, y, `${kind}-idle`);
  sprite.setOrigin(...heroOrigin(kind)).setScale(Math.max(1, Math.round(scale))).setTint(tint);
  sprite.play(`${kind}-idle`);
  return sprite;
};

export type WeaponClass = 'assassin' | 'mage' | 'archer';

export const makeWeaponGraphics = (scene: Phaser.Scene, heroClass: WeaponClass): Phaser.GameObjects.Graphics => {
  const weapon = scene.add.graphics();
  if (heroClass === 'archer') {
    weapon.lineStyle(5, 0x6b4a2c, 1);
    weapon.beginPath();
    weapon.arc(6, 0, 34, -1.25, 1.25, false);
    weapon.strokePath();
    weapon.lineStyle(3, 0xd8c49a, 1);
    weapon.lineBetween(-14, 0, 44, 0);
    weapon.fillStyle(0xdfe8f2, 1);
    weapon.fillTriangle(44, -4, 44, 4, 56, 0);
  } else if (heroClass === 'mage') {
    weapon.lineStyle(6, 0x4a2e4c, 1);
    weapon.lineBetween(-18, 30, 26, -34);
    weapon.fillStyle(0xc9a8ff, 1);
    weapon.fillCircle(30, -40, 10);
  } else {
    weapon.fillStyle(0xdfe8f2, 1);
    weapon.fillTriangle(0, -3, 54, 0, 0, 4);
    weapon.fillStyle(0xF2BF4C, 1);
    weapon.fillRect(-3, -9, 5, 18);
    weapon.fillStyle(0x4a2e1c, 1);
    weapon.fillRect(-15, -3, 12, 6);
  }
  weapon.setPosition(16, -46);
  weapon.setRotation(heroClass === 'assassin' ? 0.55 : 0);
  return weapon;
};

export const weaponIdleRotation = (heroClass: WeaponClass, time: number): number =>
  heroClass === 'assassin'
    ? 0.55 + Math.sin(time / 420) * 0.06
    : heroClass === 'archer'
      ? Math.sin(time / 520) * 0.05
      : Math.sin(time / 460) * 0.07;
