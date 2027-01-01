import Phaser from 'phaser';
import { DAGGER_BLADES } from '../game/dagger-blade';

export class DaggerGlow {
  private readonly lines: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, container: Phaser.GameObjects.Container, private readonly sprite: Phaser.GameObjects.Sprite) {
    this.lines = scene.add.graphics().setBlendMode(Phaser.BlendModes.ADD);
    container.addAt(this.lines, container.getIndex(sprite) + 1);
  }

  update(color: number, time: number): void {
    this.lines.clear();
    const { sprite } = this;
    const blade = DAGGER_BLADES[sprite.texture.key]?.[Number(sprite.frame.name)];
    if (!blade || !sprite.visible || sprite.rotation !== 0) return;
    const [x1, y1, x2, y2] = blade;
    const width = sprite.frame.width;
    const left = sprite.x - sprite.originX * width;
    const top = sprite.y - sprite.originY * sprite.frame.height;
    const localX = (x: number): number => left + (sprite.flipX ? width - x : x);
    const pulse = 0.85 + Math.sin(time / 300) * 0.15;
    for (const [thickness, alpha] of [[4, 0.16], [1, 0.75]] as const) {
      this.lines.lineStyle(thickness, color, alpha * pulse * sprite.alpha);
      this.lines.lineBetween(localX(x1), top + y1, localX(x2), top + y2);
    }
  }
}
