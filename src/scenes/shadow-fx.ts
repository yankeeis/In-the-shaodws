import Phaser from 'phaser';
import { ENEMIES } from '../data/enemies';
import type { EnemyKind } from '../data/enemies';
import type { ShadowDef } from '../data/shadows';

type Origin = (kind: EnemyKind) => readonly [number, number];
type Point = () => { readonly x: number; readonly y: number };

export const SHADOW_VIOLET = 0xa964ff;
const FLAT = -0.36;
const OUTLINE = [[-2, 0], [2, 0], [0, -2], [0, 2]] as const;

export class RareOutline {
  private readonly copies: Phaser.GameObjects.Sprite[];
  constructor(scene: Phaser.Scene, node: Phaser.GameObjects.Container, private readonly body: Phaser.GameObjects.Sprite) {
    this.copies = OUTLINE.map(() => scene.add.sprite(0, 0, body.texture.key).setOrigin(body.originX, body.originY)
      .setTint(SHADOW_VIOLET).setTintMode(Phaser.TintModes.FILL));
    node.addAt(this.copies, 1);
  }
  sync(time: number): void {
    const { body } = this;
    this.copies.forEach((copy, index) => {
      const [dx, dy] = OUTLINE[index] ?? [0, 0];
      copy.setTexture(body.texture.key, body.frame.name).setPosition(body.x + dx, body.y + dy)
        .setScale(body.scaleX, body.scaleY).setFlipX(body.flipX).setAngle(body.angle)
        .setAlpha(body.alpha * (0.72 + 0.28 * Math.sin(time / 260)));
    });
  }
}

export class ShadowFxLayer {
  private readonly layer: Phaser.GameObjects.Container;
  private readonly label: Phaser.GameObjects.Text;
  private under: Phaser.GameObjects.Container | null = null;
  private drop: Phaser.GameObjects.Container | null = null;
  private risen: Phaser.GameObjects.Container | null = null;
  private guarding = false;

  constructor(private readonly scene: Phaser.Scene, private readonly origin: Origin, font: string) {
    this.layer = scene.add.container(0, 0).setDepth(9);
    this.label = scene.add.text(0, 0, 'Šešėlis', { fontFamily: font, fontSize: '18px', color: '#d9b8ff' })
      .setOrigin(0.5, 1).setStroke('#17100c', 4).setVisible(false);
    this.layer.add(this.label);
  }

  follow(camX: number, groundY: number): void { this.layer.setPosition(-camX, groundY); }

  private silhouette(kind: EnemyKind, alpha: number): Phaser.GameObjects.Container {
    const [ox, oy] = this.origin(kind);
    const make = (x: number, y: number): Phaser.GameObjects.Sprite =>
      this.scene.add.sprite(x, y, `${kind}-idle`, 0).setOrigin(ox, oy);
    const node = this.scene.add.container(0, 0, [
      ...OUTLINE.map(([x, y]) => make(x, y).setTint(SHADOW_VIOLET).setTintMode(Phaser.TintModes.FILL).setAlpha(0.42)),
      make(0, 0).setTint(0x0b0512).setTintMode(Phaser.TintModes.FILL).setAlpha(alpha),
    ]);
    this.layer.add(node);
    return node;
  }

  private play(node: Phaser.GameObjects.Container, key: string): void {
    for (const child of node.list) if (child instanceof Phaser.GameObjects.Sprite) child.play(key, true);
  }

  setEquipped(shadow: ShadowDef | null): void {
    this.cancel();
    this.under?.destroy();
    this.under = shadow ? this.silhouette(shadow.kind, 0.86) : null;
    this.under?.setData('size', shadow ? Math.min(1, 64 / ENEMIES[shadow.kind].height) : 1);
  }

  update(hero: { readonly x: number; readonly y: number }, facing: number, visible: boolean): void {
    if (this.under) {
      const size = Number(this.under.getData('size')) || 1;
      this.under.setPosition(hero.x, hero.y + 2).setScale(facing * size, FLAT * size).setVisible(visible && !this.risen);
    }
    if (this.risen && this.guarding) this.risen.setX(hero.x - facing * 16).setY(hero.y + 4);
  }

