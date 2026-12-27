import Phaser from 'phaser';
import { imageByKey, sheetByKey } from '../assets/manifest';
import { balance, skillsForClass } from '../game/balance';
import type { BossAttackId, BossId, SkillBalance, SkillId } from '../game/balance';
import {
  anyZoneHitsHero,
  applyBossVictoryFor,
  bossAttackZones,
  chooseBossAttackFor,
} from '../game/boss';
import { ZONES, bossDefeatedFlag } from '../game/zones';
import { weaponKindForClass } from '../game/items';
import type { BossAttackZone } from '../game/boss';
import {
  DoubleTapTracker,
  createPlayer,
  derivedStats,
  parseSave,
  reducedDamage,
  rollDamageForPlayer,
  skillUnlocked,
  xpNeededForLevel,
} from '../game/logic';
import { makeGear } from '../game/items';
import { addLootToBag, nextItemId, useHealthPotion } from '../game/progression';
import { exportSave, loadSession, replacePlayer, saveSession } from '../game/session';
import { gearName } from '../ui/panels';
import type { ContextAction, PlayerState } from '../game/logic';
import { lt } from '../locale/lt';
import { setMood, sfx } from '../audio/sound';
import { hideLoading, trackSceneLoading } from '../ui/polish';
import { reducedMotion } from '../game/settings';
import { Hud } from '../ui/hud';
import { CLASS_TINT, HERO_KEY, HERO_ORIGIN_Y, HERO_SCALE, loadHero, makeHeroAnims, makeWeaponGraphics, weaponIdleRotation } from './hero-sprite';


const FONT = '"Jersey 10", sans-serif';
const ARENA_WIDTH = balance.boss.arenaWidth;
const HERO_START_X = 300;
const BOSS_START_X = 1080;
const EXIT_X = 95;
const GATE_X = ARENA_WIDTH - 95;
const DOOR_APPROACH_X = balance.zoneWidth - 200;

type FightPhase = 'intro' | 'fighting' | 'won' | 'lost' | 'cleared';
type BossState = 'idle' | 'windup' | 'strike' | 'recovery' | 'down';

interface Particle {
  readonly image: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  life: number;
  readonly maxLife: number;
}

const ATTACK_ANIM: Readonly<Record<BossAttackId, string>> = {
  slam: 'stone-golem-melee-attack',
  rock: 'stone-golem-ranged-attack',
  laser: 'stone-golem-laser-cast',
  cleave: 'demon-slime-cleave',
  lavaPools: 'demon-slime-cleave',
  leapSlam: 'demon-slime-walk',
  axeCleave: 'undead-executioner-attack',
  spirits: 'undead-executioner-summoning',
  guillotine: 'undead-executioner-skill-1',
};

const ATTACK_WARNING: Readonly<Record<BossAttackId, string>> = {
  slam: lt.bossAttackSlam,
  rock: lt.bossAttackRock,
  laser: lt.bossAttackLaser,
  cleave: lt.bossAttackCleave,
  lavaPools: lt.bossAttackLava,
  leapSlam: lt.bossAttackLeap,
  axeCleave: lt.bossAttackAxe,
  spirits: lt.bossAttackSpirits,
  guillotine: lt.bossAttackGuillotine,
};

const SKILL_NAMES: Readonly<Record<SkillId, string>> = {
  slash: lt.skillSlash,
  whirl: lt.skillWhirl,
  shadow: lt.skillShadow,
  piercing: lt.skillPiercing,
  volley: lt.skillVolley,
  arrowRain: lt.skillArrowRain,
  fireball: lt.skillFireball,
  frostRing: lt.skillFrostRing,
  meteor: lt.skillMeteor,
};

interface BossVisual {
  readonly name: string;
  readonly arena: string;
  readonly goal: string;
  readonly win: string;
  readonly lose: string;
  readonly enrage: string;
  readonly already: string;
  readonly gateSign: string;
  readonly backLabel: string;
  readonly nextLabel: string;
  readonly scale: number;
  readonly yOffset: number;
  readonly idleAnim: string;
  readonly deathAnim: string;
  readonly enrageAnim: string;
  readonly skyTop: number;
  readonly skyBottom: number;
  readonly ground: number;
  readonly layers: readonly (readonly [string, number, number])[];
}

const BOSS_VISUALS: Readonly<Record<BossId, BossVisual>> = {
  1: {
    name: lt.bossName, arena: lt.rockyPass, goal: lt.bossGoal, win: lt.bossWin,
    lose: lt.bossLose, enrage: lt.bossEnrage, already: lt.bossAlreadyDown,
    gateSign: lt.bossGateSign, backLabel: lt.bossBackZone1, nextLabel: lt.bossToZone2,
    scale: 3.4, yOffset: 30, idleAnim: 'stone-golem-idle-move',
    deathAnim: 'stone-golem-death', enrageAnim: 'stone-golem-glowing',
    skyTop: 0xc06872, skyBottom: 0xe0a078, ground: 0x2e1a12,
    layers: [['bg-rocky-pass-back', 0.15, 240], ['bg-rocky-pass-middle', 0.45, 240], ['bg-rocky-pass-near', 0.75, 240]],
  },
  2: {
    name: lt.boss2Name, arena: lt.boss2Arena, goal: lt.boss2Goal, win: lt.boss2Win,
    lose: lt.boss2Lose, enrage: lt.boss2Enrage, already: lt.boss2AlreadyDown,
    gateSign: lt.bossGateSign3, backLabel: lt.bossBackZone2, nextLabel: lt.bossToZone3,
    scale: 1.85, yOffset: 18, idleAnim: 'demon-slime-idle',
    deathAnim: 'demon-slime-death', enrageAnim: 'demon-slime-walk',
    skyTop: 0x182a5c, skyBottom: 0x3a1c2c, ground: 0x1c1018,
    layers: [['bg-cave-back', 0.1, 250], ['bg-cave-mid', 0.4, 250], ['bg-cave-front', 0.7, 250], ['bg-cave-ground', 0.9, 250]],
  },
  3: {
    name: lt.boss3Name, arena: lt.boss3Arena, goal: lt.boss3Goal, win: lt.boss3Win,
    lose: lt.boss3Lose, enrage: lt.boss3Enrage, already: lt.boss3AlreadyDown,
    gateSign: lt.bossGateSignVillage, backLabel: lt.bossBackZone3, nextLabel: lt.bossToVillage,
    scale: 2.7, yOffset: 24, idleAnim: 'undead-executioner-idle',
    deathAnim: 'undead-executioner-death', enrageAnim: 'undead-executioner-idle-2',
    skyTop: 0x000022, skyBottom: 0x2a1e4a, ground: 0x120e20,
    layers: [['bg-cemetery-background', 0.1, 224], ['bg-cemetery-mountains', 0.35, 179], ['bg-cemetery-graveyard', 0.7, 123]],
  },
};

interface BossProjectile {
  readonly graphics: Phaser.GameObjects.Graphics;
  x: number;
  y: number;
  vx: number;
  vy: number;
  readonly kind: 'arrow' | 'bolt' | 'fireball';
  readonly multiplier: number;
  readonly pierce: boolean;
  readonly radius: number;
  readonly gravity: number;
  life: number;
  hitDone: boolean;
}

interface BossMeteor {
  readonly x: number;
  readonly strikeAt: number;
  readonly multiplier: number;
  readonly radius: number;
  readonly telegraph: Phaser.GameObjects.Graphics;
}

export class BossScene extends Phaser.Scene {
  private player: PlayerState = createPlayer(DOOR_APPROACH_X);
  private hud: Hud | null = null;
  private overlay: HTMLDivElement | null = null;
  private bossBarFill: HTMLDivElement | null = null;
  private bossBarText: HTMLSpanElement | null = null;
  private warningNode: HTMLDivElement | null = null;
  private introNode: HTMLDivElement | null = null;
  private panelNode: HTMLDivElement | null = null;

  private hero!: Phaser.GameObjects.Container;
  private heroSprite!: Phaser.GameObjects.Sprite;
  private sword!: Phaser.GameObjects.Graphics;
  private slashArc!: Phaser.GameObjects.Graphics;
  private heroLight!: Phaser.GameObjects.Image;
  private vignette!: Phaser.GameObjects.Rectangle;
  private boss!: Phaser.GameObjects.Container;
  private bossSprite!: Phaser.GameObjects.Sprite;
  private bossGlow!: Phaser.GameObjects.Graphics;
  private fistFront!: Phaser.GameObjects.Graphics;
  private fistBack!: Phaser.GameObjects.Graphics;
  private telegraph!: Phaser.GameObjects.Graphics;
  private telegraphMark!: Phaser.GameObjects.Text;
  private rock!: Phaser.GameObjects.Graphics;
  private gateDrawing!: Phaser.GameObjects.Graphics;
  private bossIndicator!: Phaser.GameObjects.Text;
  private groundRect!: Phaser.GameObjects.Rectangle;
  private groundTiles!: Phaser.GameObjects.TileSprite;
  private readonly bgLayers: { readonly sprite: Phaser.GameObjects.TileSprite; readonly parallax: number; readonly sourceHeight: number }[] = [];
  private readonly props: Phaser.GameObjects.Image[] = [];
  private readonly particles: Particle[] = [];

  private groundY = 600;
  private heroX = HERO_START_X;
  private facing = 1;
  private jumpOffset = 0;
  private jumpVelocity = 0;
  private grounded = true;
  private attackReadyAt = 0;
  private dodgeUntil = 0;
  private dodgeReadyAt = 0;
  private dodgeDirection = 1;
  private invulnerableUntil = 0;
  private freezeUntil = 0;
  private readonly skillReadyAt: number[] = [0, 0, 0];
  private readonly heldDirections = new Set<number>();
  private readonly doubleTap = new DoubleTapTracker();
  private keys: Record<string, Phaser.Input.Keyboard.Key> = {};
  private lastHudAt = 0;
  private lastSaveAt = 0;
  private afterimageAt = 0;

