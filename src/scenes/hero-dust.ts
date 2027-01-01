import Phaser from 'phaser';

export interface DustFrame {
  readonly delta: number;
  readonly camX: number;
  readonly groundY: number;
  readonly heroX: number;
  readonly heroY: number;
  readonly grounded: boolean;
  readonly facing: number;
}

interface Speck {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  readonly life: number;
  readonly size: number;
  readonly color: number;
}

const COLORS: readonly number[] = [0xb9a98c, 0x98896f, 0xcbbd9f];
const MAX_SPECKS = 60;
const MAX_STEP_MS = 50;
const TELEPORT_DISTANCE = 60;
const RUN_SPEED = 40;
const DASH_SPEED = 320;
const RUN_EVERY_MS = 90;
const DASH_EVERY_MS = 30;

export class HeroDust {
  private readonly graphics: Phaser.GameObjects.Graphics;
  private specks: Speck[] = [];
  private lastX: number | null = null;
  private wasGrounded = true;
  private sinceStep = 0;

  constructor(scene: Phaser.Scene, depth: number, private readonly still: boolean) {
    this.graphics = scene.add.graphics().setDepth(depth).setScrollFactor(0);
  }

  update(frame: DustFrame): void {
    this.graphics.clear();
    if (this.still) return;
    const delta = Math.min(frame.delta, MAX_STEP_MS);
    const moved = this.lastX === null ? 0 : frame.heroX - this.lastX;
    const jumped = Math.abs(moved) > TELEPORT_DISTANCE;
    const speed = jumped || delta <= 0 ? 0 : Math.abs(moved) / (delta / 1000);
    this.lastX = frame.heroX;
    if (jumped) {
      this.specks = [];
    } else if (frame.grounded !== this.wasGrounded) {
      this.burst(frame, frame.grounded ? 12 : 6);
    } else if (frame.grounded && speed > RUN_SPEED) {
      this.sinceStep += delta;
      if (this.sinceStep >= (speed > DASH_SPEED ? DASH_EVERY_MS : RUN_EVERY_MS)) {
        this.sinceStep = 0;
        this.trail(frame);
      }
    }
    this.wasGrounded = frame.grounded;
    this.draw(frame, delta);
  }

  private trail(frame: DustFrame): void {
    for (let index = 0; index < 2; index += 1) {
      this.add(frame.heroX - frame.facing * (10 + Math.random() * 8), frame.heroY, -frame.facing * (12 + Math.random() * 30), -(10 + Math.random() * 24));
    }
  }

  private burst(frame: DustFrame, count: number): void {
    for (let index = 0; index < count; index += 1) {
      const side = index % 2 === 0 ? 1 : -1;
      this.add(frame.heroX + side * Math.random() * 12, frame.heroY, side * (20 + Math.random() * 55), -(6 + Math.random() * 30));
    }
  }

  private add(x: number, y: number, vx: number, vy: number): void {
    if (this.specks.length >= MAX_SPECKS) this.specks.shift();
    this.specks.push({
      x, y, vx, vy, age: 0,
      life: 320 + Math.random() * 220,
      size: Math.random() < 0.35 ? 4 : 2,
      color: COLORS[Math.floor(Math.random() * COLORS.length)] ?? 0xb9a98c,
    });
  }

  private draw(frame: DustFrame, delta: number): void {
    const seconds = delta / 1000;
    this.specks = this.specks.filter((speck) => {
      speck.age += delta;
      if (speck.age >= speck.life) return false;
      speck.x += speck.vx * seconds;
      speck.y += speck.vy * seconds;
      speck.vx *= 0.93;
      speck.vy += 55 * seconds;
      this.graphics.fillStyle(speck.color, 0.75 * (1 - speck.age / speck.life));
      this.graphics.fillRect(Math.round(speck.x - frame.camX), Math.round(frame.groundY + speck.y - speck.size), speck.size, speck.size);
      return true;
    });
  }
}
