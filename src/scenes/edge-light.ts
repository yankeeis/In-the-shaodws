import Phaser from 'phaser';

const OFFSETS: readonly (readonly [number, number])[] = [[-1.6, 0], [1.6, 0], [0, -1.6]];
const COLOR = 0xffe3bd;

export class EdgeLight {
  private readonly copies: Phaser.GameObjects.Sprite[];

  constructor(scene: Phaser.Scene, container: Phaser.GameObjects.Container, private readonly body: Phaser.GameObjects.Sprite) {
    this.copies = OFFSETS.map(() => scene.add.sprite(0, 0, body.texture.key).setTint(COLOR).setTintMode(Phaser.TintModes.FILL).setVisible(false));
    const index = container.getIndex(body);
    this.copies.forEach((copy) => container.addAt(copy, index));
  }

  sync(active: boolean): void {
    const { body } = this;
    const shown = active && body.visible;
    this.copies.forEach((copy, index) => {
      copy.setVisible(shown);
      if (!shown) return;
      const [dx, dy] = OFFSETS[index] ?? [0, 0];
      copy.setTexture(body.texture.key, body.frame.name)
        .setOrigin(body.originX, body.originY)
        .setPosition(body.x + dx, body.y + dy)
        .setScale(body.scaleX, body.scaleY)
        .setFlipX(body.flipX)
        .setAngle(body.angle)
        .setAlpha(body.alpha * 0.42);
    });
  }
}
