import Phaser from 'phaser';
import type { GrassFrame } from './grass';

const KEY = 'cave-props';
const GLOW_KEY = 'cave-glow';
const FRAME_WIDTH = 141;
const FRAME_HEIGHT = 136;
const GLOW_SIZE = 128;

interface PropLayer {
  readonly frames: readonly number[];
  readonly spacing: number;
  readonly offset: number;
  readonly depth: number;
  readonly sink: number;
  readonly glowTint: number;
  readonly glowLift: number;
  readonly glowFrames: readonly number[];
}

interface PropSlot {
  readonly image: Phaser.GameObjects.Image;
  readonly glow: Phaser.GameObjects.Image;
}

const LAYERS: readonly PropLayer[] = [
  { frames: [3, 4, 3, 5], spacing: 940, offset: 240, depth: 5.4, sink: 4, glowTint: 0xffa040, glowLift: 66, glowFrames: [4] },
  { frames: [0, 1, 2, 1], spacing: 470, offset: 40, depth: 5.6, sink: 4, glowTint: 0x4aa8ff, glowLift: 26, glowFrames: [0, 1, 2] },
];

const noise = (index: number, salt: number): number => {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

export class CaveProps {
  private readonly pools: PropSlot[][] = LAYERS.map(() => []);

  static preload(scene: Phaser.Scene): void {
    scene.load.spritesheet(KEY, 'assets/fx/cave-props.png', { frameWidth: FRAME_WIDTH, frameHeight: FRAME_HEIGHT });
  }

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly still: boolean,
    private readonly inCave: (worldX: number) => boolean,
  ) {
    if (scene.textures.exists(GLOW_KEY)) return;
    const texture = scene.textures.createCanvas(GLOW_KEY, GLOW_SIZE, GLOW_SIZE);
    if (!texture) return;
    const half = GLOW_SIZE / 2;
    const gradient = texture.context.createRadialGradient(half, half, 0, half, half, half);
    gradient.addColorStop(0, 'rgba(255,255,255,0.9)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    texture.context.fillStyle = gradient;
    texture.context.fillRect(0, 0, GLOW_SIZE, GLOW_SIZE);
    texture.refresh();
  }

  update(frame: GrassFrame): void {
    LAYERS.forEach((layer, layerIndex) => {
      const pool = this.pools[layerIndex];
      if (!pool) return;
      const first = Math.floor((frame.camX - FRAME_WIDTH) / layer.spacing) - 1;
      const count = frame.active ? Math.ceil((frame.width + FRAME_WIDTH * 2) / layer.spacing) + 3 : 0;
      while (pool.length < count) {
        pool.push({
          image: this.scene.add.image(0, 0, KEY, 0).setOrigin(0.5, 1).setDepth(layer.depth).setScrollFactor(0, 1),
          glow: this.scene.add.image(0, 0, GLOW_KEY).setDepth(layer.depth + 0.05).setScrollFactor(0, 1)
            .setBlendMode(Phaser.BlendModes.ADD),
        });
      }
      pool.forEach(({ image, glow }, slot) => {
        const index = first + slot;
        const worldX = index * layer.spacing + layer.offset + noise(index, layerIndex + 31) * layer.spacing * 0.35;
        const variant = layer.frames[((index % layer.frames.length) + layer.frames.length) % layer.frames.length] ?? 0;
        const visible = slot < count && this.inCave(worldX);
        const lit = visible && layer.glowFrames.includes(variant);
        image.setVisible(visible);
        glow.setVisible(lit);
        if (!visible) return;
        const x = worldX - frame.camX;
        const y = frame.groundY + frame.groundAt(worldX) + layer.sink;
        image.setFrame(variant).setPosition(x, y);
        if (!lit) return;
        const pulse = this.still ? 0 : Math.sin(frame.time / 700 + index * 2.1) * 0.05;
        glow.setPosition(x, y - layer.glowLift).setTint(layer.glowTint).setScale(1).setAlpha(0.28 + pulse);
      });
    });
  }
}
