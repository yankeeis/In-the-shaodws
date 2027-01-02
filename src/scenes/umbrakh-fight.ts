import Phaser from 'phaser';
import * as U from '../game/umbrakh';
import { PARRY_STUN_MS } from '../game/combat';
import { sfx } from '../audio/sound';

export interface UmbrakhBody {
  x: number; hp: number; maxHp: number; damage: number; bossMode: string; bossModeAt: number; attackAt: number;
  sprite: Phaser.GameObjects.Sprite; node: Phaser.GameObjects.Container;
}

export interface UmbrakhHost {
  readonly hero: () => { readonly x: number; readonly y: number };
  readonly ground: (x: number) => number;
  readonly clampX: (x: number) => number;
  readonly screen: (x: number) => { readonly x: number; readonly y: number };
  readonly hurt: (damage: number, parryable: boolean) => void;
  readonly cue: (msLeft: number) => void;
  readonly speak: (text: string) => void;
  readonly toast: (text: string) => void;
  readonly shake: (ms: number, strength: number) => void;
  readonly mark: (x: number, width: number, ms: number) => void;
  readonly burst: (x: number) => void;
  readonly clearParry: () => void;
  readonly finishing: () => boolean; awaitsFate: () => boolean;
}

interface Wave { node: Phaser.GameObjects.Sprite; x: number; dir: number; hit: boolean }
interface Shade { node: Phaser.GameObjects.Ellipse; x: number; at: number }

export class UmbrakhFight {
  phase: U.UmbrakhPhase = 1;
  private count = 0;
  private hitIndex = 0;
  private facing = -1;
  private fromX = 0;
  private toX = 0;
  private blinked = false;
  private waves: Wave[] = [];
  private shades: Shade[] = [];
  private bodyDamage = 0;

  constructor(private readonly scene: Phaser.Scene, private readonly host: UmbrakhHost) {}

  reset(body: UmbrakhBody): void {
    this.phase = 1;
    this.count = 0;
    this.clearShots();
    body.sprite.setTexture('umbrakh-idle', 0).setAlpha(1).clearTint();
  }

  damage(body: UmbrakhBody, amount: number): number {
    if (body.bossMode === 'shift') return 0;
    const multiplier = body.bossMode === 'tired' ? U.UMBRAKH_TIRED_MULT
      : body.bossMode === 'parried' ? U.UMBRAKH_PARRY_MULT : U.UMBRAKH_GUARD_MULT;
    return U.umbrakhDamage(amount, this.phase, body.hp, body.maxHp, multiplier);
  }

  defeated(body: UmbrakhBody): void {
    this.clearShots();
    body.sprite.clearTint().setAlpha(1);
    if (this.host.awaitsFate()) { this.kneel(body); return; }
    body.sprite.play('umbrakh-death', true);
    this.host.speak(U.UMBRAKH_LINES.death);
  }

  kneel(body: UmbrakhBody): void {
    body.sprite.anims.stop();
    body.sprite.setTexture('umbrakh-tired', U.UMBRAKH_SHEETS.tired - 1).setAlpha(1).clearTint();
  }

  hold(body: UmbrakhBody, time: number): void {
    this.face(body);
    this.show(body, this.restSheet(), U.loopFrame(time, 160, U.UMBRAKH_SHEETS[this.restSheet()]));
  }

  update(body: UmbrakhBody, time: number, dt: number): void {
    this.bodyDamage = body.damage;
    this.updateWaves(dt);
    this.updateShades(time);
    if (this.phase < 3 && body.bossMode !== 'shift' && body.hp <= U.umbrakhPhaseFloor(this.phase, body.maxHp) && !this.host.finishing()) {
      this.shift(body, time);
      return;
    }
    const elapsed = time - body.bossModeAt;
    if (body.bossMode === 'shift') {
      const sheet: U.UmbrakhSheet = this.phase === 2 ? 'possess' : 'wraith';
      this.show(body, sheet, U.onceFrame(elapsed, U.UMBRAKH_SHIFT_MS - 300, U.UMBRAKH_SHEETS[sheet]));
      if (elapsed >= U.UMBRAKH_SHIFT_MS) this.rest(body, time);
      return;
    }
    if (body.bossMode === 'parried') {
      if (this.phase === 1) this.show(body, 'tired', U.onceFrame(elapsed, 500, U.UMBRAKH_SHEETS.tired));
      else if (this.phase === 2) this.show(body, 'stagger2', U.onceFrame(elapsed, 500, U.UMBRAKH_SHEETS.stagger2));
      else this.show(body, 'hover3', 0);
      if (elapsed < PARRY_STUN_MS || this.host.finishing()) return;
      body.sprite.clearTint();
      this.host.clearParry();
      this.rest(body, time);
      return;
    }
    if (body.bossMode === 'tired') {
      if (this.phase === 1) this.show(body, 'tired', U.onceFrame(elapsed, 600, U.UMBRAKH_SHEETS.tired));
      else if (this.phase === 2) this.show(body, 'stagger2', U.onceFrame(elapsed, 600, U.UMBRAKH_SHEETS.stagger2));
      else this.show(body, 'hover3', U.loopFrame(elapsed, 260, U.UMBRAKH_SHEETS.hover3));
      body.sprite.setTint(0x9db38a);
      if (elapsed >= U.UMBRAKH_TIRED_MS) { body.sprite.clearTint(); this.rest(body, time); }
      return;
    }
    if (body.bossMode === 'move') { this.runMove(body, time); return; }
    this.chase(body, time, dt);
  }