  private phase: FightPhase = 'intro';
  private bossState: BossState = 'idle';
  private bossX = BOSS_START_X;
  private bossHp = balance.boss.maxHp;
  private bossFacing = -1;
  private currentAttack: BossAttackId | null = null;
  private lastAttack: BossAttackId | null = null;
  private attackZone: BossAttackZone | null = null;
  private strikeAt = 0;
  private stateUntil = 0;
  private nextAttackAt = 0;
  private introUntil = 0;
  private enrageAnnounced = false;
  private bossFlashUntil = 0;
  private bossId: BossId = 1;
  private attackZones: BossAttackZone[] = [];
  private bossSlowUntil = 0;
  private readonly projectiles: BossProjectile[] = [];
  private readonly meteors: BossMeteor[] = [];
  private readonly spirits: Phaser.GameObjects.Sprite[] = [];
  private lavaGraphics: Phaser.GameObjects.Graphics | null = null;

  private get visual(): BossVisual {
    return BOSS_VISUALS[this.bossId];
  }

  private get bossBalance() {
    return balance.bosses[this.bossId];
  }

  private rockFrom = { x: 0, y: 0 };
  private rockTo = { x: 0, y: 0 };
  private rockStartedAt = 0;

  constructor() {
    super('boss');
  }

  preload(): void {
    trackSceneLoading(this);
    loadHero(this);
    for (const boss of Object.values(balance.bosses)) {
      if (this.textures.exists(boss.sheetKey)) continue;
      const sheet = sheetByKey(boss.sheetKey);
      this.load.spritesheet(boss.sheetKey, encodeURI(sheet.file), {
        frameWidth: sheet.frameWidth,
        frameHeight: sheet.frameHeight,
      });
    }
    if (!this.textures.exists('undead-executioner-spirit')) {
      const spirit = sheetByKey('undead-executioner-spirit');
      this.load.spritesheet('undead-executioner-spirit', encodeURI(spirit.file), {
        frameWidth: spirit.frameWidth,
        frameHeight: spirit.frameHeight,
      });
    }
    for (const visual of Object.values(BOSS_VISUALS)) {
      for (const [key] of visual.layers) {
        if (!this.textures.exists(key)) this.load.image(key, encodeURI(imageByKey(key).file));
      }
    }
    for (const key of [
      'bg-rocky-pass-tileset', 'bg-rocky-pass-crystal1', 'bg-rocky-pass-crystal2',
      'bg-rocky-pass-plant1', 'bg-rocky-pass-plant2',
      'bg-cemetery-stone1', 'bg-cemetery-stone2', 'bg-cemetery-stone3',
      'bg-cemetery-statue', 'bg-cemetery-tree1', 'bg-cemetery-tree3',
    ]) {
      if (!this.textures.exists(key)) this.load.image(key, encodeURI(imageByKey(key).file));
    }
  }

