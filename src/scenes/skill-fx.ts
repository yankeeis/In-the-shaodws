import Phaser from 'phaser';
import type { SkillKind } from '../game/skills';
import { SKILL_FX, SKILLS } from '../game/skills';
import { SKILL_SPRITES, SKILL_SPRITE_ORIGIN_X, SKILL_SPRITE_ORIGIN_Y } from '../game/skill-sprites';

export type FxAnchor = 'centre' | 'bottom';

interface FxStrip {
  readonly frameWidth: number;
  readonly frameHeight: number;
  readonly frames: number;
  readonly fps: number;
  readonly loop: boolean;
  readonly anchor: FxAnchor;
}

const once = (frameWidth: number, frameHeight: number, frames: number, fps: number, anchor: FxAnchor = 'centre'): FxStrip =>
  ({ frameWidth, frameHeight, frames, fps, loop: false, anchor });
const loop = (frameWidth: number, frameHeight: number, frames: number, fps: number): FxStrip =>
  ({ frameWidth, frameHeight, frames, fps, loop: true, anchor: 'centre' });

export const FX_STRIPS = {
  slash: once(72, 64, 5, 22),
  cross: once(72, 68, 6, 20),
  blood: once(56, 50, 6, 18),
  smoke: once(74, 60, 6, 16, 'bottom'),
  dagger: loop(19, 7, 1, 1),
  crescent: loop(37, 66, 1, 1),
  arrow: loop(18, 5, 1, 1),
  'arrow-gold': loop(18, 5, 1, 1),
  'arrow-fall': loop(14, 34, 1, 1),
  'arrow-fire': loop(18, 7, 3, 14),
  pierce: loop(60, 20, 3, 16),
  boom: once(128, 100, 6, 15),
  'slash-big': once(192, 128, 6, 14, 'bottom'),
  fireball: loop(52, 40, 4, 14),
  bolt: loop(32, 24, 4, 14),
  firepop: once(112, 90, 6, 16),
  boltpop: once(46, 40, 4, 20),
  'ice-a': once(88, 48, 6, 12, 'bottom'),
  'ice-b': once(88, 48, 6, 12, 'bottom'),
  iceblock: once(88, 76, 4, 14, 'bottom'),
  star: loop(104, 88, 3, 14),
  impact: once(148, 108, 6, 13, 'bottom'),
  spark: once(36, 36, 5, 24),
  rune: loop(230, 30, 2, 5),
  'pip-assassin': loop(9, 9, 1, 1),
  'pip-archer': loop(9, 9, 1, 1),
  'pip-mage': loop(9, 9, 1, 1),
} as const satisfies Record<string, FxStrip>;

export type FxName = keyof typeof FX_STRIPS;
export const fxKey = (name: FxName): string => `fx-${name}`;
export const fxFile = (name: FxName): string => `assets/fx/${name}.png`;
const FX_NAMES = Object.keys(FX_STRIPS) as FxName[];

interface CastFrame { readonly frame: number; readonly ms: number }

const EVEN = (frames: readonly number[], totalMs: number): CastFrame[] =>
  frames.map((frame) => ({ frame, ms: totalMs / frames.length }));

const windup = (kind: SkillKind): number => SKILL_FX[kind].windupMs;

