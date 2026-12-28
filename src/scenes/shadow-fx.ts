import Phaser from 'phaser';
import { ENEMIES } from '../data/enemies';
import type { EnemyKind } from '../data/enemies';
import type { ShadowDef } from '../data/shadows';

type Origin = (kind: EnemyKind) => readonly [number, number];
type Point = () => { readonly x: number; readonly y: number };

export const SHADOW_VIOLET = 0xa964ff;
const FLAT = -0.36;
const FORM_HEIGHT = 72;
const FORM_MS = 160;
export const SHADOW_FORM_MS = { pounce: 1080, guard: 680, quake: 940 } as const;
const OUTLINE = [[-2, 0], [2, 0], [0, -2], [0, 2]] as const;

export class RareOutline {
  private readonly copies: Phaser.GameObjects.Sprite[];
  constructor(scene: Phaser.Scene, node: Phaser.GameObjects.Container, private readonly body: Phaser.GameObjects.Sprite) {
    this.copies = OUTLINE.map(() => scene.add.sprite(0, 0, body.texture.key).setOrigin(body.originX, body.originY)
      .setTint(SHADOW_VIOLET).setTintMode(Phaser.TintModes.FILL));
    node.addAt(this.copies, 1);
  }
  setVisible(visible: boolean): void { for (const copy of this.copies) copy.setVisible(visible); }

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

export class HeroDouble {
  private readonly copies: Phaser.GameObjects.Sprite[];
  constructor(
    scene: Phaser.Scene, node: Phaser.GameObjects.Container, private readonly body: Phaser.GameObjects.Sprite,
    private readonly heroKind: string, origin: readonly [number, number],
  ) {
    this.copies = [...OUTLINE, [0, 0] as const].map(([x, y], index) => scene.add.sprite(x, y, `${heroKind}-idle`)
      .setOrigin(origin[0], origin[1]).setTint(index < OUTLINE.length ? SHADOW_VIOLET : 0x0b0512).setTintMode(Phaser.TintModes.FILL)
      .setAlpha(index < OUTLINE.length ? 0.42 : 0.88));
    node.addAt(this.copies, 1);
    body.setVisible(false);
  }
  sync(): void {
    const row = this.body.anims.currentAnim?.key.split('-')[1] ?? 'idle';
    for (const copy of this.copies) {
      copy.setFlipX(this.body.flipX);
      const key = `${this.heroKind}-${row}`;
      if (copy.anims.currentAnim?.key !== key || (row !== 'attack' && !copy.anims.isPlaying)) copy.play(key, true);
    }
  }
}

export class ShadowFxLayer {
  private readonly layer: Phaser.GameObjects.Container;
  private readonly label: Phaser.GameObjects.Text;
  private drop: Phaser.GameObjects.Container | null = null;
  private risen: Phaser.GameObjects.Container | null = null;

  constructor(private readonly scene: Phaser.Scene, private readonly origin: Origin, font: string) {
    this.layer = scene.add.container(0, 0).setDepth(9);
    this.label = scene.add.text(0, 0, 'Šešėlis', { fontFamily: font, fontSize: '18px', color: '#d9b8ff' })
      .setOrigin(0.5, 1).setStroke('#17100c', 4).setVisible(false);
    this.layer.add(this.label);
  }

  get transformed(): boolean { return this.risen !== null; }

  follow(camX: number, groundY: number): void { this.layer.setPosition(-camX, groundY); }

  addGhost(ghost: Phaser.GameObjects.Image, x: number, y: number): void {
    this.layer.add(ghost.setPosition(x + ghost.x, y + ghost.y));
    this.scene.tweens.add({ targets: ghost, alpha: 0, duration: 240, onComplete: () => ghost.destroy() });
  }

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

  private become(shadow: ShadowDef, hero: Point, facing: number, onReady: (node: Phaser.GameObjects.Container, size: number) => void): void {
    this.cancel();
    const size = Math.min(1.15, FORM_HEIGHT / ENEMIES[shadow.kind].height);
    const { x, y } = hero();
    const node = this.silhouette(shadow.kind, 0.86).setPosition(x, y + 4).setScale(facing * size, FLAT * size);
    this.risen = node;
    this.scene.tweens.add({ targets: node, scaleY: size, duration: FORM_MS, ease: 'Quad.easeOut', onComplete: () => onReady(node, size) });
  }

  private after(node: Phaser.GameObjects.Container, ms: number, next: () => void): void {
    this.scene.time.delayedCall(ms, () => { if (this.risen === node) next(); });
  }

  private revert(node: Phaser.GameObjects.Container, size: number): void {
    this.scene.tweens.add({
      targets: node, scaleY: FLAT * size, duration: FORM_MS, ease: 'Quad.easeIn',
      onComplete: () => { if (this.risen === node) this.cancel(); },
    });
  }

  private leap(node: Phaser.GameObjects.Container, to: Point, offset: number, ms: number, onLand: () => void): void {
    const from = { x: node.x, y: node.y };
    this.scene.tweens.add({
      targets: { t: 0 }, t: 1, duration: ms,
      onUpdate: (tween) => {
        if (this.risen !== node) return;
        const end = to();
        const t = tween.progress;
        node.setPosition(Phaser.Math.Linear(from.x, end.x + offset, t), Phaser.Math.Linear(from.y, end.y + 4, t) - 150 * t * (1 - t));
      },
      onComplete: () => { if (this.risen === node) onLand(); },
    });
  }

  pounce(shadow: ShadowDef, hero: Point, target: Point, facing: number, onHit: () => void): void {
    this.become(shadow, hero, facing, (node, size) => {
      this.play(node, `${shadow.kind}-run`);
      this.leap(node, target, -facing * 26, 230, () => {
        this.play(node, `${shadow.kind}-attack`);
        onHit();
        this.after(node, 280, () => {
          this.play(node, `${shadow.kind}-run`);
          this.leap(node, hero, 0, 230, () => this.revert(node, size));
        });
      });
    });
  }

  quake(shadow: ShadowDef, hero: Point, facing: number, onHit: () => void): void {
    this.become(shadow, hero, facing, (node, size) => {
      this.play(node, `${shadow.kind}-attack`);
      this.after(node, 280, () => {
        onHit();
        this.after(node, 320, () => this.revert(node, size));
      });
    });
  }

  guard(shadow: ShadowDef, hero: Point, facing: number): void {
    this.become(shadow, hero, facing, (node, size) => {
      this.play(node, `${shadow.kind}-idle`);
      this.after(node, 340, () => this.revert(node, size));
    });
  }

  cancel(): void {
    if (this.risen) this.scene.tweens.killTweensOf(this.risen);
    this.risen?.destroy();
    this.risen = null;
  }
}
