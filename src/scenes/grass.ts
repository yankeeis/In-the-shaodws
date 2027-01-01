import Phaser from 'phaser';

export interface GrassFrame {
  readonly active: boolean;
  readonly time: number;
  readonly camX: number;
  readonly width: number;
  readonly groundY: number;
  readonly heroX: number;
  readonly groundAt: (worldX: number) => number;
}

interface GrassLayer {
  readonly depth: number;
  readonly spacing: number;
  readonly scale: number;
  readonly sink: number;
  readonly tints: readonly number[];
}

const VARIANTS = 3;
const TEXTURE_WIDTH = 28;
const TEXTURE_HEIGHT = 24;
const BEND_RADIUS = 46;
const LAYERS: readonly GrassLayer[] = [
  { depth: 7.06, spacing: 31, scale: 1.15, sink: 3, tints: [0x5f7a4a, 0x74854c, 0x4d6a48] },
  { depth: 10.2, spacing: 83, scale: 0.8, sink: 6, tints: [0x3c5236, 0x4a5c38] },
];

const textureKey = (variant: number): string => `grass-tuft-${variant}`;

const noise = (index: number, salt: number): number => {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

const drawTuft = (context: CanvasRenderingContext2D, variant: number): void => {
  const blades = 7 + variant;
  for (let blade = 0; blade < blades; blade += 1) {
    const root = 6 + Math.round(noise(blade, variant + 1) * 14);
    const height = 9 + Math.round(noise(blade, variant + 7) * 13);
    const lean = (noise(blade, variant + 13) - 0.5) * 12;
    for (let step = 0; step < height; step += 2) {
      const progress = step / height;
      const shade = Math.round(150 + progress * 105);
      context.fillStyle = `rgb(${shade},${shade},${shade})`;
      context.fillRect(Math.round(root + lean * progress * progress), TEXTURE_HEIGHT - step - 2, progress > 0.6 ? 1 : 2, 2);
    }
  }
};

export class Grass {
  private readonly pools: Phaser.GameObjects.Image[][] = LAYERS.map(() => []);

  constructor(private readonly scene: Phaser.Scene, private readonly still: boolean) {
    for (let variant = 0; variant < VARIANTS; variant += 1) {
      const key = textureKey(variant);
      if (scene.textures.exists(key)) continue;
      const texture = scene.textures.createCanvas(key, TEXTURE_WIDTH, TEXTURE_HEIGHT);
      if (!texture) continue;
      drawTuft(texture.context, variant);
      texture.refresh();
    }
  }

  update(frame: GrassFrame): void {
    LAYERS.forEach((layer, layerIndex) => {
      const pool = this.pools[layerIndex];
      if (!pool) return;
      const first = Math.floor((frame.camX - TEXTURE_WIDTH) / layer.spacing);
      const count = frame.active ? Math.ceil((frame.width + TEXTURE_WIDTH * 2) / layer.spacing) + 1 : 0;
      while (pool.length < count) {
        pool.push(this.scene.add.image(0, 0, textureKey(0)).setOrigin(0.5, 1).setDepth(layer.depth).setScrollFactor(0, 1));
      }
      pool.forEach((image, slot) => {
        image.setVisible(slot < count);
        if (slot >= count) return;
        const index = first + slot;
        const worldX = index * layer.spacing + noise(index, layerIndex + 2) * layer.spacing * 0.8;
        const variant = Math.floor(noise(index, layerIndex + 3) * VARIANTS);
        const wind = this.still ? 0 : Math.sin(frame.time / 620 + worldX / 90) * 0.12 + Math.sin(frame.time / 230 + index) * 0.04;
        const offset = worldX - frame.heroX;
        const push = Math.abs(offset) < BEND_RADIUS ? (1 - Math.abs(offset) / BEND_RADIUS) * 0.75 * (offset < 0 ? -1 : 1) : 0;
        image.setTexture(textureKey(variant))
          .setTint(layer.tints[index % layer.tints.length < 0 ? 0 : index % layer.tints.length] ?? 0x5f7a4a)
          .setScale(layer.scale * (0.8 + noise(index, layerIndex + 5) * 0.5))
          .setPosition(worldX - frame.camX, frame.groundY + frame.groundAt(worldX) + layer.sink)
          .setRotation(wind + push);
      });
    });
  }
}
