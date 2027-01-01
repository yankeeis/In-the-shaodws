import Phaser from 'phaser';
import { SCARF_ANCHORS } from '../game/scarf-anchors';

const TEXTURE = 'hero-scarf';
const FRAMES = 8;
const ORIGIN_X = 45 / 48;
const ORIGIN_Y = 14.5 / 36;
const IDLE_FRAME_MS = 115;
const MOVING_FRAME_MS = 70;

export class HeroScarf {
  private readonly scarf: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, container: Phaser.GameObjects.Container, private readonly sprite: Phaser.GameObjects.Sprite) {
    this.scarf = scene.add.image(0, 0, TEXTURE, 0).setVisible(false);
    container.addAt(this.scarf, container.getIndex(sprite));
  }

  static preload(scene: Phaser.Scene): void {
    if (!scene.textures.exists(TEXTURE)) scene.load.spritesheet(TEXTURE, 'assets/fx/scarf.png', { frameWidth: 48, frameHeight: 36 });
  }

  update(time: number): void {
    const { sprite, scarf } = this;
    const anchor = SCARF_ANCHORS[sprite.texture.key]?.[Number(sprite.frame.name)] ?? null;
    const shown = anchor !== null && sprite.visible && sprite.rotation === 0;
    scarf.setVisible(shown);
    if (!shown) return;
    const [x, y] = anchor;
    const { width, height } = sprite.frame;
    const localX = sprite.flipX ? width - x : x;
    const still = sprite.texture.key.endsWith('-idle');
    scarf
      .setFrame(Math.floor(time / (still ? IDLE_FRAME_MS : MOVING_FRAME_MS)) % FRAMES)
      .setFlipX(sprite.flipX)
      .setOrigin(sprite.flipX ? 1 - ORIGIN_X : ORIGIN_X, ORIGIN_Y)
      .setPosition(sprite.x + (localX - sprite.originX * width) * sprite.scaleX, sprite.y + (y - sprite.originY * height) * sprite.scaleY)
      .setScale(sprite.scaleX, sprite.scaleY)
      .setAlpha(sprite.alpha);
  }
}
