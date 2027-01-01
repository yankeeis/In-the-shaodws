import Phaser from 'phaser';
import type { GrassFrame } from './grass';

const KEY = 'swamp-reeds';
const FRAME_WIDTH = 67;
const FRAME_HEIGHT = 84;
const VARIANTS = 4;
const SPACING = 330;
const SINK = 5;
const DEPTH = 7.04;
const BEND_RADIUS = 54;

const noise = (index: number, salt: number): number => {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

export class Reeds {
  private readonly pool: Phaser.GameObjects.Image[] = [];

  static preload(scene: Phaser.Scene): void {
    scene.load.spritesheet(KEY, 'assets/fx/reeds.png', { frameWidth: FRAME_WIDTH, frameHeight: FRAME_HEIGHT });
  }

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly still: boolean,
    private readonly inSwamp: (worldX: number) => boolean,
  ) {}

  update(frame: GrassFrame): void {
    const first = Math.floor((frame.camX - FRAME_WIDTH) / SPACING) - 1;
    const count = frame.active ? Math.ceil((frame.width + FRAME_WIDTH * 2) / SPACING) + 3 : 0;
    while (this.pool.length < count) {
      this.pool.push(this.scene.add.image(0, 0, KEY, 0).setOrigin(0.5, 1).setDepth(DEPTH).setScrollFactor(0, 1));
    }
    this.pool.forEach((image, slot) => {
      const index = first + slot;
      const worldX = index * SPACING + noise(index, 11) * SPACING * 0.6;
      const visible = slot < count && this.inSwamp(worldX);
      image.setVisible(visible);
      if (!visible) return;
      const wind = this.still ? 0 : Math.sin(frame.time / 760 + worldX / 110) * 0.07 + Math.sin(frame.time / 290 + index) * 0.02;
      const offset = worldX - frame.heroX;
      const push = Math.abs(offset) < BEND_RADIUS ? (1 - Math.abs(offset) / BEND_RADIUS) * 0.34 * (offset < 0 ? -1 : 1) : 0;
      image.setFrame(Math.floor(noise(index, 17) * VARIANTS))
        .setFlipX(noise(index, 23) > 0.5)
        .setScale(0.8 + noise(index, 29) * 0.35)
        .setPosition(worldX - frame.camX, frame.groundY + frame.groundAt(worldX) + SINK)
        .setRotation(wind + push);
    });
  }
}
