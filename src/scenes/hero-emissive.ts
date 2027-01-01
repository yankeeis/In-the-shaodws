import Phaser from 'phaser';

const PAD = 18;

interface Emitter {
  readonly matches: (r: number, g: number, b: number) => boolean;
  readonly core: string;
  readonly halo: string;
  readonly blur: number;
}

const HERO_EMITTERS: readonly Emitter[] = [
  { matches: (r, g, b) => r > 75 && r > g * 3 && r > b * 3, core: '#ff4048', halo: '#ff1a24', blur: 13 },
  { matches: (r, g, b) => Math.min(r, g, b) > 105 && Math.max(r, g, b) - Math.min(r, g, b) < 70, core: '#7f95b8', halo: '#6f9dff', blur: 10 },
];

const WINDOW_EMITTERS: readonly Emitter[] = [
  { matches: (r, g, b) => r > 200 && g > 120 && r - b > 80, core: '#a8702c', halo: '#ffb040', blur: 18 },
];

export const emissiveTexture = (scene: Phaser.Scene, frame: Phaser.Textures.Frame, textureKey: string, emitters: readonly Emitter[]): string | null => {
  const key = `emissive~${textureKey}~${frame.name}`;
  const { textures } = scene;
  if (textures.exists(key)) return key;
  const { width, height, cutX, cutY } = frame;
  const target = textures.createCanvas(key, width + PAD * 2, height + PAD * 2);
  const probe = document.createElement('canvas');
  probe.width = width;
  probe.height = height;
  const source = probe.getContext('2d', { willReadFrequently: true });
  const mask = document.createElement('canvas');
  mask.width = width;
  mask.height = height;
  const masked = mask.getContext('2d');
  if (!target || !source || !masked) return null;
  source.drawImage(frame.source.image as CanvasImageSource, cutX, cutY, width, height, 0, 0, width, height);
  const pixels = source.getImageData(0, 0, width, height).data;
  for (const emitter of emitters) {
    masked.clearRect(0, 0, width, height);
    masked.fillStyle = emitter.core;
    for (let at = 0; at < pixels.length; at += 4) {
      if ((pixels[at + 3] ?? 0) < 128 || !emitter.matches(pixels[at] ?? 0, pixels[at + 1] ?? 0, pixels[at + 2] ?? 0)) continue;
      masked.fillRect((at / 4) % width, Math.floor(at / 4 / width), 1, 1);
    }
    target.context.shadowColor = emitter.halo;
    target.context.shadowBlur = emitter.blur;
    target.context.drawImage(mask, PAD, PAD);
    target.context.drawImage(mask, PAD, PAD);
    target.context.drawImage(mask, PAD, PAD);
  }
  target.refresh();
  return key;
};

export class HeroEmissive {
  private readonly glow: Phaser.GameObjects.Image;

  constructor(private readonly scene: Phaser.Scene, container: Phaser.GameObjects.Container, private readonly sprite: Phaser.GameObjects.Sprite) {
    this.glow = scene.add.image(0, 0, '__DEFAULT').setBlendMode(Phaser.BlendModes.ADD).setVisible(false);
    container.addAt(this.glow, container.getIndex(sprite) + 1);
  }

  update(time: number): void {
    const { sprite, glow } = this;
    const key = sprite.visible ? emissiveTexture(this.scene, sprite.frame, sprite.texture.key, HERO_EMITTERS) : null;
    glow.setVisible(key !== null);
    if (key === null) return;
    const { width, height } = sprite.frame;
    glow.setTexture(key)
      .setOrigin((sprite.originX * width + PAD) / (width + PAD * 2), (sprite.originY * height + PAD) / (height + PAD * 2))
      .setPosition(sprite.x, sprite.y)
      .setScale(sprite.scaleX, sprite.scaleY)
      .setRotation(sprite.rotation)
      .setFlipX(sprite.flipX)
      .setAlpha(sprite.alpha * (0.8 + Math.sin(time / 320) * 0.2));
  }
}

export class HouseEmissive {
  private readonly glow: Phaser.GameObjects.Image;

  constructor(private readonly scene: Phaser.Scene, private readonly house: Phaser.GameObjects.Image) {
    this.glow = scene.add.image(0, 0, '__DEFAULT').setBlendMode(Phaser.BlendModes.ADD).setDepth(house.depth + 0.01).setVisible(false);
  }

  update(lit: boolean, time: number): void {
    const { house, glow } = this;
    const key = lit && house.visible ? emissiveTexture(this.scene, house.frame, house.texture.key, WINDOW_EMITTERS) : null;
    glow.setVisible(key !== null);
    if (key === null) return;
    const { width, height } = house.frame;
    glow.setTexture(key)
      .setOrigin((house.originX * width + PAD) / (width + PAD * 2), (house.originY * height + PAD) / (height + PAD * 2))
      .setPosition(house.x, house.y)
      .setScale(house.scaleX, house.scaleY)
      .setFlipX(house.flipX)
      .setAlpha(0.85 + Math.sin(time / 130 + house.x) * 0.08 + Math.sin(time / 53) * 0.04);
  }
}