  showDrop(shadow: ShadowDef, x: number, y: number): void {
    this.hideDrop();
    const size = Math.min(1.2, 84 / ENEMIES[shadow.kind].height);
    this.drop = this.silhouette(shadow.kind, 0.85).setPosition(x, y + 2).setScale(size, FLAT * size);
    this.label.setPosition(x, y - 30).setVisible(true);
    this.scene.tweens.add({ targets: this.drop, alpha: { from: 0.55, to: 1 }, duration: 620, yoyo: true, repeat: -1 });
  }

  hideDrop(): void {
    if (this.drop) this.scene.tweens.killTweensOf(this.drop);
    this.drop?.destroy();
    this.drop = null;
    this.label.setVisible(false);
  }

  private rise(shadow: ShadowDef, at: Point, facing: number, height: number, onUp: (node: Phaser.GameObjects.Container, size: number) => void): void {
    this.cancel();
    const size = Math.min(1.15, height / ENEMIES[shadow.kind].height);
    const { x, y } = at();
    const node = this.silhouette(shadow.kind, 0.86).setPosition(x, y + 2).setScale(facing * size, FLAT * size);
    this.risen = node;
    this.scene.tweens.add({ targets: node, scaleY: size, duration: 240, ease: 'Back.easeOut', onComplete: () => onUp(node, size) });
  }

  private sink(node: Phaser.GameObjects.Container, size: number, hero: Point): void {
    if (this.risen !== node) return;
    this.guarding = false;
    const from = { x: node.x, y: node.y };
    this.scene.tweens.add({
      targets: node, scaleY: FLAT * size, duration: 260, ease: 'Quad.easeIn',
      onUpdate: (tween) => {
        const to = hero();
        node.setPosition(Phaser.Math.Linear(from.x, to.x, tween.progress), Phaser.Math.Linear(from.y, to.y + 2, tween.progress));
      },
      onComplete: () => { if (this.risen === node) this.cancel(); },
    });
  }

  pounce(shadow: ShadowDef, hero: Point, target: Point, facing: number, onHit: () => void): void {
    this.rise(shadow, hero, facing, 60, (node, size) => {
      this.play(node, `${shadow.kind}-run`);
      const from = { x: node.x, y: node.y };
      this.scene.tweens.add({
        targets: { t: 0 }, t: 1, duration: 240,
        onUpdate: (tween) => {
          const to = target();
          const t = tween.progress;
          node.setPosition(Phaser.Math.Linear(from.x, to.x - facing * 26, t), Phaser.Math.Linear(from.y, to.y, t) - 150 * t * (1 - t));
        },
        onComplete: () => {
          if (this.risen !== node) return;
          this.play(node, `${shadow.kind}-attack`);
          onHit();
          this.scene.time.delayedCall(380, () => this.sink(node, size, hero));
        },
      });
    });
  }

  quake(shadow: ShadowDef, hero: Point, facing: number, onHit: () => void): void {
    this.rise(shadow, hero, facing, 104, (node, size) => {
      this.play(node, `${shadow.kind}-attack`);
      this.scene.time.delayedCall(280, () => {
        if (this.risen !== node) return;
        onHit();
        this.scene.time.delayedCall(420, () => this.sink(node, size, hero));
      });
    });
  }

  guard(shadow: ShadowDef, hero: Point, facing: number): void {
    this.rise(shadow, hero, facing, 104, (node) => { this.play(node, `${shadow.kind}-idle`); });
    this.guarding = true;
  }

  endGuard(hero: Point): void {
    if (this.risen && this.guarding) this.sink(this.risen, Math.abs(this.risen.scaleX), hero);
  }

  cancel(): void {
    if (this.risen) this.scene.tweens.killTweensOf(this.risen);
    this.risen?.destroy();
    this.risen = null;
    this.guarding = false;
  }
}