export const CAST_FRAMES: Record<SkillKind, readonly CastFrame[]> = {
  'shadow-dash': [...EVEN([0, 1], windup('shadow-dash')), ...EVEN([2, 3, 5], 260), { frame: 0, ms: 130 }],
  'dagger-fan': [...EVEN([0, 1, 2], windup('dagger-fan')), ...EVEN([3, 4, 3, 4, 3], 450), { frame: 5, ms: 120 }],
  'death-dance': [{ frame: 0, ms: 90 }, { frame: 1, ms: 90 }, { frame: 2, ms: 820 }, { frame: 3, ms: 160 }, { frame: 4, ms: 100 }, { frame: 5, ms: 160 }],
  'piercing-arrow': [...EVEN([0, 1, 2, 3], windup('piercing-arrow')), { frame: 4, ms: 130 }, { frame: 5, ms: 120 }],
  'arrow-rain': [...EVEN([0, 1, 2, 3, 4], windup('arrow-rain')), { frame: 5, ms: 450 }],
  'explosive-arrow': [...EVEN([0, 1, 2], windup('explosive-arrow')), { frame: 3, ms: 130 }, { frame: 4, ms: 160 }],
  fireball: [...EVEN([0, 1, 3, 4], windup('fireball')), { frame: 2, ms: 160 }, { frame: 0, ms: 180 }],
  'frost-ring': [...EVEN([0, 1], windup('frost-ring') - 70), { frame: 2, ms: 70 }, { frame: 4, ms: 180 }, { frame: 5, ms: 260 }],
  starfall: [...EVEN([0, 1, 2, 3], windup('starfall')), ...EVEN([4, 5, 4, 5, 4, 5], 580)],
};

export const castAnimKey = (kind: SkillKind): string => `cast-${kind}`;
export const isCastTexture = (key: string): boolean => key.startsWith('skill-');

export const loadSkillFx = (scene: Phaser.Scene): void => {
  for (const name of FX_NAMES) {
    const { frameWidth, frameHeight } = FX_STRIPS[name];
    if (!scene.textures.exists(fxKey(name))) scene.load.spritesheet(fxKey(name), fxFile(name), { frameWidth, frameHeight });
  }
};

export const makeSkillFxAnims = (scene: Phaser.Scene): void => {
  for (const name of FX_NAMES) {
    const key = fxKey(name);
    const strip = FX_STRIPS[name];
    if (scene.anims.exists(key) || !scene.textures.exists(key)) continue;
    scene.anims.create({
      key, frames: scene.anims.generateFrameNumbers(key, { start: 0, end: strip.frames - 1 }),
      frameRate: strip.fps, repeat: strip.loop ? -1 : 0,
    });
  }
  for (const def of Object.values(SKILLS).flat()) {
    const key = castAnimKey(def.kind);
    const texture = SKILL_SPRITES[def.kind].key;
    if (scene.anims.exists(key) || !scene.textures.exists(texture)) continue;
    scene.anims.create({
      key, repeat: 0, frameRate: 1000,
      frames: CAST_FRAMES[def.kind].map(({ frame, ms }) => ({ key: texture, frame, duration: ms })),
    });
  }
};

interface PlayOptions {
  readonly facing?: number;
  readonly scale?: number;
  readonly tint?: number;
  readonly behind?: boolean;
  readonly rotation?: number;
  readonly alpha?: number;
}

interface FlightOptions {
  readonly durationMs: number;
  readonly arc?: number;
  readonly trail?: readonly number[];
  readonly trailEveryMs?: number;
  readonly scale?: number;
  readonly fixedRotation?: number;
  readonly flipX?: boolean;
  readonly ease?: string;
}

export interface FxPoint { readonly x: number; readonly y: number }

