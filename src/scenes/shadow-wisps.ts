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

const TEXTURE = 'shadow-wisp';
const SIZE = 24;
const COUNT = 14;
const DEPTH = 10.6;

export class ShadowWisps {
  private wisps: Wisp[] = [];

  constructor(private readonly scene: Phaser.Scene) {
    if (scene.textures.exists(TEXTURE)) return;
    const texture = scene.textures.createCanvas(TEXTURE, SIZE, SIZE);
    if (!texture) return;
    const { context } = texture;
    const gradient = context.createRadialGradient(SIZE / 2, SIZE / 2, 0, SIZE / 2, SIZE / 2, SIZE / 2);
    gradient.addColorStop(0, 'rgba(4,2,10,1)');
    gradient.addColorStop(0.45, 'rgba(16,8,32,0.95)');
    gradient.addColorStop(0.72, 'rgba(126,72,196,0.6)');
    gradient.addColorStop(1, 'rgba(126,72,196,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, SIZE, SIZE);
    texture.refresh();
  }

  burst(from: WispPoint, time: number): void {
    for (let index = 0; index < COUNT; index += 1) {
      const angle = (index / COUNT) * Math.PI * 2 + Math.random() * 0.6;
      const reach = 24 + Math.random() * 34;
      this.wisps.push({
        image: this.scene.add.image(-100, -100, TEXTURE).setDepth(DEPTH).setScrollFactor(0),
        from,
        burstX: Math.cos(angle) * reach,
        burstY: Math.sin(angle) * reach * 0.7 - 22,
        startAt: time + index * 18,
        duration: 620 + Math.random() * 260,
        size: 0.55 + Math.random() * 0.7,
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
      wisp.image
        .setVisible(time >= wisp.startAt)
        .setPosition(
          rest * rest * startX + 2 * rest * progress * midX + pull * target.x,
          rest * rest * startY + 2 * rest * progress * midY + pull * target.y,
        )
        .setScale(wisp.size * (1 - pull * 0.6))
        .setAlpha(1 - pull * pull * 0.5);
      return true;
    });
  }
}