  private chase(body: UmbrakhBody, time: number, dt: number): void {
    this.face(body);
    const gap = this.host.hero().x - body.x;
    const move = U.umbrakhMoveAt(this.phase, this.count);
    const ranged = move === 'wave' || move === 'stalk' || move === 'summon' || move === 'leap' || move === 'lunge';
    const reach = ranged ? 300 : U.UMBRAKH_ENGAGE_PX;
    if (Math.abs(gap) > reach) {
      body.x = this.host.clampX(body.x + Math.sign(gap) * U.UMBRAKH_SPEED[this.phase] * dt);
      const sheet: U.UmbrakhSheet = this.phase === 1 ? 'walk' : this.phase === 2 ? 'run2' : 'hover3';
      this.show(body, sheet, U.loopFrame(time, this.phase === 2 ? 70 : 130, U.UMBRAKH_SHEETS[sheet]));
      return;
    }
    const sheet = this.restSheet();
    this.show(body, sheet, U.loopFrame(time, 160, U.UMBRAKH_SHEETS[sheet]));
    if (time < body.attackAt) return;
    body.bossMode = 'move';
    body.bossModeAt = time;
    this.hitIndex = 0;
    this.blinked = false;
    this.fromX = body.x;
    this.toX = body.x;
    if (move === 'wave') this.host.toast('Šok!');
    if (move === 'leap') this.host.toast('Trauktis!');
    sfx('swing');
  }

  private runMove(body: UmbrakhBody, time: number): void {
    const move = U.umbrakhMoveAt(this.phase, this.count);
    const def = U.UMBRAKH_MOVES[move];
    const elapsed = time - body.bossModeAt;
    const step = U.umbrakhStepAt(move, elapsed);
    if (!step) { this.endMove(body, time); return; }
    const hero = this.host.hero();
    const dash = def.dash;
    if (dash && elapsed < dash.from) {
      this.face(body);
      this.fromX = body.x;
      this.toX = this.host.clampX(hero.x - this.facing * dash.gap);
    } else if (dash && elapsed < dash.to) {
      body.x = this.fromX + (this.toX - this.fromX) * ((elapsed - dash.from) / (dash.to - dash.from));
    }
    if (move === 'stalk' && !this.blinked && elapsed >= U.UMBRAKH_BLINK_MS) {
      this.blinked = true;
      const side = hero.x >= body.x ? 1 : -1;
      body.x = this.host.clampX(hero.x + side * U.UMBRAKH_BEHIND_PX);
      this.facing = hero.x >= body.x ? 1 : -1;
    }
    this.show(body, step.sheet, step.frame);
    const hit = def.hits[this.hitIndex];
    if (hit) {
      const left = hit.at - elapsed;
      if (hit.parryable && left > 0) this.host.cue(left);
      if (left <= 0) {
        this.hitIndex += 1;
        this.strike(body, move, hit);
      }
    }
    if (move === 'summon' && !this.blinked && elapsed >= 1100) {
      this.blinked = true;
      this.summon(time);
    }
  }

  private strike(body: UmbrakhBody, move: U.UmbrakhMove, hit: U.UmbrakhHit): void {
    const damage = Math.round(body.damage * hit.damage);
    const hero = this.host.hero();
    const gap = hero.x - body.x;
    const inFront = move === 'spin' || move === 'stalk' || gap * this.facing >= -40;
    const low = hero.y > this.host.ground(hero.x) - 90;
    sfx('hit');
    this.host.shake(120, 0.005);
    if (move === 'wave') {
      const node = this.scene.add.sprite(0, 0, 'umbrakh-flame', 0).setDepth(10).setFlipX(this.facing > 0);
      this.waves.push({ node, x: body.x + this.facing * 70, dir: this.facing, hit: false });
      sfx('fire');
    }
    if (move === 'leap' || move === 'slam') this.host.burst(body.x + this.facing * 60);
    if (Math.abs(gap) <= hit.reach && inFront && low) this.host.hurt(damage, hit.parryable);
  }

