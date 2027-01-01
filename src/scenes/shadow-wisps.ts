import Phaser from 'phaser';

export interface WispPoint {
  readonly x: number;
  readonly y: number;
}

interface Wisp {
  readonly image: Phaser.GameObjects.Image;
  readonly from: WispPoint;
  readonly burstX: number;
  readonly burstY: number;
  readonly startAt: number;
  readonly duration: number;
  readonly size: number;
}

const TEXTURE = 'shadow-soul';
const COUNT = 3;
const FRAMES = 8;
const FRAME_MS = 80;
const DEPTH = 10.6;

export class ShadowWisps {
  private wisps: Wisp[] = [];

  constructor(private readonly scene: Phaser.Scene) {}

  static preload(scene: Phaser.Scene): void {
    if (!scene.textures.exists(TEXTURE)) scene.load.spritesheet(TEXTURE, 'assets/fx/shadow-soul.png', { frameWidth: 64, frameHeight: 56 });
  }

  burst(from: WispPoint, time: number): void {
    for (let index = 0; index < COUNT; index += 1) {
      const angle = (index / COUNT) * Math.PI * 2 + Math.random() * 0.6;
      const reach = 44 + Math.random() * 36;
      this.wisps.push({
        image: this.scene.add.image(-100, -100, TEXTURE, 0).setOrigin(0.82, 0.52).setVisible(false).setDepth(DEPTH).setScrollFactor(0),
        from,
        burstX: Math.cos(angle) * reach,
        burstY: Math.sin(angle) * reach * 0.7 - 22,
        startAt: time + index * 110,
        duration: 820 + Math.random() * 220,
        size: 0.75 + Math.random() * 0.3,
      });
    }
  }

  update(time: number, camX: number, groundY: number, target: WispPoint): void {
    this.wisps = this.wisps.filter((wisp) => {
      const progress = Phaser.Math.Clamp((time - wisp.startAt) / wisp.duration, 0, 1);
      if (progress >= 1) {
        wisp.image.destroy();
        return false;
      }
      const startX = wisp.from.x - camX;
      const midX = startX + wisp.burstX;
      const startY = wisp.from.y + groundY;
      const midY = startY + wisp.burstY;
      const rest = 1 - progress;
      const pull = progress * progress;
      const x = rest * rest * startX + 2 * rest * progress * midX + pull * target.x;
      const y = rest * rest * startY + 2 * rest * progress * midY + pull * target.y;
      const angle = Math.atan2(
        rest * (midY - startY) + progress * (target.y - midY),
        rest * (midX - startX) + progress * (target.x - midX),
      );
      wisp.image
        .setVisible(time >= wisp.startAt)
        .setFrame(Math.floor(Math.max(0, time - wisp.startAt) / FRAME_MS) % FRAMES)
        .setPosition(x, y)
        .setRotation(angle)
        .setFlipY(Math.cos(angle) < 0)
        .setScale(wisp.size * (1 - pull * 0.5))
        .setAlpha(1 - pull * pull * 0.4);
      return true;
    });
  }
}
