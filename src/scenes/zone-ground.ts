import Phaser from 'phaser';

export interface GroundSpan {
  readonly zone: string;
  readonly fromX: number;
  readonly toX: number;
}

export interface ZoneGroundFrame {
  readonly camX: number;
  readonly groundY: number;
  readonly groundAt: (worldX: number) => number;
}

const ZONES: readonly string[] = ['orutar', 'shoketh', 'umdul', 'nashum', 'veinash'];
const SLICE = 18;
const ABOVE_SURFACE = 14;

const textureKey = (zone: string): string => `ground-${zone}`;

export const hasPaintedGround = (zone: string): boolean => ZONES.includes(zone);

export class ZoneGround {
  private readonly slices: Phaser.GameObjects.TileSprite[] = [];
  private hidden = false;

  setHidden(hidden: boolean): void { this.hidden = hidden; }

  constructor(private readonly scene: Phaser.Scene, private readonly depth: number, private readonly spans: readonly GroundSpan[]) {}

  static preload(scene: Phaser.Scene): void {
    for (const zone of ZONES) {
      const key = textureKey(zone);
      if (!scene.textures.exists(key)) scene.load.image(key, `assets/fx/${key}.png`);
    }
  }

  update(frame: ZoneGroundFrame): void {
    let used = 0;
    for (const span of this.spans) {
      if (this.hidden || !hasPaintedGround(span.zone)) continue;
      const first = Math.floor(Math.max(span.fromX, frame.camX - SLICE) / SLICE);
      const end = Math.min(span.toX, frame.camX + this.scene.scale.width + SLICE);
      for (let column = first; column * SLICE < end; column += 1) {
        const from = Math.max(span.fromX, column * SLICE);
        const width = Math.min(span.toX, (column + 1) * SLICE) - from;
        if (width <= 0) continue;
        this.place(this.slice(used), textureKey(span.zone), from, width, frame);
        used += 1;
      }
    }
    for (let index = used; index < this.slices.length; index += 1) this.slices[index]?.setVisible(false);
  }

  private place(slice: Phaser.GameObjects.TileSprite, key: string, from: number, width: number, frame: ZoneGroundFrame): void {
    if (slice.texture.key !== key) slice.setTexture(key);
    slice.setVisible(true)
      .setSize(width, this.scene.textures.get(key).getSourceImage().height)
      .setPosition(from - frame.camX, frame.groundY + frame.groundAt(from + width / 2) - ABOVE_SURFACE);
    slice.tilePositionX = from;
  }

  private slice(index: number): Phaser.GameObjects.TileSprite {
    const existing = this.slices[index];
    if (existing) return existing;
    const key = textureKey('orutar');
    const height = this.scene.textures.get(key).getSourceImage().height;
    const created = this.scene.add.tileSprite(0, 0, SLICE, height, key).setOrigin(0, 0).setDepth(this.depth).setScrollFactor(0, 1);
    this.slices.push(created);
    return created;
  }
}
