import Phaser from 'phaser';

export interface SwampGroundFrame {
  readonly fromX: number;
  readonly toX: number;
  readonly camX: number;
  readonly groundY: number;
  readonly groundAt: (worldX: number) => number;
}

const TEXTURE = 'ground-swamp';
const SLICE = 18;
const ABOVE_SURFACE = 14;

export class SwampGround {
  private readonly slices: Phaser.GameObjects.TileSprite[] = [];

  constructor(private readonly scene: Phaser.Scene, private readonly depth: number) {}

  static preload(scene: Phaser.Scene): void {
    if (!scene.textures.exists(TEXTURE)) scene.load.image(TEXTURE, 'assets/fx/ground-swamp.png');
  }

  update(frame: SwampGroundFrame): void {
    const first = Math.floor(Math.max(frame.fromX, frame.camX - SLICE) / SLICE);
    const end = Math.min(frame.toX, frame.camX + this.scene.scale.width + SLICE);
    let used = 0;
    for (let column = first; column * SLICE < end; column += 1) {
      const from = Math.max(frame.fromX, column * SLICE);
      const width = Math.min(frame.toX, (column + 1) * SLICE) - from;
      if (width <= 0) continue;
      const slice = this.slice(used);
      used += 1;
      slice.setVisible(true).setSize(width, slice.height)
        .setPosition(from - frame.camX, frame.groundY + frame.groundAt(from + width / 2) - ABOVE_SURFACE);
      slice.tilePositionX = from;
    }
    for (let index = used; index < this.slices.length; index += 1) this.slices[index]?.setVisible(false);
  }

  private slice(index: number): Phaser.GameObjects.TileSprite {
    const existing = this.slices[index];
    if (existing) return existing;
    const height = this.scene.textures.get(TEXTURE).getSourceImage().height;
    const created = this.scene.add.tileSprite(0, 0, SLICE, height, TEXTURE).setOrigin(0, 0).setDepth(this.depth).setScrollFactor(0);
    this.slices.push(created);
    return created;
  }
}