  private summon(time: number): void {
    const hero = this.host.hero();
    sfx('bossHit');
    for (let index = 0; index < U.UMBRAKH_SHADE_COUNT; index += 1) {
      const x = this.host.clampX(hero.x + (index - 1) * 110);
      const at = time + U.UMBRAKH_SHADE_DELAY_MS + index * 180;
      this.host.mark(x, U.UMBRAKH_SHADE_RADIUS * 2, at - time);
      const node = this.scene.add.ellipse(0, 0, U.UMBRAKH_SHADE_RADIUS * 1.6, 70, 0x120820, 0.9).setStrokeStyle(2, 0x9b5cff).setDepth(10).setVisible(false);
      this.shades.push({ node, x, at });
    }
  }

  private endMove(body: UmbrakhBody, time: number): void {
    this.count += 1;
    if (this.count % U.UMBRAKH_MOVES_BEFORE_TIRED[this.phase] === 0) {
      body.bossMode = 'tired';
      body.bossModeAt = time;
      this.host.toast('Pavargo!');
      return;
    }
    this.rest(body, time);
  }

  private rest(body: UmbrakhBody, time: number): void {
    body.bossMode = 'idle';
    body.bossModeAt = time;
    body.attackAt = time + U.UMBRAKH_REST_MS[this.phase];
  }

  private shift(body: UmbrakhBody, time: number): void {
    this.phase = this.phase === 1 ? 2 : 3;
    this.count = 0;
    this.clearShots();
    this.host.clearParry();
    body.sprite.clearTint();
    body.bossMode = 'shift';
    body.bossModeAt = time;
    this.host.speak(this.phase === 2 ? U.UMBRAKH_LINES.demon : U.UMBRAKH_LINES.wraith);
    this.host.toast(U.UMBRAKH_PHASE_NAMES[this.phase]);
    this.host.shake(600, 0.008);
    sfx('bossHit');
  }

  private restSheet(): U.UmbrakhSheet {
    return this.phase === 1 ? 'idle' : this.phase === 2 ? 'idle2' : 'hover3';
  }

  private face(body: UmbrakhBody): void {
    this.facing = this.host.hero().x >= body.x ? 1 : -1;
  }

  private show(body: UmbrakhBody, sheet: U.UmbrakhSheet, frame: number): void {
    body.sprite.anims.stop();
    body.sprite.setTexture(`umbrakh-${sheet}`, frame).setFlipX(this.facing > 0);
  }

  private updateWaves(dt: number): void {
    const hero = this.host.hero();
    for (const wave of [...this.waves]) {
      wave.x += wave.dir * U.UMBRAKH_WAVE_SPEED * dt;
      const at = this.host.screen(wave.x);
      wave.node.setPosition(at.x, at.y - 26).setFrame(U.loopFrame(this.scene.time.now, 90, 2));
      if (!wave.hit && Math.abs(wave.x - hero.x) < 26 && this.host.ground(hero.x) - hero.y < U.UMBRAKH_JUMP_CLEAR_PX) {
        wave.hit = true;
        this.host.hurt(Math.round(this.bodyDamage), false);
      }
      if (this.host.clampX(wave.x) === wave.x) continue;
      wave.node.destroy();
      this.waves = this.waves.filter((entry) => entry !== wave);
    }
  }

  private updateShades(time: number): void {
    const hero = this.host.hero();
    for (const shade of [...this.shades]) {
      const left = shade.at - time;
      const at = this.host.screen(shade.x);
      const fall = Phaser.Math.Clamp(left / 300, 0, 1);
      shade.node.setPosition(at.x, at.y - 35 - fall * 220).setVisible(left < 300);
      if (left > 0) continue;
      if (Math.abs(hero.x - shade.x) < U.UMBRAKH_SHADE_RADIUS && this.host.ground(hero.x) - hero.y < 90) this.host.hurt(Math.round(this.bodyDamage), false);
      this.host.burst(shade.x);
      shade.node.destroy();
      this.shades = this.shades.filter((entry) => entry !== shade);
    }
  }

  clearShots(): void {
    for (const wave of this.waves) wave.node.destroy();
    for (const shade of this.shades) shade.node.destroy();
    this.waves = [];
    this.shades = [];
  }
}
