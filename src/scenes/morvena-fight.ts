import Phaser from 'phaser';
import * as M from '../game/morvena';
import type { Platform } from '../game/platforms';
import { sfx } from '../audio/sound';

const MOON_X = 354;
const FAR_TOP = 70;

export interface MorvenaBody {
  x: number; hp: number; maxHp: number; damage: number; alive: boolean; phase2: boolean;
  node: Phaser.GameObjects.Container; sprite: Phaser.GameObjects.Sprite; hpBar: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text | null; height: number;
}

export interface MorvenaHost {
  readonly hero: () => { readonly x: number; readonly y: number; readonly grounded: boolean; readonly down: boolean };
  readonly teleport: (x: number, y: number) => void;
  readonly hurt: (damage: number) => void;
  readonly parried: (threatX: number) => boolean;
  readonly cue: (msLeft: number) => void;
  readonly say: (x: number, y: number, text: string, color: string) => void;
  readonly toast: (text: string) => void;
  readonly speak: (text: string, ms: number) => void;
  readonly hush: () => void;
  readonly shake: (ms: number, strength: number) => void;
  readonly heroDamage: () => number;
  readonly heroMaxHp: () => number;
  readonly unlocked: () => boolean;
  readonly beaten: () => boolean;
}

type Mode = 'wait' | 'intro' | 'idle' | 'move' | 'tired' | 'stunned' | 'enrage' | 'dead';
interface Needle { sprite: Phaser.GameObjects.Image; x: number; y: number; vx: number; vy: number; back: boolean }
interface Wave { node: Phaser.GameObjects.Ellipse; x: number; dir: number; hit: boolean }