export class SkillFxLayer {
  private readonly back: Phaser.GameObjects.Container;
  private readonly front: Phaser.GameObjects.Container;
  private readonly scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.back = scene.add.container(0, 0).setDepth(7.5);
    this.front = scene.add.container(0, 0).setDepth(26);
  }

  follow(camX: number, groundY: number): void {
    this.back.setPosition(-camX, groundY);
    this.front.setPosition(-camX, groundY);
  }

  sprite(name: FxName, x: number, y: number, options: PlayOptions = {}): Phaser.GameObjects.Sprite {
    const { facing = 1, scale = 1, tint, behind = false, rotation = 0, alpha = 1 } = options;
    const strip = FX_STRIPS[name];
    const node = this.scene.add.sprite(x, y, fxKey(name), 0)
      .setOrigin(0.5, strip.anchor === 'bottom' ? 1 : 0.5)
      .setFlipX(facing < 0).setScale(scale).setRotation(rotation).setAlpha(alpha);
    if (tint !== undefined) node.setTint(tint);
    (behind ? this.back : this.front).add(node);
    if (strip.frames > 1) node.play(fxKey(name));
    return node;
  }

  play(name: FxName, x: number, y: number, options: PlayOptions = {}): void {
    const node = this.sprite(name, x, y, options);
    node.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => node.destroy());
  }

  shards(x: number, y: number, palette: readonly number[], count: number, reach: number, lifeMs = 320): void {
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.3;
      const dist = reach * (0.5 + ((i * 37) % 10) / 18);
      const size = i % 3 === 0 ? 3 : 2;
      const shard = this.scene.add.rectangle(x, y, size, size, palette[i % palette.length]);
      this.front.add(shard);
      this.scene.tweens.add({
        targets: shard, x: x + Math.cos(angle) * dist, y: y + Math.sin(angle) * dist * 0.7 + 10, alpha: 0,
        duration: lifeMs + (i % 4) * 40, ease: 'Cubic.easeOut', onComplete: () => shard.destroy(),
      });
    }
  }

  gather(x: number, y: number, palette: readonly number[], ms: number): void {
    for (let i = 0; i < 10; i += 1) {
      const angle = (i / 10) * Math.PI * 2;
      const shard = this.scene.add.rectangle(x + Math.cos(angle) * 24, y + Math.sin(angle) * 20, 2, 2, palette[i % palette.length]);
      this.front.add(shard);
      this.scene.tweens.add({
        targets: shard, x, y, delay: i * (ms / 18), duration: ms * 0.5, ease: 'Quad.easeIn', onComplete: () => shard.destroy(),
      });
    }
  }

  groundMark(x: number, y: number, halfWidth: number, color: number, ms: number): void {
    const node = this.scene.add.graphics({ x, y });
    node.fillStyle(color, 1);
    for (let dx = -halfWidth + 10; dx < halfWidth - 10; dx += 10) node.fillRect(dx, -1, 5, 2);
    for (const side of [-1, 1]) {
      node.fillRect(side * halfWidth - 1, -7, 2, 8);
      node.fillRect(side > 0 ? halfWidth - 7 : -halfWidth, -1, 7, 2);
    }
    node.setAlpha(0.35);
    this.back.add(node);
    this.scene.tweens.add({ targets: node, alpha: 0.95, duration: 140, yoyo: true, repeat: -1 });
    this.scene.time.delayedCall(ms, () => {
      this.scene.tweens.killTweensOf(node);
      node.destroy();
    });
  }

  fly(name: FxName, from: FxPoint, target: () => FxPoint, options: FlightOptions, onArrive: (at: FxPoint) => void): void {
    const { durationMs, arc = 0, trail, trailEveryMs = 28, scale = 1, fixedRotation, flipX = false, ease = 'Linear' } = options;
    const node = this.sprite(name, from.x, from.y, { scale });
    node.setFlipX(flipX);
    const state = { t: 0 };
    let lastTrail = 0;
    const place = (): void => {
      const { t } = state;
      const to = target();
      const nextX = from.x + (to.x - from.x) * t;
      const nextY = from.y + (to.y - from.y) * t - arc * 4 * t * (1 - t);
      const slopeY = (to.y - from.y) - arc * 4 * (1 - 2 * t);
      node.setPosition(nextX, nextY).setRotation(fixedRotation ?? Math.atan2(slopeY, to.x - from.x));
      const elapsed = t * durationMs;
      if (trail && elapsed - lastTrail >= trailEveryMs) {
        lastTrail = elapsed;
        const dot = this.scene.add.rectangle(nextX, nextY + ((lastTrail * 7) % 5) - 2, 3, 2, trail[Math.floor(elapsed) % trail.length]);
        this.front.addAt(dot, 0);
        this.scene.tweens.add({ targets: dot, alpha: 0, duration: 190, onComplete: () => dot.destroy() });
      }
    };
    place();
    this.scene.tweens.add({
      targets: state, t: 1, duration: durationMs, ease, onUpdate: place,
      onComplete: () => { node.destroy(); onArrive(target()); },
    });
  }
}

export const CAST_ORIGIN = { x: SKILL_SPRITE_ORIGIN_X, y: SKILL_SPRITE_ORIGIN_Y } as const;