  create(): void {
    hideLoading();
    setMood('boss');
    this.bgLayers.length = 0;
    this.props.length = 0;
    this.particles.length = 0;
    this.floatPool.length = 0;
    for (let i = 0; i < 28; i += 1) {
      this.floatPool.push(this.add.text(0, 0, '', { fontFamily: FONT, fontSize: '22px', color: '#F3E6C8' })
        .setOrigin(0.5, 1).setDepth(40).setStroke('#1c1210', 5).setVisible(false));
    }
    this.heldDirections.clear();
    this.skillReadyAt.fill(0);
    this.facing = 1;
    this.jumpOffset = 0;
    this.jumpVelocity = 0;
    this.grounded = true;
    this.attackReadyAt = 0;
    this.dodgeUntil = 0;
    this.dodgeReadyAt = 0;
    this.invulnerableUntil = 0;
    this.freezeUntil = 0;
    this.lastAttack = null;
    this.currentAttack = null;
    this.attackZone = null;
    this.attackZones = [];
    this.projectiles.length = 0;
    this.meteors.length = 0;
    this.spirits.length = 0;
    this.bossSlowUntil = 0;
    const requestedBoss = this.registry.get('bossId');
    this.bossId = requestedBoss === 2 || requestedBoss === 3 ? requestedBoss : 1;

    this.player = loadSession(DOOR_APPROACH_X).player;
    if (this.bossId === 2 && !this.player.bossDefeated) this.bossId = 1;
    if (this.bossId === 3 && !this.player.boss2Defeated) this.bossId = this.player.bossDefeated ? 2 : 1;

    this.makeTextures();
    this.makeAnimations();
    this.buildBackground();
    this.buildArena();
    this.buildBoss();
    this.buildHero();
    this.buildInput();
    this.buildHud();
    this.buildOverlay();
    this.layout();
    this.cameras.main.setBounds(0, 0, ARENA_WIDTH, this.scale.height);
    this.cameras.main.scrollX = Phaser.Math.Clamp(this.heroX - this.scale.width / 2, 0, Math.max(0, ARENA_WIDTH - this.scale.width));
    this.scale.on('resize', this.layout, this);
    window.addEventListener('beforeunload', this.saveNow);
    document.addEventListener('visibilitychange', this.onVisibility);
    const app = document.querySelector<HTMLElement>('#app');
    app?.classList.add('boss-mode');
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.layout, this);
      window.removeEventListener('beforeunload', this.saveNow);
      document.removeEventListener('visibilitychange', this.onVisibility);
      app?.classList.remove('boss-mode');
      this.hud?.destroy();
      this.hud = null;
      this.overlay?.remove();
      this.overlay = null;
    });

    if (bossDefeatedFlag(this.player, this.bossId)) {
      this.setupCleared();
    } else {
      this.startFight();
    }
    this.updateBossBar();
    this.updateHud(this.time.now);
  }

  private readonly saveNow = (): void => {
    this.player.heroX = ZONES[this.bossId].width - 200;
    const session = loadSession(DOOR_APPROACH_X);
    session.player = this.player;
    saveSession();
  };

  private readonly onVisibility = (): void => {
    if (document.visibilityState === 'hidden') this.saveNow();
  };

  private makeTextures(): void {
    const makeRadial = (key: string, size: number, stops: readonly (readonly [number, string])[]): void => {
      if (this.textures.exists(key)) return;
      const texture = this.textures.createCanvas(key, size, size);
      if (!texture) return;
      const ctx = texture.getContext();
      const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      for (const [offset, color] of stops) gradient.addColorStop(offset, color);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);
      texture.refresh();
    };
    makeRadial('fx-dot', 32, [[0, 'rgba(255,255,255,1)'], [0.4, 'rgba(255,255,255,0.7)'], [1, 'rgba(255,255,255,0)']]);
    makeRadial('fx-light', 256, [[0, 'rgba(255,190,110,0.55)'], [0.45, 'rgba(255,150,80,0.20)'], [1, 'rgba(255,130,70,0)']]);
    const tileset = this.textures.get('bg-rocky-pass-tileset');
    if (!tileset.has('rocky-ground')) tileset.add('rocky-ground', 0, 48, 0, 32, 80);
  }

  private makeAnimations(): void {
    makeHeroAnims(this);
    const sheetKeys = [...Object.values(balance.bosses).map((boss) => boss.sheetKey), 'undead-executioner-spirit'];
    for (const key of sheetKeys) {
      const sheet = sheetByKey(key);
      const columns = Math.floor(sheet.sheetWidth / sheet.frameWidth);
      const textureKey = key;
      for (const animation of sheet.animations) {
        const animKey = `${key}-${animation.name}`;
        if (this.anims.exists(animKey)) continue;
        const start = animation.row * columns;
        this.anims.create({
          key: animKey,
          frames: this.anims.generateFrameNumbers(textureKey, { start, end: start + animation.frames - 1 }),
          frameRate: animation.fps,
          repeat: ['idle', 'run', 'walk', 'idle-move', 'glowing', 'idle-2'].includes(animation.name) ? -1 : 0,
        });
      }
    }
  }

  private buildBackground(): void {
    const sky = this.add.graphics().setScrollFactor(0).setDepth(0);
    sky.fillGradientStyle(this.visual.skyTop, this.visual.skyTop, this.visual.skyBottom, this.visual.skyBottom, 1);
    sky.fillRect(0, 0, 4000, 2000);
    this.visual.layers.forEach(([key, parallax, sourceHeight], index) => {
      const sprite = this.add
        .tileSprite(0, 0, 640, sourceHeight, key)
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setDepth(1 + index * 0.1);
      this.bgLayers.push({ sprite, parallax, sourceHeight });
    });
    this.groundRect = this.add.rectangle(0, 0, ARENA_WIDTH, 220, this.visual.ground).setOrigin(0, 0).setDepth(2);
    this.groundTiles = this.add
      .tileSprite(0, 0, ARENA_WIDTH, 128, 'bg-rocky-pass-tileset', 'rocky-ground')
      .setOrigin(0, 0)
      .setDepth(2.1)
      .setVisible(this.bossId === 1);
    this.lavaGraphics = this.add.graphics().setDepth(2.3).setVisible(this.bossId === 2);
  }

  private buildArena(): void {
    const propDefs: readonly (readonly [string, number, number])[] =
      this.bossId === 3
        ? [
            ['bg-cemetery-tree3', 220, 1.7], ['bg-cemetery-stone1', 430, 2.2],
            ['bg-cemetery-statue', 640, 1.9], ['bg-cemetery-stone2', 860, 2.2],
            ['bg-cemetery-tree1', 1160, 1.8], ['bg-cemetery-stone3', 1340, 2.2],
          ]
        : this.bossId === 2
          ? [
              ['bg-rocky-pass-crystal1', 210, 2.4], ['bg-rocky-pass-crystal2', 520, 2.6],
              ['bg-rocky-pass-crystal1', 900, 2.2], ['bg-rocky-pass-crystal2', 1260, 2.5],
            ]
          : [
              ['bg-rocky-pass-crystal1', 210, 2.4], ['bg-rocky-pass-plant1', 430, 2.2],
              ['bg-rocky-pass-crystal2', 640, 2.6], ['bg-rocky-pass-plant2', 860, 2.2],
              ['bg-rocky-pass-plant1', 1180, 2.4], ['bg-rocky-pass-crystal1', 1330, 2.2],
            ];
    for (const [key, x, scale] of propDefs) {
      this.props.push(this.add.image(x, 0, key).setOrigin(0.5, 1).setScale(scale).setDepth(4));
    }
    const exit = this.add.container(EXIT_X, 0).setDepth(5);
    const exitDrawing = this.add.graphics();
    exitDrawing.fillStyle(0x3a3444, 1);
    exitDrawing.fillRect(-58, -180, 20, 180);
    exitDrawing.fillRect(38, -180, 20, 180);
    exitDrawing.fillRect(-66, -196, 132, 22);
    exitDrawing.fillStyle(0xe8a05c, 0.35);
    exitDrawing.fillRect(-38, -174, 76, 174);
    const exitSign = this.add.text(0, -212, lt.bossExitSign, { fontFamily: FONT, fontSize: '22px', color: '#F3E6C8' })
      .setOrigin(0.5).setStroke('#1c1210', 5);
    exit.add([exitDrawing, exitSign]);
    exit.setName('boss-exit');
    const gate = this.add.container(GATE_X, 0).setDepth(5);
    this.gateDrawing = this.add.graphics();
    const gateSign = this.add.text(0, -232, this.visual.gateSign, { fontFamily: FONT, fontSize: '23px', color: '#F2BF4C' })
      .setOrigin(0.5).setStroke('#1c1210', 5);
    gate.add([this.gateDrawing, gateSign]);
    gate.setName('boss-gate');
    this.redrawGate();
    this.telegraph = this.add.graphics().setDepth(6);
    this.telegraphMark = this.add.text(0, 0, '!', { fontFamily: FONT, fontSize: '44px', color: '#ff3524' })
      .setOrigin(0.5, 1).setDepth(7).setStroke('#1c1210', 6).setVisible(false);
    this.rock = this.add.graphics().setDepth(14).setVisible(false);
    this.rock.fillStyle(0x554a63, 1);
    this.rock.beginPath();
    this.rock.moveTo(-26, 8);
    this.rock.lineTo(-16, -20);
    this.rock.lineTo(8, -28);
    this.rock.lineTo(28, -6);
    this.rock.lineTo(20, 18);
    this.rock.lineTo(-10, 24);
    this.rock.closePath();
    this.rock.fillPath();
    this.rock.fillStyle(0x8a7aa8, 1);
    this.rock.fillTriangle(-16, -20, 8, -28, -2, -4);
    this.bossIndicator = this.add.text(0, 0, '', { fontFamily: FONT, fontSize: '40px', color: '#ff3524' })
      .setOrigin(0.5).setScrollFactor(0).setDepth(50).setStroke('#1c1210', 6).setVisible(false);
  }

  private redrawGate(): void {
    const open = bossDefeatedFlag(this.player, this.bossId) || this.phase === 'won';
    const g = this.gateDrawing;
    g.clear();
    g.fillStyle(0x3a3444, 1);
    g.fillRect(-66, -200, 24, 200);
    g.fillRect(42, -200, 24, 200);
    g.fillRect(-74, -216, 148, 26);
    g.fillStyle(0x554a63, 1);
    g.fillRect(-66, -200, 7, 200);
    g.fillRect(42, -200, 7, 200);
    if (open) {
      g.fillStyle(this.bossId === 2 ? 0x2e2720 : this.bossId === 3 ? 0x854a62 : 0x24386e, 0.92);
      g.fillRect(-42, -190, 84, 190);
      g.fillStyle(0x7ab8e8, 0.5);
      g.fillRect(-4, -190, 8, 190);
      g.fillStyle(0xd8ecff, 0.9);
      g.fillRect(-1, -190, 3, 190);
    } else {
      g.fillStyle(0x241f30, 1);
      g.fillRect(-42, -190, 84, 190);
      g.lineStyle(5, 0x8a93a8, 1);
      for (let x = -30; x <= 30; x += 15) g.lineBetween(x, -190, x, 0);
      g.lineBetween(-42, -150, 42, -150);
      g.lineBetween(-42, -60, 42, -60);
    }
  }

  private makeFist(): Phaser.GameObjects.Graphics {
    const fist = this.add.graphics();
    fist.fillStyle(0x453c52, 1);
    fist.beginPath();
    fist.moveTo(-34, 14);
    fist.lineTo(-28, -22);
    fist.lineTo(0, -36);
    fist.lineTo(32, -18);
    fist.lineTo(36, 16);
    fist.lineTo(10, 32);
    fist.lineTo(-18, 30);
    fist.closePath();
    fist.fillPath();
    fist.fillStyle(0x65587a, 1);
    fist.fillTriangle(-28, -22, 0, -36, -6, -6);
    fist.lineStyle(3, 0x2b2233, 0.8);
    fist.lineBetween(-20, 24, 6, -2);
    fist.lineBetween(6, -2, 28, 10);
    return fist;
  }

  private buildBoss(): void {
    this.boss = this.add.container(this.bossX, 0).setDepth(9);
    const shadow = this.add.ellipse(0, 4, this.bossId === 2 ? 260 : 190, 24, 0x000000, 0.45);
    this.fistBack = this.makeFist().setVisible(this.bossId === 1);
    const textureKey = this.bossBalance.sheetKey;
    this.bossSprite = this.add
      .sprite(0, this.visual.yOffset, textureKey, 0)
      .setOrigin(0.5, 1)
      .setScale(this.visual.scale);
    this.fistFront = this.makeFist().setVisible(this.bossId === 1);
    this.bossGlow = this.add.graphics().setVisible(this.bossId === 1);
    this.boss.add([shadow, this.fistBack, this.bossSprite, this.fistFront, this.bossGlow]);
    this.bossSprite.play(this.visual.idleAnim);
  }

  private buildHero(): void {
    this.heroLight = this.add.image(this.heroX, 0, 'fx-light').setDepth(4).setAlpha(0.5).setBlendMode(Phaser.BlendModes.ADD);
    this.hero = this.add.container(this.heroX, 0).setDepth(10);
    const shadow = this.add.ellipse(0, 2, 54, 13, 0x000000, 0.42);
    this.heroSprite = this.add.sprite(0, 0, `${this.player.heroClass}-idle`).setOrigin(0.5, HERO_ORIGIN_Y).setScale(HERO_SCALE).setTint(CLASS_TINT[this.player.heroClass]);
    this.heroSprite.play(`${this.player.heroClass}-idle`);
    this.slashArc = this.add.graphics();
    this.sword = makeWeaponGraphics(this, this.player.heroClass);
    this.hero.add([shadow, this.heroSprite, this.slashArc, this.sword]);
    this.vignette = this.add.rectangle(0, 0, 100, 100, 0xb02020, 0).setOrigin(0, 0).setScrollFactor(0).setDepth(60);
  }

  private buildInput(): void {
    const keyboard = this.input.keyboard;
    if (keyboard) {
      keyboard.addCapture(['SPACE', 'UP', 'DOWN', 'LEFT', 'RIGHT', 'ESC']);
      this.keys = keyboard.addKeys('A,D,W,LEFT,RIGHT,UP,SPACE,ONE,TWO,THREE,E,ESC') as Record<string, Phaser.Input.Keyboard.Key>;
      const onDirectionKey = (direction: number): void => {
        if (this.doubleTap.tap(direction, this.time.now)) this.tryDodge(direction);
      };
      keyboard.on('keydown-A', () => onDirectionKey(-1));
      keyboard.on('keydown-LEFT', () => onDirectionKey(-1));
      keyboard.on('keydown-D', () => onDirectionKey(1));
      keyboard.on('keydown-RIGHT', () => onDirectionKey(1));
      keyboard.on('keydown-W', () => this.tryJump());
      keyboard.on('keydown-UP', () => this.tryJump());
      keyboard.on('keydown-SPACE', () => this.tryDodge(this.inputDirection() || this.facing));
      keyboard.on('keydown-ONE', () => this.trySkill(0));
      keyboard.on('keydown-TWO', () => this.trySkill(1));
      keyboard.on('keydown-THREE', () => this.trySkill(2));
      keyboard.on('keydown-E', () => this.interact());
      keyboard.on('keydown-ESC', () => this.exitFight());
    }
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.wasTouch) return;
      const worldX = pointer.x + this.cameras.main.scrollX;
      this.facing = worldX >= this.heroX ? 1 : -1;
      this.performAction();
    });
  }

  private buildHud(): void {
    const parent = document.querySelector<HTMLElement>('#app');
    if (!parent) throw new Error('Missing #app');
    this.hud = new Hud(parent, {
      onDirection: (direction, held) => {
        if (held) this.heldDirections.add(direction);
        else this.heldDirections.delete(direction);
      },
      onDirectionTap: (direction) => {
        if (this.doubleTap.tap(direction, this.time.now)) this.tryDodge(direction);
      },
      onJump: () => this.tryJump(),
      onAction: () => this.performAction(),
      onSkill: (index) => this.trySkill(index),
      onAutoToggle: () => this.hud?.toast(lt.bossManualOnly),
      onPotion: () => {
        const healed = useHealthPotion(this.player);
        if (healed > 0) sfx('potion');
        this.hud?.toast(healed > 0 ? lt.healed(healed) : lt.noPotion);
        this.updateHud(this.time.now);
      },
      onExport: () => {
        this.player.heroX = DOOR_APPROACH_X;
        return exportSave();
      },
      onImport: (raw) => {
        const parsed = parseSave(raw.trim(), DOOR_APPROACH_X);
        if (!parsed) return false;
        this.player = parsed;
        replacePlayer(parsed);
        if (bossDefeatedFlag(this.player, this.bossId)) this.setupCleared();
        else this.startFight();
        this.updateBossBar();
        this.updateHud(this.time.now);
        return true;
      },
    }, { zoneLabel: this.visual.arena, autoLocked: true });
  }

  private buildOverlay(): void {
    const parent = document.querySelector<HTMLElement>('#app');
    if (!parent) throw new Error('Missing #app');
    const overlay = document.createElement('div');
    overlay.className = 'boss-overlay';
    overlay.innerHTML = `
      <div class="boss-bar-wrap hud-panel">
        <div class="boss-name">${this.visual.name}</div>
        <div class="boss-bar"><div class="boss-bar-fill"></div><span class="boss-bar-text"></span></div>
        <div class="boss-warning"></div>
      </div>
      <button type="button" class="boss-exit hud-panel">${lt.bossExit}</button>
      <div class="boss-intro hidden"><div class="boss-intro-name">${this.visual.name}</div><div class="boss-intro-hint">${lt.bossManualOnly}</div><div class="boss-intro-hint boss-intro-controls">${lt.bossHint}</div></div>
      <div class="boss-panel hidden"><div class="boss-panel-card hud-panel">
        <div class="boss-panel-title"></div><div class="boss-panel-text"></div>
        <div class="boss-panel-buttons"></div>
      </div></div>`;
    parent.append(overlay);
    this.overlay = overlay;
    this.bossBarFill = overlay.querySelector<HTMLDivElement>('.boss-bar-fill');
    this.bossBarText = overlay.querySelector<HTMLSpanElement>('.boss-bar-text');
    this.warningNode = overlay.querySelector<HTMLDivElement>('.boss-warning');
    this.introNode = overlay.querySelector<HTMLDivElement>('.boss-intro');
    this.panelNode = overlay.querySelector<HTMLDivElement>('.boss-panel');
    overlay.querySelector<HTMLButtonElement>('.boss-exit')?.addEventListener('click', () => this.exitFight());
  }

  private showPanel(title: string, text: string, buttons: readonly { readonly label: string; readonly action: () => void; readonly primary?: boolean }[]): void {
    if (!this.panelNode) return;
    const titleNode = this.panelNode.querySelector<HTMLDivElement>('.boss-panel-title');
    const textNode = this.panelNode.querySelector<HTMLDivElement>('.boss-panel-text');
    const buttonsNode = this.panelNode.querySelector<HTMLDivElement>('.boss-panel-buttons');
    if (titleNode) titleNode.textContent = title;
    if (textNode) textNode.textContent = text;
    if (buttonsNode) {
      buttonsNode.replaceChildren();
      for (const button of buttons) {
        const node = document.createElement('button');
        node.type = 'button';
        node.className = `boss-panel-button${button.primary ? ' primary' : ''}`;
        node.textContent = button.label;
        node.addEventListener('click', () => {
          this.hidePanel();
          button.action();
        });
        buttonsNode.append(node);
      }
    }
    this.panelNode.classList.remove('hidden');
  }

  private hidePanel(): void {
    this.panelNode?.classList.add('hidden');
  }

  private layout = (): void => {
    const width = this.scale.width;
    const height = this.scale.height;
    this.groundY = height - Phaser.Math.Clamp(height * 0.15, 82, 148);
    const bgHeight = this.groundY + 34;
    this.bgLayers.forEach((layer, index) => {
      if (this.bossId === 3 && index > 0) {
        const stripScale = Math.min(3.4, bgHeight / 230);
        const stripHeight = layer.sourceHeight * stripScale;
        layer.sprite.setSize(width, stripHeight);
        layer.sprite.setTileScale(stripScale, stripScale);
        layer.sprite.setPosition(0, this.groundY + 34 - stripHeight);
        layer.sprite.tilePositionY = 0;
        return;
      }
      const bgScale = bgHeight / layer.sourceHeight;
      layer.sprite.setSize(width, bgHeight);
      layer.sprite.setTileScale(bgScale, bgScale);
      layer.sprite.setPosition(0, 0);
      layer.sprite.tilePositionY = 0;
    });
    this.groundRect.setPosition(0, this.groundY).setSize(ARENA_WIDTH, height - this.groundY + 4);
    this.groundTiles.setPosition(0, this.groundY - 6).setSize(ARENA_WIDTH, 88);
    this.groundTiles.setTileScale(1.4, 1.1);
    for (const prop of this.props) prop.setY(this.groundY + 4);
    for (const name of ['boss-exit', 'boss-gate']) {
      const node = this.children.getByName(name) as Phaser.GameObjects.Container | null;
      node?.setY(this.groundY);
    }
    this.drawLava(0);
    this.vignette.setSize(width, height);
    this.cameras.main.setBounds(0, 0, ARENA_WIDTH, height);
  };


  private drawLava(time: number): void {
    if (!this.lavaGraphics || this.bossId !== 2) return;
    const g = this.lavaGraphics;
    g.clear();
    g.fillStyle(0x8e241c, 1);
    g.fillRect(0, this.groundY + 26, ARENA_WIDTH, 90);
    for (let x = 20; x < ARENA_WIDTH; x += 74) {
      const wobble = Math.sin(time / 420 + x * 0.05) * 5;
      g.fillStyle(0xff5a2a, 0.92);
      g.fillEllipse(x + wobble, this.groundY + 42, 92, 26);
      g.fillStyle(0xffa04c, 0.95);
      g.fillEllipse(x - wobble, this.groundY + 38, 52, 15);
      g.fillStyle(0xffe9a8, 0.9);
      g.fillEllipse(x + wobble, this.groundY + 36, 22, 7);
    }
    g.fillStyle(0x1c1018, 1);
    for (let x = 55; x < ARENA_WIDTH; x += 148) {
      g.fillEllipse(x, this.groundY + 30, 70, 13);
    }
  }

  private startFight(): void {
    this.phase = 'intro';
    this.bossState = 'idle';
    this.bossHp = this.bossBalance.maxHp;
    this.bossX = BOSS_START_X;
    this.bossFacing = -1;
    this.heroX = HERO_START_X;
    this.facing = 1;
    this.jumpOffset = 0;
    this.jumpVelocity = 0;
    this.grounded = true;
    this.currentAttack = null;
    this.attackZone = null;
    this.enrageAnnounced = false;
    this.player.hp = derivedStats(this.player).maxHp;
    this.introUntil = this.time.now + 1600;
    this.nextAttackAt = this.introUntil + 700;
    this.tweens.killTweensOf(this.fistFront);
    this.tweens.killTweensOf(this.fistBack);
    this.bossSprite.clearTint();
    this.bossSprite.play(this.visual.idleAnim, true);
    this.heroSprite.play(`${this.player.heroClass}-idle`, true);
    this.rock.setVisible(false);
    this.hidePanel();
    this.redrawGate();
    this.introNode?.classList.remove('hidden');
    this.updateBossBar();
    this.updateHud(this.time.now);
  }

  private setupCleared(): void {
    this.phase = 'cleared';
    this.bossState = 'down';
    this.bossHp = 0;
    this.bossX = BOSS_START_X;
    this.heroX = HERO_START_X;
    this.currentAttack = null;
    this.attackZone = null;
    this.bossSprite.play(this.visual.deathAnim, true);
    this.rock.setVisible(false);
    this.hidePanel();
    this.introNode?.classList.add('hidden');
    this.redrawGate();
    this.hud?.toast(this.visual.already);
    this.updateBossBar();
  }

  private winFight(): void {
    sfx('win');
    setMood('zone');
    this.phase = 'won';
    this.bossState = 'down';
    this.bossHp = 0;
    this.currentAttack = null;
    this.attackZone = null;
    this.rock.setVisible(false);
    this.setWarning('');
    this.bossSprite.clearTint();
    this.bossSprite.play(this.visual.deathAnim, true);
    if (!reducedMotion()) this.cameras.main.shake(320, 0.01);
    this.burst(this.bossX, this.groundY - 90, 0x8a7aa8, 36, 300);
    this.burst(this.bossX, this.groundY - 90, 0xF2BF4C, 20, 240);
    const victory = applyBossVictoryFor(this.player, this.bossId);
    if (victory.firstWin) {
      const reward =
        this.bossId === 1
          ? makeGear(nextItemId('golem'), 'amulet', 'epic', Math.max(4, this.player.level))
          : this.bossId === 2
            ? makeGear(nextItemId('demon-slime'), 'weapon', 'epic', Math.max(8, this.player.level), weaponKindForClass(this.player.heroClass))
            : makeGear(nextItemId('executioner'), 'armor', 'legendary', Math.max(12, this.player.level));
      addLootToBag(this.player, reward);
      this.hud?.toast(lt.lootFound(gearName(reward)));
    }
    this.saveNow();
    this.redrawGate();
    this.updateBossBar();
    this.updateHud(this.time.now);
    this.time.delayedCall(1000, () => {
      if (this.phase !== 'won') return;
      this.showPanel(
        victory.firstWin ? this.visual.win : lt.bossWinRematch,
        victory.firstWin ? lt.bossReward(victory.gold, victory.xp) : '',
        [
          { label: this.visual.nextLabel, primary: true, action: () => this.travelNext() },
          { label: lt.bossFightAgain, action: () => this.startFight() },
          { label: this.visual.backLabel, action: () => this.exitFight() },
        ],
      );
    });
  }

  private loseFight(): void {
    sfx('lose');
    setMood('zone');
    this.phase = 'lost';
    this.bossState = 'idle';
    this.currentAttack = null;
    this.attackZone = null;
    this.rock.setVisible(false);
    this.setWarning('');
    this.heroSprite.play(`${this.player.heroClass}-idle`, true);
    this.bossSprite.play(this.visual.enrageAnim, true);
    this.hud?.toast(this.visual.lose);
    this.saveNow();
    this.time.delayedCall(900, () => {
      if (this.phase !== 'lost') return;
      this.showPanel(this.visual.lose, lt.bossHint, [
        { label: lt.bossRetry, primary: true, action: () => this.startFight() },
        { label: lt.bossExit, action: () => this.exitFight() },
      ]);
    });
  }

  private exitFight(): void {
    if (this.phase === 'lost') {
      this.player.hp = derivedStats(this.player).maxHp;
      this.saveNow();
      this.registry.set('entry', 'boss-lose');
    } else {
      this.player.hp = Math.max(1, this.player.hp);
      this.saveNow();
      this.registry.set('entry', 'boss');
    }
    this.registry.set('zone', this.bossId);
    this.scene.start('zone1');
  }

  private travelNext(): void {
    if (!bossDefeatedFlag(this.player, this.bossId)) {
      this.hud?.toast(this.bossId === 1 ? lt.zone2Locked : lt.zone3Locked);
      return;
    }
    this.saveNow();
    if (this.bossId === 3) {
      this.registry.set('entry', 'zone1-return');
      this.scene.start('village');
      return;
    }
    this.registry.set('zone', this.bossId + 1);
    this.registry.set('entry', 'map');
    this.scene.start('zone1');
  }

  private interact(): void {
    if ((this.phase === 'won' || this.phase === 'cleared') && Math.abs(this.heroX - GATE_X) < 130) {
      this.travelNext();
      return;
    }
    if (Math.abs(this.heroX - EXIT_X) < 110) {
      this.exitFight();
      return;
    }
    if (this.phase === 'cleared' && Math.abs(this.heroX - this.bossX) < 220) {
      this.startFight();
      return;
    }
    if (this.heroCanAct()) this.performAction();
  }


  private inputDirection(): number {
    let direction = 0;
    if (this.keys['A']?.isDown || this.keys['LEFT']?.isDown || this.heldDirections.has(-1)) direction -= 1;
    if (this.keys['D']?.isDown || this.keys['RIGHT']?.isDown || this.heldDirections.has(1)) direction += 1;
    return direction;
  }

  private heroCanAct(): boolean {
    return this.phase === 'intro' || this.phase === 'fighting';
  }

  private currentAction(): ContextAction {
    if ((this.phase === 'won' || this.phase === 'cleared') && Math.abs(this.heroX - GATE_X) < 130) return 'enter';
    if (Math.abs(this.heroX - EXIT_X) < 110) return 'enter';
    return 'attack';
  }

  private tryJump(): void {
    if (!this.grounded || !this.heroCanAct()) return;
    this.grounded = false;
    sfx('jump');
    this.jumpVelocity = balance.hero.jumpVelocity;
    this.heroSprite.play(`${this.player.heroClass}-jump`, true);
  }

  private tryDodge(direction: number): void {
    const now = this.time.now;
    if (now < this.dodgeReadyAt || !this.heroCanAct()) return;
    this.dodgeDirection = direction === 0 ? this.facing : direction;
    this.facing = this.dodgeDirection;
    this.dodgeUntil = now + balance.hero.dodgeMs;
    sfx('dodge');
    this.dodgeReadyAt = now + derivedStats(this.player).dodgeCooldownMs;
    this.invulnerableUntil = Math.max(this.invulnerableUntil, this.dodgeUntil + 80);
  }

  private swingSword(big: boolean): void {
    sfx(this.player.heroClass === 'archer' ? 'shoot' : this.player.heroClass === 'mage' ? 'fire' : 'swing');
    this.tweens.killTweensOf(this.sword);
    const heroClass = this.player.heroClass;
    if (heroClass === 'archer') {
      this.sword.setRotation(-0.28);
      this.tweens.add({ targets: this.sword, rotation: 0.12, duration: big ? 240 : 160, ease: 'Cubic.easeOut' });
    } else if (heroClass === 'mage') {
      this.sword.setRotation(-0.7);
      this.tweens.add({ targets: this.sword, rotation: 0.35, duration: big ? 280 : 190, ease: 'Cubic.easeOut' });
    } else {
      this.sword.setRotation(-1.25);
      this.tweens.add({ targets: this.sword, rotation: 1.05, duration: big ? 240 : 170, ease: 'Cubic.easeOut' });
    }
    this.slashArc.clear();
    const arcColor = heroClass === 'archer' ? 0x9fe8b0 : heroClass === 'mage' ? 0xc9a8ff : 0xffe9a8;
    this.slashArc.lineStyle(big ? 9 : 6, arcColor, 0.75);
    this.slashArc.beginPath();
    this.slashArc.arc(10, -46, big ? 82 : 64, -1.15, 0.95, false);
    this.slashArc.strokePath();
    this.slashArc.setAlpha(1);
    this.tweens.add({ targets: this.slashArc, alpha: 0, duration: 220, ease: 'Cubic.easeOut' });
    this.heroSprite.play(`${this.player.heroClass}-attack`, true);
  }

  private spawnProjectile(
    kind: BossProjectile['kind'],
    x: number,
    y: number,
    vx: number,
    vy: number,
    multiplier: number,
    options: { readonly pierce?: boolean; readonly radius?: number; readonly gravity?: number; readonly life?: number } = {},
  ): void {
    const graphics = this.add.graphics().setDepth(18);
    if (kind === 'arrow') {
      graphics.lineStyle(3, 0xd8c49a, 1);
      graphics.lineBetween(-20, 0, 16, 0);
      graphics.fillStyle(0xdfe8f2, 1);
      graphics.fillTriangle(16, -4, 16, 4, 28, 0);
      graphics.fillStyle(0x9fe8b0, 1);
      graphics.fillTriangle(-20, 0, -30, -6, -28, 0);
      graphics.fillTriangle(-20, 0, -30, 6, -28, 0);
    } else if (kind === 'fireball') {
      graphics.fillStyle(0xff5a2a, 0.35);
      graphics.fillCircle(0, 0, 24);
      graphics.fillStyle(0xff8a3c, 1);
      graphics.fillCircle(0, 0, 14);
      graphics.fillStyle(0xffe9a8, 1);
      graphics.fillCircle(-3, -3, 7);
    } else {
      graphics.fillStyle(0xb06ee8, 0.35);
      graphics.fillCircle(0, 0, 20);
      graphics.fillStyle(0xc9a8ff, 1);
      graphics.fillCircle(0, 0, 11);
      graphics.fillStyle(0xf3e6ff, 1);
      graphics.fillCircle(-3, -3, 5);
    }
    graphics.setPosition(x, y);
    graphics.setRotation(Math.atan2(vy, vx));
    this.projectiles.push({
      graphics, x, y, vx, vy, kind, multiplier,
      pierce: options.pierce ?? false,
      radius: options.radius ?? 0,
      gravity: options.gravity ?? 0,
      life: options.life ?? 1100,
      hitDone: false,
    });
  }

  private rangedMultiplier(base: number): number {
    const stats = derivedStats(this.player);
    return base * (1 + stats.skillBonus + stats.rangedBonus);
  }

  private explodeAt(x: number, y: number, radius: number, multiplier: number): void {
    this.burst(x, y, 0xff8a3c, 26, 280);
    this.burst(x, y, 0xffe9a8, 14, 200);
    const ring = this.add.graphics().setDepth(17);
    ring.lineStyle(7, 0xff8a3c, 0.85);
    ring.strokeCircle(x, y, radius * 0.45);
    this.tweens.add({ targets: ring, alpha: 0, scaleX: 2.1, scaleY: 2.1, duration: 320, onComplete: () => ring.destroy() });
    this.cameras.main.shake(160, 0.006);
    if (this.heroCanAct() && Math.abs(this.bossX - x) <= radius + 70) this.hitBoss(multiplier);
  }

  private updateProjectiles(dt: number): void {
    for (let index = this.projectiles.length - 1; index >= 0; index -= 1) {
      const projectile = this.projectiles[index];
      if (!projectile) continue;
      projectile.life -= dt * 1000;
      projectile.vy += projectile.gravity * dt;
      projectile.x += projectile.vx * dt;
      projectile.y += projectile.vy * dt;
      projectile.graphics.setPosition(projectile.x, projectile.y);
      projectile.graphics.setRotation(Math.atan2(projectile.vy, projectile.vx));
      let consumed = false;
      if (
        this.heroCanAct() &&
        !projectile.hitDone &&
        Math.abs(this.bossX - projectile.x) <= 105 &&
        Math.abs(this.groundY - 110 - projectile.y) <= 150
      ) {
        projectile.hitDone = true;
        if (projectile.kind === 'fireball') {
          this.explodeAt(projectile.x, projectile.y, projectile.radius || 130, projectile.multiplier);
          consumed = true;
        } else {
          this.hitBoss(projectile.multiplier);
          if (!projectile.pierce) consumed = true;
        }
      }
      const outOfBounds = projectile.x < 15 || projectile.x > ARENA_WIDTH - 15 || projectile.y > this.groundY + 10;
      if (!consumed && outOfBounds && projectile.kind === 'fireball') {
        this.explodeAt(
          Phaser.Math.Clamp(projectile.x, 60, ARENA_WIDTH - 60),
          Math.min(projectile.y, this.groundY - 30),
          projectile.radius || 130,
          projectile.multiplier,
        );
        consumed = true;
      }
      if (consumed || projectile.life <= 0 || outOfBounds) {
        projectile.graphics.destroy();
        this.projectiles.splice(index, 1);
      }
    }
    const now = this.time.now;
    for (let index = this.meteors.length - 1; index >= 0; index -= 1) {
      const meteor = this.meteors[index];
      if (!meteor || now < meteor.strikeAt) continue;
      meteor.telegraph.destroy();
      this.meteors.splice(index, 1);
      const rock = this.add.graphics().setDepth(19);
      rock.fillStyle(0xff5a2a, 0.4);
      rock.fillCircle(0, 0, 34);
      rock.fillStyle(0x6b3a24, 1);
      rock.fillCircle(0, 0, 20);
      rock.fillStyle(0xffa04c, 1);
      rock.fillCircle(-5, -5, 10);
      rock.setPosition(meteor.x + 190, this.groundY - 460);
      this.tweens.add({
        targets: rock,
        x: meteor.x,
        y: this.groundY - 36,
        duration: 260,
        ease: 'Cubic.easeIn',
        onComplete: () => {
          rock.destroy();
          this.explodeAt(meteor.x, this.groundY - 36, meteor.radius, meteor.multiplier);
        },
      });
    }
  }

  private performAction(): void {
    if (!this.heroCanAct()) {
      if (this.phase === 'won' || this.phase === 'cleared') this.interact();
      return;
    }
    const now = this.time.now;
    if (now < this.attackReadyAt) return;
    this.attackReadyAt = now + derivedStats(this.player).attackCooldownMs;
    this.facing = this.bossX >= this.heroX ? 1 : -1;
    this.swingSword(false);
    const heroY = this.groundY - this.jumpOffset - 54;
    if (this.player.heroClass === 'archer') {
      this.spawnProjectile('arrow', this.heroX + this.facing * 34, heroY, this.facing * 760, 0, 1, { life: 1100 });
    } else if (this.player.heroClass === 'mage') {
      this.spawnProjectile('bolt', this.heroX + this.facing * 34, heroY, this.facing * 590, 0, 1, { life: 1200 });
    } else if (Math.abs(this.bossX - this.heroX) <= balance.hero.attackRange + 82) {
      this.hitBoss(1);
    }
  }

  private trySkill(index: number): void {
    const skill: SkillBalance | undefined = skillsForClass(this.player.heroClass)[index];
    if (!skill || !this.heroCanAct()) return;
    const now = this.time.now;
    if (!skillUnlocked(skill, this.player.level)) {
      this.hud?.toast(lt.skillLocked(skill.unlockLevel));
      return;
    }
    if (now < (this.skillReadyAt[index] ?? 0)) return;
    this.skillReadyAt[index] = now + skill.cooldownMs;
    this.attackReadyAt = Math.max(this.attackReadyAt, now + 320);
    const skillMult = skill.damageMultiplier * (1 + derivedStats(this.player).skillBonus);
    const distance = Math.abs(this.bossX - this.heroX);
    const heroY = this.groundY - this.jumpOffset - 54;
    this.facing = this.bossX >= this.heroX ? 1 : -1;
    this.swingSword(true);
    if (skill.id === 'slash') {
      if (distance <= skill.range + 70) this.hitBoss(skillMult);
    } else if (skill.id === 'whirl') {
      this.tweens.killTweensOf(this.sword);
      this.sword.setRotation(0);
      this.tweens.add({ targets: this.sword, rotation: Math.PI * 2, duration: 380, ease: 'Cubic.easeOut' });
      this.slashArc.clear();
      this.slashArc.lineStyle(8, 0xF2BF4C, 0.8);
      this.slashArc.strokeCircle(0, -46, skill.range * 0.72);
      this.slashArc.setAlpha(1);
      this.tweens.add({ targets: this.slashArc, alpha: 0, duration: 340 });
      if (distance <= skill.range + 70) this.hitBoss(skillMult);
      this.cameras.main.shake(140, 0.004);
    } else if (skill.id === 'shadow') {
      const direction = this.bossX >= this.heroX ? 1 : -1;
      this.facing = direction;
      this.invulnerableUntil = Math.max(this.invulnerableUntil, now + 320);
      const destination = Phaser.Math.Clamp(this.bossX - direction * 120, 55, ARENA_WIDTH - 55);
      const tweenTarget = { x: this.heroX };
      this.tweens.add({
        targets: tweenTarget,
        x: destination,
        duration: 170,
        ease: 'Cubic.easeOut',
        onUpdate: () => { this.heroX = tweenTarget.x; },
        onComplete: () => {
          if (this.heroCanAct()) this.hitBoss(skillMult);
        },
      });
    } else if (skill.id === 'piercing') {
      this.spawnProjectile('arrow', this.heroX + this.facing * 38, heroY, this.facing * 980, 0, this.rangedMultiplier(skill.damageMultiplier), {
        pierce: true,
        life: 1100,
      });
    } else if (skill.id === 'volley') {
      for (let shot = -2; shot <= 2; shot += 1) {
        this.spawnProjectile('arrow', this.heroX + this.facing * 36, heroY, this.facing * 720, shot * 105, this.rangedMultiplier(skill.damageMultiplier), {
          gravity: 260,
          life: 1150,
        });
      }
    } else if (skill.id === 'arrowRain') {
      for (let shot = 0; shot < 12; shot += 1) {
        const offset = (shot - 5.5) * 30;
        this.time.delayedCall(shot * 65, () => {
          this.spawnProjectile('arrow', Phaser.Math.Clamp(this.bossX + offset + 150, 50, ARENA_WIDTH - 50), this.groundY - 470, -260, 560, this.rangedMultiplier(skill.damageMultiplier), {
            gravity: 420,
            life: 900,
          });
        });
      }
      this.hud?.toast(lt.skillArrowRain);
    } else if (skill.id === 'fireball') {
      this.spawnProjectile('fireball', this.heroX + this.facing * 40, heroY, this.facing * 640, 0, this.rangedMultiplier(skill.damageMultiplier), {
        radius: skill.radius ?? 135,
        life: 1250,
      });
    } else if (skill.id === 'frostRing') {
      const radius = skill.radius ?? 225;
      const ring = this.add.graphics().setDepth(17);
      ring.lineStyle(10, 0x7ad8f2, 0.9);
      ring.strokeCircle(this.heroX, this.groundY - 44, radius * 0.4);
      this.tweens.add({ targets: ring, alpha: 0, scaleX: 2.4, scaleY: 1.15, duration: 460, onComplete: () => ring.destroy() });
      if (distance <= radius + 70) {
        this.bossSlowUntil = now + (skill.slowMs ?? 3200) + derivedStats(this.player).slowBonusMs;
        this.hud?.toast(lt.slowed);
        this.hitBoss(skillMult);
      }
      this.burst(this.heroX, this.groundY - 44, 0x7ad8f2, 24, 240);
    } else if (skill.id === 'meteor') {
      const targetX = Phaser.Math.Clamp(this.bossX, 90, ARENA_WIDTH - 90);
      const telegraph = this.add.graphics().setDepth(7);
      telegraph.fillStyle(0xff3524, 0.28);
      telegraph.fillEllipse(targetX, this.groundY - 16, (skill.radius ?? 175) * 2, 44);
      telegraph.lineStyle(3, 0xff3524, 0.95);
      telegraph.strokeEllipse(targetX, this.groundY - 16, (skill.radius ?? 175) * 2, 44);
      this.meteors.push({
        x: targetX,
        strikeAt: now + 700,
        multiplier: this.rangedMultiplier(skill.damageMultiplier),
        radius: skill.radius ?? 175,
        telegraph,
      });
      this.hud?.toast(lt.skillMeteor);
    }
  }

  private hitBoss(multiplier: number): void {
    if (!this.heroCanAct() || this.bossHp <= 0) return;
    const now = this.time.now;
    const roll = rollDamageForPlayer(this.player, multiplier, Math.random);
    sfx(roll.crit ? 'crit' : 'bossHit');
    if (this.player.powerHits > 0) this.player.powerHits -= 1;
    this.bossHp = Math.max(0, this.bossHp - roll.amount);
    this.bossFlashUntil = now + 80;
    this.bossSprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.floatingText(this.bossX, this.groundY - 248, String(roll.amount), roll.crit ? '#F2BF4C' : '#F3E6C8', roll.crit ? 42 : 30);
    this.burst(this.bossX - this.bossFacing * 40, this.groundY - 110, 0xffa04c, roll.crit ? 14 : 8, roll.crit ? 240 : 170);
    this.freezeUntil = Math.max(this.freezeUntil, now + balance.hitStopMs);
    this.cameras.main.shake(90, roll.crit ? 0.005 : 0.0028);
    if (!this.enrageAnnounced && this.bossHp > 0 && this.bossHp / this.bossBalance.maxHp <= this.bossBalance.enrageHpFraction) {
      this.enrageAnnounced = true;
      sfx('warn');
      this.hud?.toast(this.visual.enrage);
      this.bossSprite.play(this.visual.enrageAnim, true);
    }
    this.updateBossBar();
    if (this.bossHp <= 0) this.winFight();
  }

  private hurtHero(amount: number, fromX: number): void {
    const now = this.time.now;
    if (now < this.invulnerableUntil || !this.heroCanAct()) return;
    amount = reducedDamage(this.player, amount);
    sfx('slam');
    this.player.hp -= amount;
    this.invulnerableUntil = now + 650;
    const direction = this.heroX >= fromX ? 1 : -1;
    this.heroX = Phaser.Math.Clamp(this.heroX + direction * 34, 55, ARENA_WIDTH - 55);
    this.heroSprite.setTint(0xff6b5e).setTintMode(Phaser.TintModes.FILL);
    this.time.delayedCall(110, () => this.heroSprite.setTintMode(Phaser.TintModes.MULTIPLY).setTint(CLASS_TINT[this.player.heroClass]));
    this.floatingText(this.heroX, this.groundY - 128, `-${amount}`, '#ff8a7a', 32);
    this.burst(this.heroX, this.groundY - 52, 0xff5a4c, 12, 190);
    this.cameras.main.shake(170, 0.007);
    this.vignette.setAlpha(0.3);
    this.tweens.add({ targets: this.vignette, alpha: 0, duration: 380 });
    if (this.player.hp <= 0) {
      this.player.hp = 0;
      this.loseFight();
    }
    this.updateHud(now);
  }


  private enraged(): boolean {
    return this.bossHp / this.bossBalance.maxHp <= this.bossBalance.enrageHpFraction;
  }

  private setWarning(text: string): void {
    if (this.warningNode) this.warningNode.textContent = text;
  }

  private startAttack(time: number): void {
    const distance = Math.abs(this.heroX - this.bossX);
    const attack = chooseBossAttackFor(this.bossId, distance, this.lastAttack, Math.random);
    this.currentAttack = attack;
    this.lastAttack = attack;
    this.bossFacing = this.heroX >= this.bossX ? 1 : -1;
    this.bossState = 'windup';
    const attackBalance = this.bossBalance.attacks[attack];
    const slowed = time < this.bossSlowUntil;
    const windup = (attackBalance?.windupMs ?? 1000) * (this.enraged() ? 0.85 : 1) * (slowed ? 1.3 : 1);
    this.strikeAt = time + windup;
    this.attackZones = bossAttackZones(this.bossId, attack, this.bossX, this.bossFacing, this.heroX);
    this.attackZone = this.attackZones[0] ?? null;
    this.bossSprite.play(ATTACK_ANIM[attack], true);
    sfx('warn');
    this.setWarning(ATTACK_WARNING[attack]);
    if (attack === 'slam') {
      this.tweens.killTweensOf(this.fistFront);
      this.tweens.add({
        targets: this.fistFront,
        x: this.bossFacing * 118,
        y: -205,
        duration: windup * 0.75,
        ease: 'Cubic.easeOut',
      });
    } else if (attack === 'rock') {
      this.rockFrom = { x: this.bossX + this.bossFacing * 105, y: this.groundY - 190 };
      this.rockTo = { x: this.heroX, y: this.groundY - 16 };
      this.rockStartedAt = time;
      this.rock.setPosition(this.rockFrom.x, this.rockFrom.y).setVisible(true);
    } else if (attack === 'leapSlam') {
      const target = { x: this.bossX };
      const destination = Phaser.Math.Clamp(this.heroX, 190, ARENA_WIDTH - 190);
      this.tweens.add({
        targets: target,
        x: destination,
        duration: windup * 0.92,
        ease: 'Cubic.easeInOut',
        onUpdate: () => { this.bossX = target.x; },
      });
      this.tweens.add({
        targets: this.bossSprite,
        y: this.visual.yOffset - 150,
        duration: windup * 0.46,
        yoyo: true,
        ease: 'Cubic.easeOut',
      });
    } else if (attack === 'guillotine') {
      this.rockFrom = { x: this.heroX, y: this.groundY - 430 };
      this.rockTo = { x: this.heroX, y: this.groundY - 30 };
      this.rockStartedAt = time;
    }
  }

  private resolveAttack(time: number): void {
    const attack = this.currentAttack;
    if (!attack || this.attackZones.length === 0) return;
    const stats = this.bossBalance.attacks[attack];
    if (!stats) return;
    const hit = anyZoneHitsHero(this.attackZones, this.heroX, this.jumpOffset, time < this.invulnerableUntil);
    if (attack === 'laser') {
      this.bossState = 'strike';
      this.stateUntil = time + this.bossBalance.laserDurationMs;
      this.bossSprite.play('stone-golem-laser-beam', true);
      this.cameras.main.shake(160, 0.005);
      if (hit) this.hurtHero(stats.damage, this.bossX);
      return;
    }
    if (attack === 'lavaPools' || attack === 'spirits') {
      this.bossState = 'strike';
      this.stateUntil = time + 2300;
      this.cameras.main.shake(180, 0.007);
      for (const zone of this.attackZones) {
        const centerX = (zone.x1 + zone.x2) / 2;
        this.burst(centerX, this.groundY - 18, attack === 'lavaPools' ? 0xff5a2a : 0x9a7ae8, 18, 230);
        if (attack === 'spirits') {
          const spirit = this.add
            .sprite(centerX, this.groundY - 10, 'undead-executioner-spirit', 0)
            .setOrigin(0.5, 1)
            .setScale(2.2)
            .setDepth(8)
            .setAlpha(0.92);
          spirit.play('undead-executioner-spirit-appearing', true);
          this.spirits.push(spirit);
        }
      }
      if (hit) this.hurtHero(stats.damage, this.bossX);
      return;
    }
    if (attack === 'slam') {
      const zone = this.attackZones[0];
      const centerX = zone ? (zone.x1 + zone.x2) / 2 : this.bossX;
      this.tweens.killTweensOf(this.fistFront);
      this.tweens.add({ targets: this.fistFront, x: centerX - this.bossX, y: -24, duration: 110, ease: 'Cubic.easeIn' });
      this.burst(centerX, this.groundY - 12, 0x9a8a7a, 24, 260);
      this.burst(centerX, this.groundY - 12, 0xffa04c, 10, 200);
    } else if (attack === 'rock') {
      this.rock.setVisible(false);
      this.burst(this.rockTo.x, this.groundY - 14, 0x8a7aa8, 26, 280);
      this.burst(this.rockTo.x, this.groundY - 14, 0xffa04c, 10, 200);
    } else if (attack === 'cleave' || attack === 'axeCleave') {
      const zone = this.attackZones[0];
      const centerX = zone ? (zone.x1 + zone.x2) / 2 : this.bossX;
      this.burst(centerX, this.groundY - 50, attack === 'cleave' ? 0xff8a6a : 0xc9bce0, 26, 280);
      const slash = this.add.graphics().setDepth(16);
      slash.lineStyle(12, attack === 'cleave' ? 0xff8a6a : 0xe8e0ff, 0.85);
      slash.beginPath();
      slash.arc(this.bossX, this.groundY - 90, 210, this.bossFacing > 0 ? -1.1 : Math.PI - 0.9, this.bossFacing > 0 ? 0.9 : Math.PI + 1.1, false);
      slash.strokePath();
      this.tweens.add({ targets: slash, alpha: 0, duration: 320, onComplete: () => slash.destroy() });
    } else if (attack === 'leapSlam') {
      this.burst(this.bossX, this.groundY - 14, 0xff5a2a, 34, 320);
      this.burst(this.bossX, this.groundY - 14, 0xffe9a8, 16, 230);
    } else if (attack === 'guillotine') {
      const blade = this.add.graphics().setDepth(16);
      blade.fillStyle(0xdfe8f2, 1);
      blade.fillTriangle(this.heroX - 90, this.groundY - 190, this.heroX + 90, this.groundY - 190, this.heroX + 60, this.groundY - 30);
      blade.fillRect(this.heroX - 96, this.groundY - 206, 192, 18);
      blade.fillStyle(0x4a3421, 1);
      blade.fillRect(this.heroX - 108, this.groundY - 226, 20, 220);
      blade.fillRect(this.heroX + 88, this.groundY - 226, 20, 220);
      this.tweens.add({ targets: blade, alpha: 0, duration: 520, delay: 180, onComplete: () => blade.destroy() });
      this.burst(this.heroX, this.groundY - 20, 0xc9bce0, 24, 260);
    }
    this.cameras.main.shake(220, 0.009);
    if (hit) this.hurtHero(stats.damage, this.bossX);
    this.beginRecovery(time, stats.recoveryMs);
  }

  private beginRecovery(time: number, recoveryMs: number): void {
    this.bossState = 'recovery';
    this.stateUntil = time + recoveryMs;
    this.setWarning('');
    for (const spirit of this.spirits) spirit.destroy();
    this.spirits.length = 0;
    if (this.bossId === 1) {
      this.tweens.add({
        targets: this.fistFront,
        x: this.bossFacing * 104,
        y: -72,
        duration: Math.min(420, recoveryMs),
        delay: 140,
        ease: 'Cubic.easeOut',
      });
    }
  }

  private updateBoss(time: number, dt: number): void {
    if (this.phase === 'intro') {
      if (time >= this.introUntil) {
        this.phase = 'fighting';
        this.introNode?.classList.add('hidden');
      }
      return;
    }
    if (this.phase !== 'fighting') return;
    if (this.bossState === 'idle') {
      this.bossFacing = this.heroX >= this.bossX ? 1 : -1;
      const distance = Math.abs(this.heroX - this.bossX);
      const preferred = this.bossId === 2 ? 360 : 310;
      if (distance > preferred) {
        const speed = this.bossBalance.speed * (time < this.bossSlowUntil ? 0.45 : 1);
        this.bossX += Math.sign(this.heroX - this.bossX) * speed * dt;
        this.bossX = Phaser.Math.Clamp(this.bossX, 190, ARENA_WIDTH - 190);
      }
      const wanted = this.enraged() ? this.visual.enrageAnim : this.visual.idleAnim;
      if (this.bossSprite.anims.currentAnim?.key !== wanted) this.bossSprite.play(wanted, true);
      if (time >= this.nextAttackAt) this.startAttack(time);
    } else if (this.bossState === 'windup') {
      if (this.currentAttack === 'rock') {
        const t = Phaser.Math.Clamp((time - this.rockStartedAt) / Math.max(1, this.strikeAt - this.rockStartedAt), 0, 1);
        const x = this.rockFrom.x + (this.rockTo.x - this.rockFrom.x) * t;
        const y = this.rockFrom.y + (this.rockTo.y - this.rockFrom.y) * t - Math.sin(t * Math.PI) * 190;
        this.rock.setPosition(x, y).setRotation(t * 5);
      }
      if (time >= this.strikeAt) this.resolveAttack(time);
    } else if (this.bossState === 'strike') {
      const attack = this.currentAttack;
      if (attack && this.attackZones.length > 0) {
        const stats = this.bossBalance.attacks[attack];
        if (stats && anyZoneHitsHero(this.attackZones, this.heroX, this.jumpOffset, time < this.invulnerableUntil)) {
          this.hurtHero(stats.damage, this.bossX);
        }
        if (attack === 'laser' && Math.random() < 0.5) {
          const beamX = this.bossFacing > 0
            ? this.bossX + Math.random() * (ARENA_WIDTH - this.bossX)
            : Math.random() * this.bossX;
          this.burst(beamX, this.groundY - 30, 0xffa04c, 2, 120);
        }
        if ((attack === 'lavaPools' || attack === 'spirits') && Math.random() < 0.35) {
          const zone = this.attackZones[Math.floor(Math.random() * this.attackZones.length)];
          if (zone) {
            this.burst((zone.x1 + zone.x2) / 2, this.groundY - 24, attack === 'lavaPools' ? 0xff8a3c : 0x9a7ae8, 3, 130);
          }
        }
      }
      if (time >= this.stateUntil) {
        const recovery = attack ? (this.bossBalance.attacks[attack]?.recoveryMs ?? 700) : 700;
        this.beginRecovery(time, recovery);
      }
    } else if (this.bossState === 'recovery') {
      if (time >= this.stateUntil) {
        this.bossState = 'idle';
        this.currentAttack = null;
        this.attackZone = null;
        this.attackZones = [];
        this.nextAttackAt =
          time + (this.enraged() ? this.bossBalance.enrageAttackIntervalMs : this.bossBalance.attackIntervalMs);
      }
    }
  }

  private drawTelegraph(time: number): void {
    const g = this.telegraph;
    g.clear();
    this.telegraphMark.setVisible(false);
    if (this.attackZones.length === 0 || this.phase !== 'fighting') return;
    const pulse = 0.24 + Math.sin(time / 90) * 0.1;
    const attack = this.currentAttack;
    if (attack === 'laser' && this.bossState === 'windup') {
      const zone = this.attackZones[0];
      if (!zone) return;
      g.fillStyle(0xff3524, pulse * 0.55);
      g.fillRect(zone.x1, this.groundY - 92, zone.x2 - zone.x1, 76);
      g.lineStyle(3, 0xff3524, 0.95);
      g.lineBetween(this.bossX, this.groundY - 86, this.bossFacing > 0 ? ARENA_WIDTH : 0, this.groundY - 54);
      this.telegraphMark.setPosition(this.bossX + this.bossFacing * 150, this.groundY - 120).setVisible(true);
      return;
    }
    if (attack === 'laser' && this.bossState === 'strike') {
      const zone = this.attackZones[0];
      if (!zone) return;
      const flicker = 0.65 + Math.random() * 0.3;
      g.fillStyle(0xff5a2a, flicker);
      g.fillRect(zone.x1, this.groundY - 84, zone.x2 - zone.x1, 62);
      g.fillStyle(0xffe9a8, flicker);
      g.fillRect(zone.x1, this.groundY - 62, zone.x2 - zone.x1, 18);
      return;
    }
    if (this.bossState !== 'windup' && this.bossState !== 'strike') return;
    for (const zone of this.attackZones) {
      const isLava = attack === 'lavaPools';
      const isSpirit = attack === 'spirits';
      const color = isSpirit ? 0x9a7ae8 : 0xff3524;
      g.fillStyle(isLava && this.bossState === 'strike' ? 0xff5a2a : color, this.bossState === 'strike' ? 0.55 : pulse);
      g.fillRect(zone.x1, this.groundY - 34, zone.x2 - zone.x1, 34);
      g.lineStyle(3, color, 0.95);
      g.strokeRect(zone.x1, this.groundY - 34, zone.x2 - zone.x1, 34);
      if (attack === 'guillotine') {
        const centerX = (zone.x1 + zone.x2) / 2;
        g.lineStyle(2, color, 0.65);
        g.lineBetween(centerX, this.groundY - 34, centerX, this.groundY - 300);
        g.fillStyle(0xdfe8f2, 0.75);
        g.fillTriangle(centerX - 70, this.groundY - 300, centerX + 70, this.groundY - 300, centerX + 44, this.groundY - 220);
      }
      if (attack === 'leapSlam') {
        const centerX = (zone.x1 + zone.x2) / 2;
        g.lineStyle(2, color, 0.6);
        g.lineBetween(centerX, this.groundY - 34, centerX, this.groundY - 190);
      }
    }
    const first = this.attackZones[0];
    if (first && this.bossState === 'windup') {
      this.telegraphMark.setPosition((first.x1 + first.x2) / 2, this.groundY - 48).setVisible(true);
    }
  }

  private drawBossGlow(time: number): void {
    const g = this.bossGlow;
    g.clear();
    if (this.bossId !== 1 || this.phase === 'cleared' || this.phase === 'won') return;
    const windup = this.bossState === 'windup';
    const color = windup ? 0xff3524 : this.enraged() ? 0xff7a2a : 0xF2BF4C;
    const pulse = 1 + Math.sin(time / (windup ? 70 : 260)) * 0.18;
    for (const side of [-1, 1]) {
      const eyeX = side * 17 + this.bossFacing * 7;
      g.fillStyle(color, 0.25);
      g.fillCircle(eyeX, -158, 13 * pulse);
      g.fillStyle(color, 1);
      g.fillEllipse(eyeX, -158, 11 * pulse, 7 * pulse);
    }
    g.fillStyle(color, 0.22);
    g.fillCircle(this.bossFacing * 5, -86, 30 * pulse);
    g.fillStyle(color, 0.95);
    g.fillCircle(this.bossFacing * 5, -86, (windup ? 15 : 11) * pulse);
    g.fillStyle(0xfff3c4, 0.95);
    g.fillCircle(this.bossFacing * 5, -86, 5 * pulse);
  }


  private readonly floatPool: Phaser.GameObjects.Text[] = [];
  private floatingText(x: number, y: number, text: string, color: string, size: number): void {
    // Pooled like Step A: per-hit Text create/destroy crashes Phaser
    // ("Texture key already in use" -> null context) in long fights.
    const node = this.floatPool.find((entry) => !entry.visible) ?? this.floatPool[0];
    if (!node) return;
    this.tweens.killTweensOf(node);
    node.setText(text).setColor(color).setFontSize(size)
      .setPosition(x, y).setAlpha(1).setVisible(true);
    this.tweens.add({
      targets: node,
      y: y - 52,
      alpha: 0,
      duration: 820,
      ease: 'Cubic.easeOut',
      onComplete: () => node.setVisible(false),
    });
  }

  private burst(x: number, y: number, color: number, count: number, speed: number): void {
    for (let index = 0; index < count; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const velocity = speed * (0.35 + Math.random() * 0.75);
      const image = this.add.image(x, y, 'fx-dot').setDepth(35).setTint(color).setScale(0.16 + Math.random() * 0.3).setAlpha(0.95);
      this.particles.push({ image, vx: Math.cos(angle) * velocity, vy: Math.sin(angle) * velocity - 70, life: 0, maxLife: 420 + Math.random() * 380 });
    }
  }

  private updateBossBar(): void {
    const fraction = Phaser.Math.Clamp(this.bossHp / this.bossBalance.maxHp, 0, 1);
    if (this.bossBarFill) this.bossBarFill.style.width = `${fraction * 100}%`;
    if (this.bossBarText) this.bossBarText.textContent = `${Math.ceil(this.bossHp)} / ${this.bossBalance.maxHp}`;
  }

  private updateHud(now: number): void {
    this.lastHudAt = now;
    const skillNames = skillsForClass(this.player.heroClass).map((skill) => SKILL_NAMES[skill.id]);
    this.hud?.update({
      level: this.player.level,
      hp: Math.max(0, this.player.hp),
      maxHp: derivedStats(this.player).maxHp,
      xp: this.player.xp,
      xpNeeded: xpNeededForLevel(this.player.level),
      gold: this.player.gold,
      ore: this.player.ore,
      wood: this.player.wood,
      goalText: this.visual.goal,
      autoMode: false,
      action: this.currentAction(),
      skills: skillsForClass(this.player.heroClass).map((skill, index) => ({
        name: skillNames[index] ?? skill.id,
        locked: !skillUnlocked(skill, this.player.level),
        unlockLevel: skill.unlockLevel,
        cooldownFraction: Phaser.Math.Clamp(((this.skillReadyAt[index] ?? 0) - now) / skill.cooldownMs, 0, 1),
      })),
    });
  }

  override update(time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs, 50) / 1000;
    if (time < this.freezeUntil) return;
    const canMove = this.heroCanAct() || this.phase === 'won' || this.phase === 'cleared';
    const direction = canMove ? this.inputDirection() : 0;
    if (time < this.dodgeUntil && this.heroCanAct()) {
      this.heroX += this.dodgeDirection * balance.hero.dodgeSpeed * dt;
      if (time >= this.afterimageAt) {
        this.afterimageAt = time + 46;
        const ghost = this.add.sprite(this.heroX, this.groundY - this.jumpOffset, this.heroSprite.texture.key)
          .setOrigin(0.5, HERO_ORIGIN_Y).setScale(HERO_SCALE).setTint(0xff8a7a).setAlpha(0.4).setDepth(9).setFlipX(this.facing < 0);
        this.tweens.add({ targets: ghost, alpha: 0, duration: 260, onComplete: () => ghost.destroy() });
      }
    } else if (direction !== 0) {
      this.facing = direction;
      this.heroX += direction * balance.hero.speed * dt;
    }
    this.heroX = Phaser.Math.Clamp(this.heroX, 55, ARENA_WIDTH - 55);
    if (this.heroCanAct() && Math.abs(this.heroX - this.bossX) < 68) {
      this.heroX = this.bossX + (this.heroX >= this.bossX ? 68 : -68);
    }
    if (!this.grounded) {
      this.jumpOffset += this.jumpVelocity * dt;
      this.jumpVelocity -= balance.hero.gravity * dt;
      if (this.jumpOffset <= 0) {
        this.jumpOffset = 0;
        this.jumpVelocity = 0;
        this.grounded = true;
        this.burst(this.heroX, this.groundY - 4, 0x9a8a7a, 6, 90);
      }
    }
    const moving = direction !== 0 || time < this.dodgeUntil;
    if (canMove && this.grounded && time >= this.attackReadyAt - 180) {
      const wanted = moving ? 'hooded-hero-run' : `${this.player.heroClass}-idle`;
      if (this.heroSprite.anims.currentAnim?.key !== wanted) this.heroSprite.play(wanted, true);
    }
    if (time >= this.attackReadyAt - 160 && !this.tweens.isTweening(this.sword)) {
      this.sword.setRotation(weaponIdleRotation(this.player.heroClass, time));
    }
    this.hero.setPosition(this.heroX, this.groundY - this.jumpOffset);
    this.hero.setScale(this.facing, 1);
    this.heroLight.setPosition(this.heroX, this.groundY - 34 - this.jumpOffset * 0.6);
    const lightPulse = 1.55 + Math.sin(time / 640) * 0.08;
    this.heroLight.setScale(lightPulse, lightPulse * 0.62);

    this.updateProjectiles(dt);
    this.drawLava(time);
    this.updateBoss(time, dt);
    this.boss.setPosition(this.bossX, this.groundY);
    if (time >= this.bossFlashUntil && this.bossSprite.tintMode === Phaser.TintModes.FILL) {
      this.bossSprite.setTintMode(Phaser.TintModes.MULTIPLY).clearTint();
    }
    if (this.bossId === 1) {
      if (!this.tweens.isTweening(this.fistFront) && this.bossState === 'idle') {
        this.fistFront.setPosition(this.bossFacing * 104, -72 + Math.sin(time / 380) * 6);
      }
      this.fistBack.setPosition(-this.bossFacing * 104, -66 + Math.cos(time / 420) * 6);
    }
    this.bossSprite.setFlipX(this.bossId === 2 ? this.bossFacing > 0 : this.bossFacing < 0);
    this.drawBossGlow(time);
    this.drawTelegraph(time);

    for (let index = this.particles.length - 1; index >= 0; index -= 1) {
      const particle = this.particles[index];
      if (!particle) continue;
      particle.life += dt * 1000;
      particle.vy += 520 * dt;
      particle.image.x += particle.vx * dt;
      particle.image.y += particle.vy * dt;
      particle.image.setAlpha(Math.max(0, 0.95 * (1 - particle.life / particle.maxLife)));
      if (particle.life >= particle.maxLife) {
        particle.image.destroy();
        this.particles.splice(index, 1);
      }
    }

    const camera = this.cameras.main;
    const targetScroll = Phaser.Math.Clamp(
      this.heroX + this.facing * 46 - this.scale.width / 2,
      0,
      Math.max(0, ARENA_WIDTH - this.scale.width),
    );
    camera.scrollX += (targetScroll - camera.scrollX) * Math.min(1, dt * 5.5);
    camera.scrollY = 0;
    for (const layer of this.bgLayers) {
      layer.sprite.tilePositionX = (camera.scrollX * layer.parallax) / layer.sprite.tileScaleX;
    }
    const bossScreenX = this.bossX - camera.scrollX;
    const bossOffscreen = this.phase === 'fighting' && (bossScreenX < -40 || bossScreenX > this.scale.width + 40);
    this.bossIndicator.setVisible(bossOffscreen);
    if (bossOffscreen) {
      this.bossIndicator.setText(bossScreenX < 0 ? '◀' : '▶');
      this.bossIndicator.setPosition(bossScreenX < 0 ? 34 : this.scale.width - 34, this.scale.height * 0.42);
    }
    if (time - this.lastHudAt > 130) this.updateHud(time);
    if (time - this.lastSaveAt > 5000) {
      this.lastSaveAt = time;
      this.saveNow();
    }
  }
}