export class MorvenaFight {
  altitude = M.MORVENA_HOVER_ALT;
  private mode: Mode = 'wait';
  private modeAt = 0;
  private move: M.MorvenaMove = 'dive';
  private count = 0;
  private step = 0;
  private fromX = 0;
  private toX = 0;
  private facing = -1;
  private tickAt = 0;
  private secondLineSaid = false;
  private needles: Needle[] = [];
  private waves: Wave[] = [];
  private readonly abyss: Phaser.GameObjects.Rectangle;
  private readonly far: Phaser.GameObjects.TileSprite;
  private readonly mid: Phaser.GameObjects.TileSprite;
  private readonly front: Phaser.GameObjects.TileSprite;
  private readonly floor: Phaser.GameObjects.Image[] = [];
  private readonly portal: Phaser.GameObjects.Graphics;
  private readonly cloud: Phaser.GameObjects.Graphics;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly host: MorvenaHost,
    private readonly body: MorvenaBody,
    private readonly arena: Platform,
  ) {
    const layer = (key: string, depth: number): Phaser.GameObjects.TileSprite =>
      scene.add.tileSprite(0, 0, 640, 250, key).setOrigin(0, 0).setDepth(depth).setScrollFactor(0).setVisible(false);
    this.abyss = scene.add.rectangle(0, 0, 4000, 4000, 0x0d0a2e).setOrigin(0, 0).setDepth(2.6).setScrollFactor(0).setVisible(false);
    this.far = layer('morvena-far', 2.61);
    this.mid = layer('morvena-mid', 2.62).setAlpha(0.85);
    this.front = layer('morvena-front', 2.64).setTint(0x9a90b8);
    for (let i = 0; i < 5; i += 1) this.floor.push(scene.add.image(0, 0, 'platform-2').setOrigin(0.5, 0).setDepth(5));
    this.portal = scene.add.graphics().setDepth(6);
    this.cloud = scene.add.graphics().setDepth(9);
    body.sprite.setOrigin(0.5, 180 / 208);
  }

  get inSky(): boolean { return this.host.hero().y < M.SKY_LIMIT_Y; }
  get hittable(): boolean { return this.inSky && this.mode !== 'intro' && this.mode !== 'wait' && this.mode !== 'dead' && this.altitude <= M.MORVENA_REACH_ALT; }
  get open(): boolean { return this.mode === 'tired' || this.mode === 'stunned'; }
  clampX(x: number): number { return Phaser.Math.Clamp(x, M.ARENA_MIN_X, M.ARENA_MAX_X); }

  defeated(time: number): void {
    this.setMode('dead', time);
    this.clearShots();
    this.altitude = 10;
    this.host.speak(M.MORVENA_LINES.death, 2900);
  }

  reset(): void {
    if (this.mode !== 'wait') this.host.hush();
    this.clearShots();
    this.mode = 'wait';
    this.count = 0;
    this.altitude = M.MORVENA_HOVER_ALT;
    this.body.x = M.TOWER_X + 150;
    this.body.alive = !this.host.beaten();
    this.body.phase2 = false;
    this.body.hp = this.body.maxHp;
    this.body.sprite.setAlpha(1).clearTint();
  }

  update(time: number, dt: number, camX: number, groundScreenY: number): void {
    const hero = this.host.hero();
    const inSky = this.inSky;
    if (!inSky && this.mode !== 'wait') this.reset();
    this.drawBackdrop(inSky, camX, groundScreenY);
    this.floor.forEach((image, index) => image.setPosition(M.TOWER_X + (index - 2) * 140 - camX, groundScreenY + M.ARENA_Y - 2).setVisible(inSky));
    this.drawPortal(time, camX, groundScreenY);
    this.body.node.setVisible(inSky && (this.body.alive || this.mode === 'dead'));
    this.cloud.clear();
    if (!inSky || hero.down) return;
    if (this.mode === 'wait') {
      this.reset();
      if (!this.body.alive) return;
      this.body.maxHp = Math.round(this.host.heroDamage() * M.MORVENA_HP_HITS);
      this.body.hp = this.body.maxHp;
      this.body.damage = Math.round(this.host.heroMaxHp() * M.MORVENA_DAMAGE_SHARE);
      this.setMode('intro', time);
      this.host.toast('Morvena, Blyškioji Kandis');
      this.host.speak(M.MORVENA_LINES.intro, 3400);
      sfx('bossHit');
    }
    this.sayFollowUp(time);
    this.think(time, dt);
    this.updateNeedles(dt, camX, groundScreenY);
    this.updateWaves(dt, camX, groundScreenY);
    this.draw(time, camX, groundScreenY);
    if (this.mode === 'dead' && time - this.modeAt > M.MORVENA_DEATH_MS) {
      this.body.node.setVisible(false);
      this.host.teleport(M.TOWER_X - 60, M.PORTAL_Y);
      this.reset();
    }
  }

  private setMode(mode: Mode, time: number): void {
    this.mode = mode;
    this.modeAt = time;
    this.step = 0;
    this.secondLineSaid = false;
  }

  private sayFollowUp(time: number): void {
    const elapsed = time - this.modeAt;
    if (this.secondLineSaid) return;
    if (this.mode === 'intro' && elapsed > 3900) {
      this.secondLineSaid = true;
      this.host.speak(M.MORVENA_LINES.introSecond, 2600);
    } else if (this.mode === 'dead' && elapsed > 3400) {
      this.secondLineSaid = true;
      this.host.speak(M.MORVENA_LINES.deathSecond, 2900);
    }
  }

  private think(time: number, dt: number): void {
    const hero = this.host.hero();
    const elapsed = time - this.modeAt;
    const pace = this.body.phase2 ? M.MORVENA_PHASE2_SPEED : 1;
    if (this.mode !== 'move' && this.mode !== 'dead') this.facing = hero.x >= this.body.x ? 1 : -1;
    if (this.mode !== 'dead' && this.mode !== 'enrage' && !this.body.phase2 && this.body.hp <= this.body.maxHp / 2) {
      this.body.phase2 = true;
      this.setMode('enrage', time);
      this.altitude = 70;
      this.host.say(this.body.x, this.arena.y - 190, 'Įsiūtis!', '#ff6a7a');
      this.clearShots();
      this.host.speak(M.MORVENA_LINES.half, 3500);
      this.host.shake(500, 0.008);
      sfx('bossHit');
      return;
    }
    switch (this.mode) {
      case 'intro':
        if (elapsed > M.MORVENA_INTRO_MS) this.setMode('idle', time);
        return;
      case 'enrage':
        if (elapsed > M.MORVENA_ENRAGE_MS) { this.count = 0; this.setMode('idle', time); }
        return;
      case 'tired':
      case 'stunned':
        this.altitude = Math.max(0, this.altitude - 320 * dt);
        if (elapsed > (this.mode === 'tired' ? M.MORVENA_TIRED_MS : M.MORVENA_STUN_MS)) this.setMode('idle', time);
        return;
      case 'idle': {
        this.altitude += (M.MORVENA_HOVER_ALT + Math.sin(time / 260) * 8 - this.altitude) * Math.min(1, dt * 5);
        const gap = hero.x - this.body.x;
        if (Math.abs(gap) > 190) this.body.x = this.clampX(this.body.x + Math.sign(gap) * 130 * pace * dt);
        if (elapsed > (this.body.phase2 ? 420 : 850)) {
          this.move = M.morvenaMoveAt(this.count);
          this.setMode('move', time);
          this.fromX = this.body.x;
          this.facing = hero.x >= this.body.x ? 1 : -1;
          if (this.move === 'dust') this.host.say(this.body.x, this.arena.y - 190, 'Trauktis!', '#b8e07a');
          if (this.move === 'slam') this.host.say(this.body.x, this.arena.y - 190, 'Šok!', '#ffb08a');
        }
        return;
      }
      case 'move':
        this.runMove(time, dt, elapsed * pace, pace);
        return;
      default:
        return;
    }
  }

  private runMove(time: number, dt: number, elapsed: number, pace: number): void {
    const hero = this.host.hero();
    const def = M.MORVENA_MOVES[this.move];
    const heroHeight = this.arena.y - hero.y;
    const damage = Math.round(this.body.damage * def.damage);
    if (this.move === 'dive') {
      if (elapsed < def.windupMs) {
        this.altitude += (150 - this.altitude) * Math.min(1, dt * 6);
        this.facing = hero.x >= this.body.x ? 1 : -1;
        this.fromX = this.body.x;
        this.toX = this.clampX(hero.x + this.facing * 110);
      } else if (elapsed < def.totalMs) {
        const t = (elapsed - def.windupMs) / (def.totalMs - def.windupMs);
        this.body.x = this.fromX + (this.toX - this.fromX) * t;
        this.altitude = Math.max(0, 150 * (1 - t * 1.7));
        const reachMs = ((Math.abs(hero.x - this.body.x) - 46) / Math.max(1, Math.abs(this.toX - this.fromX))) * (def.totalMs - def.windupMs);
        if (this.step === 0) this.host.cue(Math.max(60, reachMs / pace));
        if (this.step === 0 && Math.abs(hero.x - this.body.x) < 46 && Math.abs(heroHeight - this.altitude) < 66) {
          this.step = 1;
          if (this.host.parried(this.body.x)) { this.knockDown(time); return; }
          this.host.hurt(damage);
        }
      }
    } else if (this.move === 'needles') {
      this.altitude += (60 - this.altitude) * Math.min(1, dt * 6);
      if (elapsed >= def.windupMs + this.step * 360 && this.step < 3) {
        this.step += 1;
        this.throwNeedle();
      }
    } else if (this.move === 'dust') {
      this.altitude += (20 - this.altitude) * Math.min(1, dt * 6);
      if (elapsed >= def.windupMs && elapsed < def.totalMs) {
        this.drawCloud(time);
        if (time >= this.tickAt && Math.abs(hero.x - this.body.x) < M.MORVENA_DUST_RADIUS && heroHeight < 160) {
          this.tickAt = time + 550;
          this.host.hurt(damage);
        }
      }
    } else {
      if (elapsed < def.windupMs) {
        this.altitude += (110 - this.altitude) * Math.min(1, dt * 6);
      } else {
        this.altitude = Math.max(0, this.altitude - 900 * dt);
        if (this.step === 0 && this.altitude === 0) {
          this.step = 1;
          this.host.shake(220, 0.01);
          sfx('bossHit');
          for (const dir of [-1, 1]) {
            const node = this.scene.add.ellipse(0, 0, 34, 30, 0xd8c8f0, 0.85).setDepth(10);
            this.waves.push({ node, x: this.body.x + dir * 30, dir, hit: false });
          }
          if (Math.abs(hero.x - this.body.x) < 60 && heroHeight < 60) this.host.hurt(damage);
        }
      }
    }
    if (elapsed < def.totalMs || this.mode !== 'move') return;
    this.count += 1;
    if (this.count % M.movesBeforeTired(this.body.phase2) === 0) {
      this.setMode('tired', time);
      this.host.say(this.body.x, this.arena.y - 150, 'Pavargo!', '#cfe3a8');
    } else this.setMode('idle', time);
  }

  private knockDown(time: number): void {
    this.count += 1;
    this.clearShots();
    this.setMode('stunned', time);
    this.host.say(this.body.x, this.arena.y - 150, 'Numušta!', '#ffe9a8');
    sfx('bossHit');
  }

  private throwNeedle(): void {
    const hero = this.host.hero();
    const x = this.body.x + this.facing * 40;
    const y = this.arena.y - this.altitude - 70;
    const angle = Math.atan2(hero.y - 30 - y, hero.x - x);
    const sprite = this.scene.add.image(0, 0, 'morvena-needle').setDepth(10).setRotation(angle);
    this.needles.push({ sprite, x, y, vx: Math.cos(angle) * M.MORVENA_NEEDLE_SPEED, vy: Math.sin(angle) * M.MORVENA_NEEDLE_SPEED, back: false });
    sfx('swing');
  }

  private updateNeedles(dt: number, camX: number, groundScreenY: number): void {
    const hero = this.host.hero();
    const time = this.scene.time.now;
    for (const needle of [...this.needles]) {
      needle.x += needle.vx * dt;
      needle.y += needle.vy * dt;
      needle.sprite.setPosition(needle.x - camX, groundScreenY + needle.y);
      let gone = needle.y > this.arena.y || Math.abs(needle.x - this.arena.x) > M.ARENA_WIDTH / 2 + 60;
      const gap = Math.hypot(needle.x - hero.x, needle.y - (hero.y - 30));
      if (needle.back) {
        if (Math.abs(needle.x - this.body.x) < 44) { this.knockDown(time); return; }
      } else {
        if (Math.sign(hero.x - needle.x) === Math.sign(needle.vx)) this.host.cue((gap / M.MORVENA_NEEDLE_SPEED) * 1000);
        if (!gone && gap < 28) {
          if (this.host.parried(needle.x)) {
            const y = this.arena.y - this.altitude - 60;
            const angle = Math.atan2(y - needle.y, this.body.x - needle.x);
            needle.vx = Math.cos(angle) * M.MORVENA_NEEDLE_SPEED * 1.5;
            needle.vy = Math.sin(angle) * M.MORVENA_NEEDLE_SPEED * 1.5;
            needle.back = true;
            needle.sprite.setRotation(angle);
            this.host.say(hero.x, hero.y - 100, 'Atmušta!', '#ffe9a8');
          } else {
            this.host.hurt(Math.round(this.body.damage * M.MORVENA_MOVES.needles.damage));
            gone = true;
          }
        }
      }
      if (!gone) continue;
      needle.sprite.destroy();
      this.needles = this.needles.filter((entry) => entry !== needle);
    }
  }

  private updateWaves(dt: number, camX: number, groundScreenY: number): void {
    const hero = this.host.hero();
    for (const wave of [...this.waves]) {
      wave.x += wave.dir * M.MORVENA_WAVE_SPEED * dt;
      wave.node.setPosition(wave.x - camX, groundScreenY + this.arena.y - 14);
      if (!wave.hit && Math.abs(wave.x - hero.x) < 20 && this.arena.y - hero.y < 34) {
        wave.hit = true;
        this.host.hurt(Math.round(this.body.damage * M.MORVENA_MOVES.slam.damage));
      }
      if (Math.abs(wave.x - this.arena.x) <= M.ARENA_WIDTH / 2) continue;
      wave.node.destroy();
      this.waves = this.waves.filter((entry) => entry !== wave);
    }
  }

  private drawCloud(time: number): void {
    const camX = this.body.node.x - this.body.x;
    const y = this.body.node.y - this.altitude - 40;
    for (let i = 0; i < 70; i += 1) {
      const angle = i * 2.4 + time / 500;
      const radius = ((i * 29 + time / 12) % M.MORVENA_DUST_RADIUS);
      this.cloud.fillStyle(0xb8e07a, 0.75).fillRect(this.body.x + camX + Math.cos(angle) * radius, y + Math.sin(angle) * radius * 0.6, 4, 4);
    }
  }

  private draw(time: number, camX: number, groundScreenY: number): void {
    const { sprite, node, hpBar, label, height } = this.body;
    const elapsed = time - this.modeAt;
    const pace = this.body.phase2 ? M.MORVENA_PHASE2_SPEED : 1;
    node.setPosition(this.body.x - camX, groundScreenY + this.arena.y);
    let key = 'morvena-hover';
    let frame = Math.floor(time / 110) % 6;
    if (this.mode === 'enrage') { key = 'morvena-enrage'; frame = M.sheetFrame(elapsed, M.MORVENA_ENRAGE_MS); }
    else if (this.mode === 'tired') { key = 'morvena-tired'; frame = M.sheetFrame(elapsed, 700); }
    else if (this.mode === 'stunned') { key = 'morvena-hurt'; frame = M.sheetFrame(elapsed, 600); }
    else if (this.mode === 'dead') { key = 'morvena-death'; frame = M.sheetFrame(elapsed, 1800); }
    else if (this.mode === 'move') {
      const def = M.MORVENA_MOVES[this.move];
      const at = elapsed * pace;
      key = `morvena-${this.move}`;
      frame = at < def.windupMs ? M.sheetFrame(at, def.windupMs, 0, this.move === 'dive' ? 1 : this.move === 'needles' ? 3 : 2)
        : M.sheetFrame(at - def.windupMs, this.move === 'slam' ? 300 : 450, this.move === 'dive' ? 2 : this.move === 'needles' ? 4 : 3, 5);
    }
    sprite.setTexture(key, frame).setFlipX(this.facing < 0).setPosition(0, -this.altitude);
    sprite.setAlpha(this.mode === 'dead' ? Phaser.Math.Clamp((M.MORVENA_DEATH_MS - elapsed) / 600, 0, 1) : 1);
    hpBar.setPosition(0, -this.altitude);
    label?.setPosition(0, -height - 16 - this.altitude);
  }

  private drawBackdrop(visible: boolean, camX: number, groundScreenY: number): void {
    for (const node of [this.abyss, this.far, this.mid, this.front]) node.setVisible(visible);
    if (!visible) return;
    const width = this.scene.scale.width;
    const height = groundScreenY + 40;
    const scale = height / 250;
    const drift = camX + width / 2 - M.TOWER_X;
    for (const node of [this.far, this.mid, this.front]) node.setSize(width, height).setTileScale(scale, scale);
    this.far.setPosition(0, FAR_TOP);
    this.far.tilePositionX = MOON_X - width / (2 * scale) + drift * 0.02;
    this.mid.tilePositionX = drift * 0.25;
    this.front.tilePositionX = drift * 0.55;
  }

  private drawPortal(time: number, camX: number, groundScreenY: number): void {
    this.portal.clear();
    const shown = this.host.unlocked() && !this.host.beaten() && !this.inSky;
    if (!shown) return;
    const x = M.TOWER_X - camX;
    const y = groundScreenY + M.PORTAL_Y - 44;
    const pulse = Math.sin(time / 180) * 3;
    this.portal.fillStyle(0x2a1240, 0.9).fillEllipse(x, y, 46 + pulse, 76 + pulse);
    this.portal.lineStyle(4, 0xd8a8ff, 1).strokeEllipse(x, y, 46 + pulse, 76 + pulse);
    this.portal.lineStyle(2, 0xff6a8a, 0.8).strokeEllipse(x, y, 24 - pulse, 48 - pulse);
    const hero = this.host.hero();
    if (hero.grounded && !hero.down && Math.abs(hero.y - M.PORTAL_Y) < 3 && Math.abs(hero.x - M.TOWER_X) < 24) {
      this.host.teleport(M.TOWER_X - 200, M.ARENA_Y);
    }
  }

  private clearShots(): void {
    for (const needle of this.needles) needle.sprite.destroy();
    for (const wave of this.waves) wave.node.destroy();
    this.needles = [];
    this.waves = [];
    this.cloud.clear();
  }
}
