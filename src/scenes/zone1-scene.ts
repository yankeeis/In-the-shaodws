import Phaser from 'phaser';
import { imageByKey, sheetByKey } from '../assets/manifest';
import { balance, skillsForClass } from '../game/balance';
import type { EnemyType, ResourceType, SkillBalance, SkillId } from '../game/balance';
import {
  DoubleTapTracker,
  contextualAction,
  createPlayer,
  derivedStats,
  gainXp,
  goalProgress,
  parseSave,
  pickAutoTarget,
  reducedDamage,
  rollDamageForPlayer,
  rollGold,
  skillUnlocked,
  xpNeededForLevel,
} from '../game/logic';
import { enemyKillRewards, rollLoot, useHealthPotion } from '../game/progression';
import { exportSave, loadSession, replacePlayer, saveSession } from '../game/session';
import type { AutoCandidate, ContextAction, PlayerState } from '../game/logic';
import { resolveSpawn } from '../game/zone1';
import { canEnterBossFor } from '../game/boss';
import { ZONES, bossDefeatedFlag, doorStatusFor, zoneKills, zoneUnlocked } from '../game/zones';
import type { TravelNodeId, ZoneDef, ZoneId } from '../game/zones';
import { TravelMapUi } from '../ui/travel-map';
import { lt } from '../locale/lt';
import { setMood, sfx } from '../audio/sound';
import { hideLoading, trackSceneLoading } from '../ui/polish';
import { reducedMotion } from '../game/settings';
import { Hud } from '../ui/hud';
import { TabsUi, gearName, materialLabel, showSessionNotice, showWelcomeBack } from '../ui/panels';
import { CLASS_TINT, HERO_KEY, HERO_SCALE, heroOrigin, loadHero, makeHeroAnims, makeWeaponGraphics, weaponIdleRotation } from './hero-sprite';

interface EnemyEntity {
  readonly id: string;
  readonly type: EnemyType;
  readonly homeX: number;
  x: number;
  hp: number;
  alive: boolean;
  aggro: boolean;
  attackReadyAt: number;
  windupUntil: number;
  windupPending: boolean;
  respawnAt: number;
  flashUntil: number;
  slowUntil: number;
  slowFactor: number;
  readonly container: Phaser.GameObjects.Container;
  readonly sprite: Phaser.GameObjects.Sprite;
  readonly eyes: Phaser.GameObjects.Graphics;
  readonly hpBar: Phaser.GameObjects.Graphics;
}

interface ResourceEntity {
  readonly id: string;
  readonly type: ResourceType;
  readonly x: number;
  hp: number;
  alive: boolean;
  respawnAt: number;
  shakeUntil: number;
  readonly container: Phaser.GameObjects.Container;
}

interface Particle {
  readonly image: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  life: number;
  readonly maxLife: number;
  readonly gravity: number;
}

interface LootDrop {
  readonly image: Phaser.GameObjects.Image;
  t: number;
  readonly duration: number;
  readonly fromX: number;
  readonly fromY: number;
  readonly value: number;
}

interface Projectile {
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
  readonly hitIds: Set<string>;
}

interface PendingMeteor {
  readonly x: number;
  readonly strikeAt: number;
  readonly multiplier: number;
  readonly radius: number;
  readonly telegraph: Phaser.GameObjects.Graphics;
}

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

const FONT = '"Jersey 10", sans-serif';
const SILHOUETTE_TINT = 0x2b2233;
export const BOSS_DOOR_X = balance.zoneWidth - 80;

export class Zone1Scene extends Phaser.Scene {
  private player: PlayerState = createPlayer(resolveSpawn().x);
  private hud: Hud | null = null;
  private tabs: TabsUi | null = null;
  private panelOpen = false;
  private welcomeOpen = false;
  private hero!: Phaser.GameObjects.Container;
  private heroSprite!: Phaser.GameObjects.Sprite;
  private sword!: Phaser.GameObjects.Graphics;
  private slashArc!: Phaser.GameObjects.Graphics;
  private heroLight!: Phaser.GameObjects.Image;
  private vignette!: Phaser.GameObjects.Rectangle;
  private groundRect!: Phaser.GameObjects.Rectangle;
  private groundLine!: Phaser.GameObjects.Rectangle;
  private decor!: Phaser.GameObjects.Graphics;
  private skyGraphics!: Phaser.GameObjects.Graphics;
  private readonly bgLayers: { readonly sprite: Phaser.GameObjects.TileSprite; readonly parallax: number; readonly sourceHeight: number }[] = [];
  private readonly fogLayers: { readonly sprite: Phaser.GameObjects.TileSprite; readonly parallax: number; readonly drift: number }[] = [];
  private readonly enemies: EnemyEntity[] = [];
  private readonly resources: ResourceEntity[] = [];
  private readonly particles: Particle[] = [];
  private readonly loot: LootDrop[] = [];
  private readonly embers: { readonly image: Phaser.GameObjects.Image; vx: number; vy: number }[] = [];
  private groundY = 600;
  private facing = 1;
  private jumpOffset = 0;
  private jumpVelocity = 0;
  private grounded = true;
  private attackReadyAt = 0;
  private dodgeUntil = 0;
  private dodgeReadyAt = 0;
  private dodgeDirection = 1;
  private invulnerableUntil = 0;
  private lastHurtAt = -10000;
  private manualUntil = 0;
  private patrolDirection = 1;
  private freezeUntil = 0;
  private readonly skillReadyAt: number[] = [0, 0, 0];
  private readonly heldDirections = new Set<number>();
  private readonly doubleTap = new DoubleTapTracker();
  private keys: Record<string, Phaser.Input.Keyboard.Key> = {};
  private lastHudAt = 0;
  private lastSaveAt = 0;
  private afterimageAt = 0;
  private dead = false;
  private doorContainer: Phaser.GameObjects.Container | null = null;
  private doorDrawing: Phaser.GameObjects.Graphics | null = null;
  private doorLabel: Phaser.GameObjects.Text | null = null;
  private doorStateKey = '';
  private zoneId: ZoneId = 1;
  private travelMap: TravelMapUi | null = null;
  private mapButton: HTMLButtonElement | null = null;
  private exitContainer: Phaser.GameObjects.Container | null = null;
  private readonly projectiles: Projectile[] = [];
  private readonly meteors: PendingMeteor[] = [];
  private readonly torchFlames: Phaser.GameObjects.Ellipse[] = [];

  private get zone(): ZoneDef {
    return ZONES[this.zoneId];
  }

  private get doorX(): number {
    return this.zone.width - 80;
  }

  constructor() {
    super('zone1');
  }

  preload(): void {
    trackSceneLoading(this);
    loadHero(this);
    const sheetKeys = Object.values(balance.enemies).map((enemy) => enemy.sheetKey);
    for (const key of sheetKeys) {
      if (this.textures.exists(key)) continue;
      const sheet = sheetByKey(key);
      this.load.spritesheet(key, encodeURI(sheet.file), { frameWidth: sheet.frameWidth, frameHeight: sheet.frameHeight });
    }
    for (const zone of Object.values(ZONES)) {
      for (const layerDef of zone.layers) {
        const image = imageByKey(layerDef.imageKey);
        if (!this.textures.exists(image.key)) this.load.image(image.key, encodeURI(image.file));
      }
    }
  }

  create(): void {
    hideLoading();
    setMood('zone');
    this.bgLayers.length = 0;
    this.fogLayers.length = 0;
    this.enemies.length = 0;
    this.floatPool.length = 0;
    for (let i = 0; i < 28; i += 1) {
      this.floatPool.push(this.add.text(0, 0, '', { fontFamily: FONT, fontSize: '22px', color: '#F3E6C8' })
        .setOrigin(0.5, 1).setDepth(40).setStroke('#1c1210', 5).setVisible(false));
    }
    this.resources.length = 0;
    this.particles.length = 0;
    this.loot.length = 0;
    this.embers.length = 0;
    this.heldDirections.clear();
    this.skillReadyAt.fill(0);
    this.dead = false;
    this.facing = 1;
    this.jumpOffset = 0;
    this.jumpVelocity = 0;
    this.grounded = true;
    this.attackReadyAt = 0;
    this.dodgeUntil = 0;
    this.dodgeReadyAt = 0;
    this.invulnerableUntil = 0;
    this.manualUntil = 0;
    this.freezeUntil = 0;
    this.doorStateKey = '';
    this.projectiles.length = 0;
    this.meteors.length = 0;
    this.torchFlames.length = 0;
    const session = loadSession(resolveSpawn().x);
    this.player = session.player;
    const requestedZone = this.registry.get('zone');
    this.zoneId = requestedZone === 2 || requestedZone === 3 ? requestedZone : 1;
    if (!zoneUnlocked(this.player, this.zoneId)) this.zoneId = 1;
    this.panelOpen = false;
    this.welcomeOpen = false;
    const entry = this.registry.get('entry');
    if (entry === 'village' || entry === 'boss-lose' || entry === 'map') {
      this.player.heroX = resolveSpawn().x;
    } else if (entry === 'boss' || entry === 'zone2') {
      this.player.heroX = this.doorX - 120;
    }
    this.player.heroX = Phaser.Math.Clamp(this.player.heroX, 70, this.zone.width - 70);
    this.registry.set('entry', 'zone1');
    this.makeTextures();
    this.makeAnimations();
    this.buildBackground();
    this.buildWorld();
    this.buildDoor();
    this.buildHero();
    this.buildAtmosphere();
    this.buildInput();
    this.buildHud();
    this.layout();
    this.cameras.main.setBounds(0, 0, this.zone.width, this.scale.height);
    this.cameras.main.scrollX = Phaser.Math.Clamp(this.player.heroX - this.scale.width / 2, 0, Math.max(0, this.zone.width - this.scale.width));
    this.scale.on('resize', this.layout, this);
    window.addEventListener('beforeunload', this.saveNow);
    document.addEventListener('visibilitychange', this.onVisibility);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.layout, this);
      window.removeEventListener('beforeunload', this.saveNow);
      document.removeEventListener('visibilitychange', this.onVisibility);
      this.hud?.destroy();
      this.hud = null;
      this.tabs?.destroy();
      this.tabs = null;
      this.travelMap?.destroy();
      this.travelMap = null;
      this.mapButton?.remove();
      this.mapButton = null;
    });
    const appParent = document.querySelector<HTMLElement>('#app');
    if (appParent) {
      this.tabs = new TabsUi(appParent, () => this.player, {
        onChange: () => {
          this.saveNow();
          this.updateHud(this.time.now);
          this.tabs?.refresh();
        },
        onOpenChange: (open) => {
          this.panelOpen = open;
          this.heldDirections.clear();
        },
        toast: (message) => this.hud?.toast(message),
      });
      if (showSessionNotice(appParent, session, () => { this.welcomeOpen = false; })) {
        this.welcomeOpen = true;
      } else if (session.pendingOffline) {
        this.welcomeOpen = showWelcomeBack(appParent, session, (message) => {
          this.welcomeOpen = false;
          this.player = session.player;
          this.hud?.toast(message);
          this.updateHud(this.time.now);
          this.tabs?.refresh();
        });
      }
    }
    this.hud?.toast(this.zoneId === 2 ? lt.zone2 : this.zoneId === 3 ? lt.zone3 : entry === 'boss' ? lt.rockyPass : lt.zone1);
    this.updateHud(0);
  }

  private readonly saveNow = (): void => {
    const session = loadSession(resolveSpawn().x);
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
    if (!this.textures.exists('fx-coin')) {
      const texture = this.textures.createCanvas('fx-coin', 20, 20);
      if (texture) {
        const ctx = texture.getContext();
        ctx.fillStyle = '#F2BF4C';
        ctx.beginPath();
        ctx.arc(10, 10, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#A98547';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#fff3c4';
        ctx.fillRect(7, 5, 3, 4);
        texture.refresh();
      }
    }
    if (!this.textures.exists('fx-chip')) {
      const texture = this.textures.createCanvas('fx-chip', 14, 14);
      if (texture) {
        const ctx = texture.getContext();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(2, 2, 10, 10);
        texture.refresh();
      }
    }
    if (!this.textures.exists('fx-fog')) {
      const texture = this.textures.createCanvas('fx-fog', 512, 128);
      if (texture) {
        const ctx = texture.getContext();
        for (let index = 0; index < 26; index += 1) {
          const x = (index * 83) % 512;
          const y = 34 + ((index * 37) % 60);
          const radius = 52 + ((index * 29) % 70);
          const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
          gradient.addColorStop(0, 'rgba(230,205,190,0.16)');
          gradient.addColorStop(1, 'rgba(230,205,190,0)');
          ctx.fillStyle = gradient;
          ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
        }
        texture.refresh();
      }
    }
  }

  private makeAnimations(): void {
    makeHeroAnims(this);
    const sheetKeys = Object.values(balance.enemies).map((enemy) => enemy.sheetKey);
    for (const key of sheetKeys) {
      const sheet = sheetByKey(key);
      const columns = Math.floor(sheet.sheetWidth / sheet.frameWidth);
      for (const animation of sheet.animations) {
        const animKey = `${key}-${animation.name}`;
        if (this.anims.exists(animKey)) continue;
        const start = animation.row * columns;
        this.anims.create({
          key: animKey,
          frames: this.anims.generateFrameNumbers(key, { start, end: start + animation.frames - 1 }),
          frameRate: animation.fps,
          repeat: animation.name === 'idle' || animation.name === 'run' || animation.name === 'walk' ? -1 : 0,
        });
      }
    }
  }

  private buildBackground(): void {
    this.skyGraphics = this.add.graphics().setScrollFactor(0).setDepth(0);
    this.zone.layers.forEach((layerDef, index) => {
      const sprite = this.add
        .tileSprite(0, 0, 640, layerDef.sourceHeight, layerDef.imageKey)
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setDepth(1 + index * 0.1);
      if (this.zoneId === 3) sprite.setAlpha(index === 0 ? 0.95 : 0.9);
      this.bgLayers.push({ sprite, parallax: layerDef.parallax, sourceHeight: layerDef.sourceHeight });
    });
    this.groundRect = this.add.rectangle(0, 0, this.zone.width, 200, this.zone.ground).setOrigin(0, 0).setDepth(2);
    this.groundLine = this.add.rectangle(0, 0, this.zone.width, 3, this.zone.groundLine, 0.55).setOrigin(0, 0).setDepth(2.1);
    this.decor = this.add.graphics().setDepth(2.2);
    this.exitContainer = this.add.container(110, 0).setDepth(6);
    const exitDrawing = this.add.graphics();
    exitDrawing.fillStyle(0x2a1c16, 1);
    exitDrawing.fillRect(-52, -168, 15, 168);
    exitDrawing.fillRect(37, -168, 15, 168);
    exitDrawing.fillRect(-60, -184, 120, 18);
    exitDrawing.fillStyle(0x4a3421, 1);
    exitDrawing.fillRect(-68, -216, 136, 32);
    exitDrawing.lineStyle(3, 0xA98547, 1);
    exitDrawing.strokeRect(-68, -216, 136, 32);
    const exitGlow = this.add.ellipse(0, -72, 76, 150, 0xe8a05c, 0.15);
    const exitText = this.add
      .text(0, -200, lt.exitSign, { fontFamily: FONT, fontSize: '21px', color: '#F3E6C8' })
      .setOrigin(0.5);
    this.exitContainer.add([exitGlow, exitDrawing, exitText]);
    for (const torchX of this.zone.torches) {
      const torch = this.add.container(torchX, 0).setDepth(6);
      const drawing = this.add.graphics();
      drawing.fillStyle(0x2a1c16, 1);
      drawing.fillRect(-4, -104, 8, 104);
      drawing.fillStyle(0x4a3421, 1);
      drawing.fillRect(-11, -122, 22, 20);
      drawing.lineStyle(3, 0xA98547, 1);
      drawing.strokeRect(-11, -122, 22, 20);
      const glow = this.add.ellipse(0, -136, 120, 120, 0xff8a3c, 0.16).setBlendMode(Phaser.BlendModes.ADD);
      const flame = this.add.ellipse(0, -138, 24, 38, 0xff8a3c, 0.92);
      const core = this.add.ellipse(0, -132, 11, 20, 0xffe9a8, 0.98);
      torch.add([glow, drawing, flame, core]);
      torch.setName('zone-torch');
      this.torchFlames.push(flame);
    }
  }

  private buildWorld(): void {
    for (const placement of this.zone.resources) {
      const container = this.add.container(placement.x, 0).setDepth(5);
      const shadow = this.add.ellipse(0, 2, placement.type === 'ore' ? 74 : 56, 14, 0x000000, 0.35);
      const drawing = this.add.graphics();
      if (placement.type === 'ore') {
        drawing.fillStyle(0x3a3444, 1);
        drawing.beginPath();
        drawing.moveTo(-34, 0);
        drawing.lineTo(-24, -30);
        drawing.lineTo(-4, -44);
        drawing.lineTo(20, -36);
        drawing.lineTo(34, -12);
        drawing.lineTo(30, 0);
        drawing.closePath();
        drawing.fillPath();
        drawing.fillStyle(0x554a63, 1);
        drawing.beginPath();
        drawing.moveTo(-24, -30);
        drawing.lineTo(-4, -44);
        drawing.lineTo(8, -28);
        drawing.lineTo(-8, -16);
        drawing.closePath();
        drawing.fillPath();
        drawing.fillStyle(0xF2BF4C, 1);
        drawing.fillRect(-14, -26, 7, 5);
        drawing.fillRect(8, -18, 6, 5);
        drawing.fillRect(-2, -36, 5, 4);
        drawing.fillStyle(0xffe9a8, 1);
        drawing.fillRect(-12, -25, 3, 2);
        drawing.fillRect(10, -17, 3, 2);
      } else {
        drawing.fillStyle(0x2a1c16, 1);
        drawing.fillRect(-7, -118, 14, 118);
        drawing.fillStyle(0x1d1420, 1);
        drawing.fillTriangle(-52, -62, 52, -62, 0, -168);
        drawing.fillTriangle(-42, -104, 42, -104, 0, -196);
        drawing.fillStyle(0x3a2418, 1);
        drawing.fillRect(-7, -118, 5, 118);
        drawing.fillStyle(0x6b4a2c, 1);
        drawing.fillRect(-16, -10, 32, 10);
        drawing.fillStyle(0x8a653c, 1);
        drawing.fillEllipse(0, -10, 32, 8);
      }
      container.add([shadow, drawing]);
      this.resources.push({ id: placement.id, type: placement.type, x: placement.x, hp: balance.resources[placement.type].maxHp, alive: true, respawnAt: 0, shakeUntil: 0, container });
    }
    for (const placement of this.zone.enemies) {
      const stats = balance.enemies[placement.type];
      const container = this.add.container(placement.x, 0).setDepth(8);
      const shadow = this.add.ellipse(0, 2, 58, 13, 0x000000, 0.4);
      const sprite = this.add
        .sprite(0, -stats.hover, stats.sheetKey, 0)
        .setOrigin(0.5, 1)
        .setScale(stats.scale)
        .setTint(stats.tint ?? SILHOUETTE_TINT);
      const eyes = this.add.graphics();
      const hpBar = this.add.graphics();
      container.add([shadow, sprite, eyes, hpBar]);
      if (stats.elite) {
        const label = this.add
          .text(0, -stats.hover - 138, lt.eliteLabel, { fontFamily: FONT, fontSize: '22px', color: '#F2BF4C' })
          .setOrigin(0.5, 1)
          .setStroke('#1c1210', 5);
        container.add(label);
      }
      sprite.play(`${stats.sheetKey}-idle`);
      this.enemies.push({
        id: placement.id, type: placement.type, homeX: placement.x, x: placement.x,
        hp: stats.maxHp, alive: true, aggro: false, attackReadyAt: 0, windupUntil: 0,
        windupPending: false, respawnAt: 0, flashUntil: 0, slowUntil: 0, slowFactor: 1, container, sprite, eyes, hpBar,
      });
    }
  }

  private buildDoor(): void {
    this.doorContainer = this.add.container(this.doorX, 0).setDepth(6);
    const glow = this.add.ellipse(0, -105, 150, 220, 0xe8a05c, 0.14);
    this.doorDrawing = this.add.graphics();
    const sign = this.add.text(0, -238, this.zoneId === 2 ? lt.caveDoorSign : this.zoneId === 3 ? lt.forestDoorSign : lt.bossDoorSign, { fontFamily: FONT, fontSize: '24px', color: '#F2BF4C' })
      .setOrigin(0.5).setStroke('#1c1210', 5);
    this.doorLabel = this.add.text(0, -262, '', { fontFamily: FONT, fontSize: '20px', color: '#F3E6C8' })
      .setOrigin(0.5).setStroke('#1c1210', 4);
    this.doorContainer.add([glow, this.doorDrawing, sign, this.doorLabel]);
    this.redrawDoor(true);
  }

  private redrawDoor(force = false): void {
    if (!this.doorDrawing || !this.doorLabel) return;
    const status = doorStatusFor(this.player, this.zoneId);
    const key = `${this.zoneId}-${status.unlocked}-${status.kills}-${status.level}-${bossDefeatedFlag(this.player, this.zone.bossId)}`;
    if (!force && key === this.doorStateKey) return;
    this.doorStateKey = key;
    const g = this.doorDrawing;
    g.clear();
    g.fillStyle(0x3a3444, 1);
    g.fillRect(-72, -216, 26, 216);
    g.fillRect(46, -216, 26, 216);
    g.fillRect(-80, -232, 160, 28);
    g.fillStyle(0x554a63, 1);
    g.fillRect(-72, -216, 8, 216);
    g.fillRect(46, -216, 8, 216);
    g.fillRect(-80, -232, 160, 8);
    g.fillStyle(status.unlocked ? 0x6b3a24 : 0x241f30, 1);
    g.fillRect(-46, -204, 92, 204);
    if (status.unlocked) {
      g.fillStyle(0xe8a05c, 0.5);
      g.fillRect(-6, -204, 12, 204);
      g.fillStyle(0xffe9a8, 0.85);
      g.fillRect(-2, -204, 4, 204);
    } else {
      g.lineStyle(4, 0x8a93a8, 1);
      g.lineBetween(-46, -170, 46, -60);
      g.lineBetween(46, -170, -46, -60);
      g.fillStyle(0xF2BF4C, 1);
      g.fillRect(-11, -128, 22, 18);
      g.lineStyle(4, 0xF2BF4C, 1);
      g.beginPath();
      g.arc(0, -128, 10, Math.PI, 0, false);
      g.strokePath();
      g.fillStyle(0x2B211A, 1);
      g.fillCircle(0, -119, 4);
    }
    this.doorLabel.setText(
      bossDefeatedFlag(this.player, this.zone.bossId)
        ? this.zoneId === 2
          ? lt.zone2BossDone
          : this.zoneId === 3
            ? lt.zone3BossDone
            : lt.goalBossDone
        : status.unlocked
          ? lt.bossDoorOpen
          : `${Math.min(status.kills, status.requiredKills)}/${status.requiredKills} · ${lt.level} ${status.level}/${status.requiredLevel}`,
    );
    this.doorLabel.setColor(status.unlocked ? '#F2BF4C' : '#c9b18a');
  }

  private nearBossDoor(): boolean {
    return Math.abs(this.player.heroX - this.doorX) < 140;
  }

  private tryEnterBoss(): void {
    if (!canEnterBossFor(this.player, this.zoneId, true)) {
      const status = doorStatusFor(this.player, this.zoneId);
      this.hud?.toast(lt.bossDoorLocked(status.kills, status.requiredKills, status.level, status.requiredLevel));
      if (this.doorContainer) {
        this.tweens.add({ targets: this.doorContainer, x: this.doorX + 4, duration: 45, yoyo: true, repeat: 3, onComplete: () => this.doorContainer?.setX(this.doorX) });
      }
      return;
    }
    this.saveNow();
    this.registry.set('entry', 'zone1');
    this.registry.set('bossId', this.zone.bossId);
    this.scene.start('boss');
  }

  private buildHero(): void {
    this.heroLight = this.add.image(this.player.heroX, 0, 'fx-light').setDepth(4).setAlpha(0.5).setBlendMode(Phaser.BlendModes.ADD);
    this.hero = this.add.container(this.player.heroX, 0).setDepth(10);
    const shadow = this.add.ellipse(0, 2, 54, 13, 0x000000, 0.42);
    this.heroSprite = this.add.sprite(0, 0, `${this.player.heroClass}-idle`).setOrigin(0.5, heroOrigin(this.player.heroClass)[1]).setScale(HERO_SCALE).setTint(CLASS_TINT[this.player.heroClass]);
    this.heroSprite.play(`${this.player.heroClass}-idle`);
    this.slashArc = this.add.graphics();
    this.sword = makeWeaponGraphics(this, this.player.heroClass);
    this.hero.add([shadow, this.heroSprite, this.slashArc, this.sword]);
    this.vignette = this.add.rectangle(0, 0, 100, 100, 0xb02020, 0).setOrigin(0, 0).setScrollFactor(0).setDepth(60);
  }

  private buildAtmosphere(): void {
    const fogBack = this.add.tileSprite(0, 0, 512, 128, 'fx-fog').setOrigin(0, 0).setScrollFactor(0).setDepth(3).setAlpha(0.55);
    const fogFront = this.add.tileSprite(0, 0, 512, 128, 'fx-fog').setOrigin(0, 0).setScrollFactor(0).setDepth(26).setAlpha(0.4);
    this.fogLayers.push({ sprite: fogBack, parallax: 0.35, drift: 6 }, { sprite: fogFront, parallax: 0.75, drift: 13 });
    for (let index = 0; index < 38; index += 1) {
      const image = this.add.image(Math.random() * this.zone.width, Math.random() * 600, 'fx-dot')
        .setDepth(24).setTint(0xffa04c).setAlpha(0.25 + Math.random() * 0.55).setScale(0.12 + Math.random() * 0.22)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.embers.push({ image, vx: -14 + Math.random() * 26, vy: -22 - Math.random() * 30 });
    }
  }

  private buildInput(): void {
    const keyboard = this.input.keyboard;
    if (keyboard) {
      keyboard.addCapture(['SPACE', 'UP', 'DOWN', 'LEFT', 'RIGHT']);
      this.keys = keyboard.addKeys('A,D,W,LEFT,RIGHT,UP,SPACE,ONE,TWO,THREE,E') as Record<string, Phaser.Input.Keyboard.Key>;
      const onDirectionKey = (direction: number): void => {
        this.noteManual();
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
      keyboard.on('keydown-Q', () => {
        const healed = useHealthPotion(this.player);
        if (healed > 0) sfx('potion');
        this.hud?.toast(healed > 0 ? lt.healed(healed) : lt.noPotion);
        this.updateHud(this.time.now);
      });
      keyboard.on('keydown-E', () => {
        if (this.nearBossDoor()) this.tryEnterBoss();
        else this.performAction();
      });
    }
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.wasTouch) return;
      this.noteManual();
      const worldX = pointer.x + this.cameras.main.scrollX;
      this.facing = worldX >= this.player.heroX ? 1 : -1;
      this.performAction();
    });
  }

  private buildHud(): void {
    const parent = document.querySelector<HTMLElement>('#app');
    if (!parent) throw new Error('Missing #app');
    this.hud = new Hud(parent, {
      onDirection: (direction, held) => {
        if (held) {
          this.heldDirections.add(direction);
          this.noteManual();
        } else {
          this.heldDirections.delete(direction);
        }
      },
      onDirectionTap: (direction) => {
        this.noteManual();
        if (this.doubleTap.tap(direction, this.time.now)) this.tryDodge(direction);
      },
      onJump: () => this.tryJump(),
      onAction: () => {
        this.noteManual();
        this.performAction();
      },
      onSkill: (index) => this.trySkill(index),
      onAutoToggle: () => {
        this.player.autoMode = !this.player.autoMode;
        this.manualUntil = 0;
        this.hud?.toast(this.player.autoMode ? lt.autoOn : lt.autoOff);
        this.saveNow();
        this.updateHud(this.time.now);
      },
      onExport: () => exportSave(),
      onImport: (raw) => {
        const parsed = parseSave(raw.trim(), resolveSpawn().x);
        if (!parsed) return false;
        this.player = parsed;
        replacePlayer(parsed);
        this.dead = false;
        this.updateHud(this.time.now);
        this.tabs?.refresh();
        return true;
      },
      onPotion: () => {
        const healed = useHealthPotion(this.player);
        if (healed > 0) {
          this.hud?.toast(lt.healed(healed));
          this.saveNow();
        } else this.hud?.toast(lt.noPotion);
        this.updateHud(this.time.now);
      },
    }, { zoneLabel: this.zoneId === 2 ? lt.zone2 : this.zoneId === 3 ? lt.zone3 : lt.zone1 });
    this.travelMap = new TravelMapUi(
      parent,
      () => this.player,
      this.zoneId === 2 ? 'zone2' : this.zoneId === 3 ? 'zone3' : 'zone1',
      {
        onTravel: (node) => this.travelTo(node),
        onOpenChange: (open) => {
          this.panelOpen = open;
          this.heldDirections.clear();
        },
      },
    );
    this.mapButton = document.createElement('button');
    this.mapButton.type = 'button';
    this.mapButton.className = 'map-button';
    this.mapButton.textContent = lt.mapButton;
    this.mapButton.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      this.travelMap?.show();
    });
    parent.append(this.mapButton);
  }

  private travelTo(node: TravelNodeId): void {
    this.saveNow();
    if (node === 'village') {
      this.registry.set('entry', 'zone1-return');
      this.scene.start('village');
      return;
    }
    if (node.startsWith('boss')) {
      this.registry.set('bossId', Number(node.slice(4)));
      this.registry.set('entry', 'map');
      this.scene.start('boss');
      return;
    }
    const targetZone = Number(node.slice(4)) as ZoneId;
    this.registry.set('zone', targetZone);
    this.registry.set('entry', 'map');
    if (targetZone === this.zoneId) this.scene.restart();
    else this.scene.start('zone1');
  }

  private layout = (): void => {
    const width = this.scale.width;
    const height = this.scale.height;
    this.groundY = height - Phaser.Math.Clamp(height * 0.15, 82, 148);
    this.skyGraphics.clear();
this.skyGraphics.fillGradientStyle(this.zone.skyTop, this.zone.skyTop, this.zone.skyBottom, this.zone.skyBottom, 1);
    this.skyGraphics.fillRect(0, 0, width, height);
    const bgHeight = this.groundY + 30;
    this.bgLayers.forEach((layer, index) => {
      if (this.zoneId === 3 && index > 0) {
        const treeScale = Math.min(2.3, bgHeight / 340);
        const treeHeight = layer.sourceHeight * treeScale;
        layer.sprite.setSize(width, treeHeight);
        layer.sprite.setTileScale(treeScale, treeScale);
        layer.sprite.setPosition(0, this.groundY + 30 - treeHeight);
        layer.sprite.tilePositionY = 0;
        return;
      }
      const bgScale = bgHeight / layer.sourceHeight;
      layer.sprite.setSize(width, bgHeight);
      layer.sprite.setTileScale(bgScale, bgScale);
      layer.sprite.setPosition(0, 0);
      layer.sprite.tilePositionY = this.zoneId === 1 ? 16 : 0;
    });
    this.doorContainer?.setY(this.groundY);
    this.exitContainer?.setY(this.groundY);
    for (const torch of this.children.getAll('name', 'zone-torch')) {
      (torch as Phaser.GameObjects.Container).setY(this.groundY);
    }
    this.groundRect.setPosition(0, this.groundY).setSize(this.zone.width, height - this.groundY + 4);
    this.groundLine.setPosition(0, this.groundY);
    this.drawDecor();
    this.fogLayers.forEach((fog, index) => {
      fog.sprite.setSize(width, 150);
      fog.sprite.setTileScale(1.6, 1.2);
      fog.sprite.setPosition(0, this.groundY - 118 + index * 34);
    });
    this.vignette.setSize(width, height);
    this.cameras.main.setBounds(0, 0, this.zone.width, height);
  };

  private drawDecor(): void {
    this.decor.clear();
    let seed = 1234567;
    const random = (): number => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    for (let x = 30; x < this.zone.width; x += 46) {
      const jitter = random() * 30;
      const kind = random();
      if (kind < 0.55) {
        this.decor.lineStyle(2, this.zoneId === 2 ? 0x3a5a8a : this.zoneId === 3 ? 0x2b3a2b : 0x2e2a3a, 0.9);
        for (let blade = -1; blade <= 1; blade += 1) {
          this.decor.lineBetween(x + jitter + blade * 4, this.groundY + 2, x + jitter + blade * 7, this.groundY - 9 - random() * 9);
        }
      } else if (kind < 0.85) {
        this.decor.fillStyle(0x332e40, 1);
        this.decor.fillEllipse(x + jitter, this.groundY + 8 + random() * 26, 16 + random() * 26, 7 + random() * 6);
      } else {
        this.decor.fillStyle(0x241f30, 1);
        this.decor.fillTriangle(x + jitter - 16, this.groundY + 2, x + jitter + 16, this.groundY + 2, x + jitter, this.groundY - 26 - random() * 22);
      }
    }
  }

  private noteManual(): void {
    this.manualUntil = this.time.now + 4000;
  }

  private inputDirection(): number {
    let direction = 0;
    if (this.keys['A']?.isDown || this.keys['LEFT']?.isDown || this.heldDirections.has(-1)) direction -= 1;
    if (this.keys['D']?.isDown || this.keys['RIGHT']?.isDown || this.heldDirections.has(1)) direction += 1;
    return direction;
  }

  private nearestEnemy(range: number): EnemyEntity | null {
    let best: EnemyEntity | null = null;
    let bestDistance = range;
    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      const distance = Math.abs(enemy.x - this.player.heroX);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = enemy;
      }
    }
    return best;
  }

  private nearestResource(type: ResourceType, range: number): ResourceEntity | null {
    let best: ResourceEntity | null = null;
    let bestDistance = range;
    for (const resource of this.resources) {
      if (!resource.alive || resource.type !== type) continue;
      const distance = Math.abs(resource.x - this.player.heroX);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = resource;
      }
    }
    return best;
  }

  private currentAction(): ContextAction {
    return contextualAction({
      enemy: this.nearestEnemy(118) !== null,
      ore: this.nearestResource('ore', 118) !== null,
      wood: this.nearestResource('wood', 118) !== null,
      npc: this.player.heroX < 190,
      door: this.nearBossDoor(),
    });
  }

  private tryJump(): void {
    this.noteManual();
    if (!this.grounded || this.dead) return;
    this.grounded = false;
    sfx('jump');
    this.jumpVelocity = balance.hero.jumpVelocity;
    this.heroSprite.play(`${this.player.heroClass}-jump`, true);
  }

  private tryDodge(direction: number): void {
    this.noteManual();
    const now = this.time.now;
    if (now < this.dodgeReadyAt || this.dead) return;
    this.dodgeDirection = direction === 0 ? this.facing : direction;
    this.facing = this.dodgeDirection;
    this.dodgeUntil = now + balance.hero.dodgeMs;
    sfx('dodge');
    this.dodgeReadyAt = now + derivedStats(this.player).dodgeCooldownMs;
    this.invulnerableUntil = Math.max(this.invulnerableUntil, this.dodgeUntil + 80);
  }

  private swingSword(big: boolean): void {
    sfx(this.player.heroClass === 'archer' ? 'shoot' : this.player.heroClass === 'mage' ? 'fire' : 'swing');
    this.sword.setVisible(true);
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
    this.slashArc.arc(10, -46, big ? 78 : 62, -1.15, 0.95, false);
    this.slashArc.strokePath();
    this.slashArc.setAlpha(1);
    this.tweens.add({ targets: this.slashArc, alpha: 0, duration: 220, ease: 'Cubic.easeOut' });
    this.heroSprite.play(`${this.player.heroClass}-attack`, true);
  }

  private spawnProjectile(
    kind: Projectile['kind'],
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
      graphics,
      x,
      y,
      vx,
      vy,
      kind,
      multiplier,
      pierce: options.pierce ?? false,
      radius: options.radius ?? 0,
      gravity: options.gravity ?? 0,
      life: options.life ?? 1100,
      hitIds: new Set<string>(),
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
    this.tweens.add({
      targets: ring,
      alpha: 0,
      scaleX: 2.1,
      scaleY: 2.1,
      duration: 320,
      onComplete: () => ring.destroy(),
    });
    this.cameras.main.shake(160, 0.006);
    for (const enemy of [...this.enemies]) {
      if (enemy.alive && Math.abs(enemy.x - x) <= radius) {
        this.hitEnemy(enemy, multiplier, enemy.x >= x ? 1 : -1);
      }
    }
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
      for (const enemy of [...this.enemies]) {
        if (!enemy.alive || projectile.hitIds.has(enemy.id)) continue;
        const stats = balance.enemies[enemy.type];
        const enemyY = this.groundY - stats.hover - 48;
        if (Math.abs(enemy.x - projectile.x) <= 38 && Math.abs(enemyY - projectile.y) <= 78) {
          projectile.hitIds.add(enemy.id);
          if (projectile.kind === 'fireball') {
            this.explodeAt(projectile.x, projectile.y, projectile.radius || 130, projectile.multiplier);
            consumed = true;
            break;
          }
          this.hitEnemy(enemy, projectile.multiplier, projectile.vx >= 0 ? 1 : -1);
          if (!projectile.pierce) {
            consumed = true;
            break;
          }
        }
      }
      const outOfBounds =
        projectile.x < 20 || projectile.x > this.zone.width - 20 || projectile.y > this.groundY + 10;
      if (!consumed && outOfBounds && projectile.kind === 'fireball') {
        this.explodeAt(
          Phaser.Math.Clamp(projectile.x, 60, this.zone.width - 60),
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

  private performAction(source: 'manual' | 'auto' = 'manual'): void {
    const now = this.time.now;
    if (now < this.attackReadyAt || this.dead) return;
    let action = this.currentAction();
    if (action === 'enter') {
      if (source === 'manual') {
        this.tryEnterBoss();
        return;
      }
      action = contextualAction({
        enemy: this.nearestEnemy(118) !== null,
        ore: this.nearestResource('ore', 118) !== null,
        wood: this.nearestResource('wood', 118) !== null,
        npc: this.player.heroX < 190,
        door: false,
      });
    }
    this.attackReadyAt = now + derivedStats(this.player).attackCooldownMs;
    if (action === 'attack') {
      const range = balance.classMods[this.player.heroClass].range;
      const enemy = this.nearestEnemy(range + 60);
      if (enemy) this.facing = enemy.x >= this.player.heroX ? 1 : -1;
      this.swingSword(false);
      if (this.player.heroClass === 'archer') {
        this.spawnProjectile(
          'arrow',
          this.player.heroX + this.facing * 34,
          this.groundY - this.jumpOffset - 52,
          this.facing * 760,
          0,
          1,
          { life: 950 },
        );
      } else if (this.player.heroClass === 'mage') {
        this.spawnProjectile(
          'bolt',
          this.player.heroX + this.facing * 34,
          this.groundY - this.jumpOffset - 56,
          this.facing * 590,
          0,
          1,
          { life: 1050 },
        );
      } else if (enemy && Math.abs(enemy.x - this.player.heroX) <= balance.hero.attackRange + 30) {
        this.hitEnemy(enemy, 1, this.facing);
      }
    } else if (action === 'mine' || action === 'chop') {
      const resource = this.nearestResource(action === 'mine' ? 'ore' : 'wood', 130);
      if (resource) this.facing = resource.x >= this.player.heroX ? 1 : -1;
      this.swingSword(false);
      if (resource) this.hitResource(resource);
    } else if (this.player.heroX < 190) {
      if (source === 'manual') this.travelMap?.show();
    } else {
      this.hud?.toast(lt.actionTalk);
    }
  }

  private trySkill(index: number): void {
    this.noteManual();
    const skill: SkillBalance | undefined = skillsForClass(this.player.heroClass)[index];
    if (!skill || this.dead) return;
    const now = this.time.now;
    if (!skillUnlocked(skill, this.player.level)) {
      this.hud?.toast(lt.skillLocked(skill.unlockLevel));
      return;
    }
    if (now < (this.skillReadyAt[index] ?? 0)) return;
    this.skillReadyAt[index] = now + skill.cooldownMs;
    this.attackReadyAt = Math.max(this.attackReadyAt, now + 320);
    const skillMult = skill.damageMultiplier * (1 + derivedStats(this.player).skillBonus);
    const heroY = this.groundY - this.jumpOffset - 54;
    const nearest = this.nearestEnemy(skill.range + 160);
    if (nearest) this.facing = nearest.x >= this.player.heroX ? 1 : -1;
    this.swingSword(true);
    if (skill.id === 'slash') {
      const enemy = this.nearestEnemy(skill.range);
      if (enemy) {
        this.facing = enemy.x >= this.player.heroX ? 1 : -1;
        this.hitEnemy(enemy, skillMult, this.facing);
      }
    } else if (skill.id === 'whirl') {
      this.tweens.killTweensOf(this.sword);
      this.sword.setRotation(0);
      this.tweens.add({ targets: this.sword, rotation: Math.PI * 2, duration: 380, ease: 'Cubic.easeOut' });
      this.slashArc.clear();
      this.slashArc.lineStyle(8, 0xF2BF4C, 0.8);
      this.slashArc.strokeCircle(0, -46, skill.range * 0.72);
      this.slashArc.setAlpha(1);
      this.tweens.add({ targets: this.slashArc, alpha: 0, duration: 340 });
      for (const enemy of this.enemies.filter((entry) => entry.alive && Math.abs(entry.x - this.player.heroX) <= skill.range)) {
        this.hitEnemy(enemy, skillMult, enemy.x >= this.player.heroX ? 1 : -1);
      }
      this.cameras.main.shake(140, 0.004);
    } else if (skill.id === 'shadow') {
      const enemy = this.nearestEnemy(skill.range + 120);
      const direction = enemy ? (enemy.x >= this.player.heroX ? 1 : -1) : this.facing;
      this.facing = direction;
      this.invulnerableUntil = Math.max(this.invulnerableUntil, now + 320);
      const destination = enemy ? enemy.x - direction * 54 : this.player.heroX + direction * 210;
      this.tweens.add({
        targets: this.player,
        heroX: Phaser.Math.Clamp(destination, 70, this.zone.width - 70),
        duration: 170,
        ease: 'Cubic.easeOut',
        onComplete: () => {
          if (enemy && enemy.alive) this.hitEnemy(enemy, skillMult, direction);
        },
      });
    } else if (skill.id === 'piercing') {
      this.spawnProjectile('arrow', this.player.heroX + this.facing * 38, heroY, this.facing * 980, 0, this.rangedMultiplier(skill.damageMultiplier), {
        pierce: true,
        life: 1000,
      });
      this.burst(this.player.heroX + this.facing * 50, heroY, 0x9fe8b0, 10, 180);
    } else if (skill.id === 'volley') {
      for (let shot = -2; shot <= 2; shot += 1) {
        this.spawnProjectile(
          'arrow',
          this.player.heroX + this.facing * 36,
          heroY,
          this.facing * 720,
          shot * 105,
          this.rangedMultiplier(skill.damageMultiplier),
          { gravity: 260, life: 1050 },
        );
      }
    } else if (skill.id === 'arrowRain') {
      const centerX = nearest ? nearest.x : this.player.heroX + this.facing * 340;
      for (let shot = 0; shot < 12; shot += 1) {
        const offset = (shot - 5.5) * 32 + (Math.random() - 0.5) * 22;
        this.time.delayedCall(shot * 65, () => {
          this.spawnProjectile(
            'arrow',
            Phaser.Math.Clamp(centerX + offset + 150, 50, this.zone.width - 50),
            this.groundY - 470,
            -260,
            560,
            this.rangedMultiplier(skill.damageMultiplier),
            { gravity: 420, life: 900 },
          );
        });
      }
      this.hud?.toast(lt.skillArrowRain);
    } else if (skill.id === 'fireball') {
      this.spawnProjectile('fireball', this.player.heroX + this.facing * 40, heroY, this.facing * 640, 0, this.rangedMultiplier(skill.damageMultiplier), {
        radius: skill.radius ?? 135,
        life: 1150,
      });
    } else if (skill.id === 'frostRing') {
      const radius = skill.radius ?? 225;
      const ring = this.add.graphics().setDepth(17);
      ring.lineStyle(10, 0x7ad8f2, 0.9);
      ring.strokeCircle(this.player.heroX, this.groundY - 44, radius * 0.4);
      ring.lineStyle(4, 0xd8f4ff, 0.9);
      ring.strokeCircle(this.player.heroX, this.groundY - 44, radius * 0.3);
      this.tweens.add({
        targets: ring,
        alpha: 0,
        scaleX: 2.4,
        scaleY: 1.15,
        duration: 460,
        onComplete: () => ring.destroy(),
      });
      const slowMs = (skill.slowMs ?? 3200) + derivedStats(this.player).slowBonusMs;
      let slowed = 0;
      for (const enemy of [...this.enemies]) {
        if (enemy.alive && Math.abs(enemy.x - this.player.heroX) <= radius) {
          enemy.slowUntil = now + slowMs;
          enemy.slowFactor = skill.slowFactor ?? 0.45;
          slowed += 1;
          this.hitEnemy(enemy, skillMult, enemy.x >= this.player.heroX ? 1 : -1);
        }
      }
      if (slowed > 0) this.hud?.toast(lt.slowed);
      this.burst(this.player.heroX, this.groundY - 44, 0x7ad8f2, 24, 240);
    } else if (skill.id === 'meteor') {
      const targetX = Phaser.Math.Clamp(
        nearest ? nearest.x : this.player.heroX + this.facing * 330,
        90,
        this.zone.width - 90,
      );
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

  private hitResource(resource: ResourceEntity): void {
    sfx('gather');
    const now = this.time.now;
    resource.hp -= 1;
    resource.shakeUntil = now + 180;
    const gained = resource.hp <= 0 ? 2 : 1;
    if (resource.type === 'ore') this.player.ore += gained;
    else this.player.wood += gained;
    this.player.gathered += gained;
    this.floatingText(resource.x, this.groundY - 86, resource.type === 'ore' ? lt.plusOre(gained) : lt.plusWood(gained), '#F3E6C8', 24);
    this.burst(resource.x, this.groundY - 40, resource.type === 'ore' ? 0xF2BF4C : 0x9a6b3c, 8, 150);
    this.flyChip(resource.x, this.groundY - 46, resource.type === 'ore' ? 0xb8c4d4 : 0x9a6b3c);
    this.freezeUntil = Math.max(this.freezeUntil, now + 24);
    if (resource.hp <= 0) {
      resource.alive = false;
      resource.respawnAt = now + balance.resources[resource.type].respawnMs;
      this.tweens.add({ targets: resource.container, scaleY: 0.25, alpha: 0.35, duration: 260, ease: 'Cubic.easeOut' });
    }
    this.updateHud(now);
  }

  private hitEnemy(enemy: EnemyEntity, multiplier: number, direction: number): void {
    const now = this.time.now;
    const roll = rollDamageForPlayer(this.player, multiplier, Math.random);
    sfx(roll.crit ? 'crit' : 'hit');
    if (this.player.powerHits > 0) this.player.powerHits -= 1;
    enemy.hp -= roll.amount;
    enemy.aggro = true;
    enemy.flashUntil = now + 80;
    enemy.x = Phaser.Math.Clamp(enemy.x + direction * 12, enemy.homeX - 460, enemy.homeX + 460);
    const stats = balance.enemies[enemy.type];
    enemy.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.floatingText(enemy.x, this.groundY - stats.hover - 104, String(roll.amount), roll.crit ? '#F2BF4C' : '#F3E6C8', roll.crit ? 40 : 28);
    this.burst(enemy.x, this.groundY - stats.hover - 48, 0xff5a4c, roll.crit ? 14 : 8, roll.crit ? 230 : 165);
    this.freezeUntil = Math.max(this.freezeUntil, now + balance.hitStopMs);
    if (!reducedMotion()) this.cameras.main.shake(90, roll.crit ? 0.005 : 0.0028);
    if (enemy.hp <= 0) {
      this.killEnemy(enemy);
    } else {
      enemy.sprite.play(`${stats.sheetKey}-${stats.hurtAnim ?? 'hurt'}`, true);
    }
  }

  private killEnemy(enemy: EnemyEntity): void {
    const now = this.time.now;
    const stats = balance.enemies[enemy.type];
    enemy.alive = false;
    enemy.aggro = false;
    enemy.respawnAt = now + balance.enemyRespawnMs;
    enemy.sprite.setTintMode(Phaser.TintModes.MULTIPLY).setTint(stats.tint ?? SILHOUETTE_TINT);
    enemy.sprite.play(`${stats.sheetKey}-death`, true);
    enemy.hpBar.clear();
    enemy.eyes.clear();
    this.player.kills += 1;
    this.player.killsByType[enemy.type] += 1;
    const xpGain = enemyKillRewards(this.player, enemy.type).xp;
    const levels = gainXp(this.player, xpGain);
    this.floatingText(enemy.x, this.groundY - stats.hover - 132, lt.plusXp(xpGain), '#b7e3a8', 24);
    const gold = Math.round(rollGold(enemy.type, Math.random) * (1 + derivedStats(this.player).goldBonus));
    const loot = rollLoot(this.player, enemy.type, Math.random);
    if (loot.material) {
      this.floatingText(enemy.x, this.groundY - stats.hover - 158, lt.materialFound(materialLabel(loot.material).toLowerCase()), '#c9bce0', 22);
    }
    if (loot.gear) {
      this.floatingText(enemy.x, this.groundY - stats.hover - 186, lt.lootFound(gearName(loot.gear)), '#F2BF4C', 26);
      this.hud?.toast(lt.lootFound(gearName(loot.gear)));
      this.burst(enemy.x, this.groundY - stats.hover - 60, 0xF2BF4C, 18, 220);
    }
    const coins = Math.min(5, Math.max(2, Math.round(gold / 3)));
    let remaining = gold;
    for (let index = 0; index < coins; index += 1) {
      const value = index === coins - 1 ? remaining : Math.max(1, Math.floor(gold / coins));
      remaining -= value;
      this.spawnLoot(enemy.x + (index - coins / 2) * 12, this.groundY - stats.hover - 44, value);
    }
    this.burst(enemy.x, this.groundY - stats.hover - 46, 0x8a7aa8, 22, 240);
    this.burst(enemy.x, this.groundY - stats.hover - 46, 0xff5a4c, 12, 190);
    if (levels > 0) {
      sfx('levelup');
      this.floatingText(this.player.heroX, this.groundY - 150, lt.levelUp(this.player.level), '#F2BF4C', 42);
      this.burst(this.player.heroX, this.groundY - 60, 0xF2BF4C, 30, 260);
      this.hud?.toast(`${lt.levelUp(this.player.level)} · ${lt.talentPoints(this.player.talentPoints)}`);
    }
    const goal = goalProgress(this.player);
    if (this.zoneId === 1 && goal.complete && !this.player.goalRewarded) {
      this.player.goalRewarded = true;
      this.player.gold += balance.goalBonusGold;
      sfx('quest');
      this.hud?.toast(lt.goalBonus(balance.goalBonusGold));
    }
    this.time.delayedCall(760, () => {
      if (!enemy.alive) enemy.container.setAlpha(0);
    });
    this.saveNow();
    this.updateHud(now);
  }

  private hurtHero(amount: number, fromX: number): void {
    const now = this.time.now;
    if (now < this.invulnerableUntil || this.dead) return;
    amount = reducedDamage(this.player, amount);
    sfx('hurt');
    this.player.hp -= amount;
    this.lastHurtAt = now;
    this.invulnerableUntil = now + 650;
    const direction = this.player.heroX >= fromX ? 1 : -1;
    this.player.heroX = Phaser.Math.Clamp(this.player.heroX + direction * 26, 70, this.zone.width - 70);
    this.heroSprite.setTint(0xff6b5e).setTintMode(Phaser.TintModes.FILL);
    this.time.delayedCall(110, () => this.heroSprite.setTintMode(Phaser.TintModes.MULTIPLY).setTint(CLASS_TINT[this.player.heroClass]));
    this.floatingText(this.player.heroX, this.groundY - 128, `-${amount}`, '#ff8a7a', 30);
    this.burst(this.player.heroX, this.groundY - 52, 0xff5a4c, 10, 180);
    this.cameras.main.shake(150, 0.006);
    this.vignette.setAlpha(0.28);
    this.tweens.add({ targets: this.vignette, alpha: 0, duration: 380 });
    if (this.player.hp <= 0) {
      sfx('death');
      this.dead = true;
      this.heroSprite.play(`${this.player.heroClass}-idle`, true);
      this.hud?.toast(lt.heroDown);
      this.cameras.main.fadeOut(650, 10, 6, 16);
      this.time.delayedCall(900, () => {
        this.player.hp = derivedStats(this.player).maxHp;
        this.player.heroX = resolveSpawn().x;
        this.dead = false;
        for (const enemy of this.enemies) enemy.aggro = false;
        this.cameras.main.fadeIn(650, 10, 6, 16);
        this.saveNow();
      });
    }
    this.updateHud(now);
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
      this.particles.push({ image, vx: Math.cos(angle) * velocity, vy: Math.sin(angle) * velocity - 70, life: 0, maxLife: 420 + Math.random() * 380, gravity: 520 });
    }
  }

  private flyChip(x: number, y: number, color: number): void {
    const image = this.add.image(x, y, 'fx-chip').setDepth(36).setTint(color).setScale(0.9);
    this.loot.push({ image, t: 0, duration: 520, fromX: x, fromY: y, value: 0 });
  }

  private spawnLoot(x: number, y: number, value: number): void {
    const image = this.add.image(x, y, 'fx-coin').setDepth(36).setScale(1);
    this.loot.push({ image, t: 0, duration: 620 + Math.random() * 220, fromX: x, fromY: y, value });
  }

  private goalText(): string {
    const status = doorStatusFor(this.player, this.zoneId);
    if (bossDefeatedFlag(this.player, this.zone.bossId)) {
      return this.zoneId === 2 ? lt.zone2BossDone : this.zoneId === 3 ? lt.zone3BossDone : lt.goalBossDone;
    }
    if (status.unlocked) {
      return this.zoneId === 2 ? lt.zone2BossReady : this.zoneId === 3 ? lt.zone3BossReady : lt.goalBossReady;
    }
    if (this.zoneId === 2) {
      return lt.zone2Goal(Math.min(zoneKills(this.player, 2), status.requiredKills), status.requiredKills, this.player.level, status.requiredLevel);
    }
    if (this.zoneId === 3) {
      return lt.zone3Goal(Math.min(zoneKills(this.player, 3), status.requiredKills), status.requiredKills, this.player.level, status.requiredLevel);
    }
    const goal = goalProgress(this.player);
    return goal.complete
      ? lt.goalBossLevel(this.player.level, status.requiredLevel)
      : lt.goalKills(goal.done, goal.total);
  }

  private updateHud(now: number): void {
    this.lastHudAt = now;
    this.redrawDoor();
    this.hud?.update({
      level: this.player.level,
      hp: Math.max(0, this.player.hp),
      maxHp: derivedStats(this.player).maxHp,
      xp: this.player.xp,
      xpNeeded: xpNeededForLevel(this.player.level),
      gold: this.player.gold,
      ore: this.player.ore,
      wood: this.player.wood,
      goalText: this.goalText(),
      autoMode: this.player.autoMode,
      healthPotions: this.player.healthPotions,
      action: this.currentAction(),
      skills: skillsForClass(this.player.heroClass).map((skill, index) => ({
        name: SKILL_NAMES[skill.id],
        locked: !skillUnlocked(skill, this.player.level),
        unlockLevel: skill.unlockLevel,
        cooldownFraction: Phaser.Math.Clamp(((this.skillReadyAt[index] ?? 0) - now) / skill.cooldownMs, 0, 1),
      })),
    });
  }

  override update(time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs, 50) / 1000;
    if (time < this.freezeUntil) return;
    if (this.panelOpen || this.welcomeOpen) return;
    const manualDirection = this.inputDirection();
    let moveDirection = 0;
    let autoActing = false;
    if (!this.dead) {
      if (manualDirection !== 0) {
        moveDirection = manualDirection;
        this.noteManual();
      } else if (this.player.autoMode && time >= this.manualUntil) {
        const candidates: AutoCandidate[] = [
          ...this.enemies.map((enemy) => ({ id: enemy.id, kind: 'enemy' as const, x: enemy.x, alive: enemy.alive })),
          ...this.resources.map((resource) => ({ id: resource.id, kind: resource.type, x: resource.x, alive: resource.alive })),
        ];
        const target = pickAutoTarget(this.player.heroX, candidates, 1050, 760);
        if (target) {
          const distance = target.x - this.player.heroX;
          const stopRange = target.kind === 'enemy' ? (this.player.heroClass === 'assassin' ? balance.hero.attackRange - 18 : 330) : 66;
          this.facing = distance >= 0 ? 1 : -1;
          if (Math.abs(distance) > stopRange) {
            moveDirection = this.facing;
          } else {
            autoActing = true;
            if (target.kind === 'enemy' && time >= (this.skillReadyAt[0] ?? 0)) this.trySkill(0);
            else if (time >= this.attackReadyAt) this.performAction('auto');
          }
        } else {
          if (this.player.heroX < 200) this.patrolDirection = 1;
          if (this.player.heroX > this.zone.width - 200) this.patrolDirection = -1;
          moveDirection = this.patrolDirection;
        }
      }
    }
    if (time < this.dodgeUntil && !this.dead) {
      this.player.heroX += this.dodgeDirection * balance.hero.dodgeSpeed * dt;
      if (time >= this.afterimageAt) {
        this.afterimageAt = time + 46;
        const ghost = this.add.sprite(this.player.heroX, this.groundY - this.jumpOffset, this.heroSprite.texture.key)
          .setOrigin(0.5, heroOrigin(this.player.heroClass)[1]).setScale(HERO_SCALE).setTint(0xff8a7a).setAlpha(0.4).setDepth(9).setFlipX(this.facing < 0);
        this.tweens.add({ targets: ghost, alpha: 0, duration: 260, onComplete: () => ghost.destroy() });
      }
    } else if (moveDirection !== 0 && !this.dead) {
      this.facing = moveDirection;
      this.player.heroX += moveDirection * balance.hero.speed * dt;
    }
    this.player.heroX = Phaser.Math.Clamp(this.player.heroX, 70, this.zone.width - 70);
    if (!this.grounded) {
      this.jumpOffset += this.jumpVelocity * dt;
      this.jumpVelocity -= balance.hero.gravity * dt;
      if (this.jumpOffset <= 0) {
        this.jumpOffset = 0;
        this.jumpVelocity = 0;
        this.grounded = true;
        this.burst(this.player.heroX, this.groundY - 4, 0x9a8a7a, 6, 90);
      }
    }
    if (!this.dead && time - this.lastHurtAt > balance.hero.regenDelayMs) {
      const stats = derivedStats(this.player);
      this.player.hp = Math.min(stats.maxHp, this.player.hp + stats.regenPerSecond * dt);
    }
    const moving = moveDirection !== 0 || time < this.dodgeUntil;
    if (!this.dead && this.grounded && time >= this.attackReadyAt - 180) {
      const wanted = moving ? 'hooded-hero-run' : `${this.player.heroClass}-idle`;
      if (this.heroSprite.anims.currentAnim?.key !== wanted) this.heroSprite.play(wanted, true);
    }
    if (time >= this.attackReadyAt - 160 && !this.tweens.isTweening(this.sword)) {
      this.sword.setRotation(weaponIdleRotation(this.player.heroClass, time));
    }
    this.hero.setPosition(this.player.heroX, this.groundY - this.jumpOffset);
    this.hero.setScale(this.facing, 1);
    this.heroLight.setPosition(this.player.heroX, this.groundY - 34 - this.jumpOffset * 0.6);
    const lightPulse = 1.55 + Math.sin(time / 640) * 0.08;
    this.heroLight.setScale(lightPulse, lightPulse * 0.62);
    this.updateProjectiles(dt);
    this.torchFlames.forEach((flame, index) => {
      const flicker = 0.88 + Math.sin(time / 90 + index * 1.7) * 0.16;
      flame.setScale(flicker, 1.08 - flicker * 0.12);
    });
    this.updateEnemies(time, dt);
    this.updateResources(time);
    this.updateFx(dt);
    const camera = this.cameras.main;
    const targetScroll = Phaser.Math.Clamp(
      this.player.heroX + this.facing * 46 - this.scale.width / 2,
      0,
      Math.max(0, this.zone.width - this.scale.width),
    );
    camera.scrollX += (targetScroll - camera.scrollX) * Math.min(1, dt * 5.5);
    camera.scrollY = 0;
    for (const layer of this.bgLayers) {
      layer.sprite.tilePositionX = (camera.scrollX * layer.parallax) / layer.sprite.tileScaleX;
    }
    for (const fog of this.fogLayers) {
      fog.sprite.tilePositionX = (camera.scrollX * fog.parallax) / fog.sprite.tileScaleX + (time / 1000) * fog.drift;
    }
    for (const ember of this.embers) {
      ember.image.x += ember.vx * dt;
      ember.image.y += ember.vy * dt;
      const viewLeft = camera.scrollX - 60;
      const viewRight = camera.scrollX + this.scale.width + 60;
      if (ember.image.y < this.groundY - this.scale.height * 0.72 || ember.image.x < viewLeft || ember.image.x > viewRight) {
        ember.image.x = camera.scrollX + Math.random() * this.scale.width;
        ember.image.y = this.groundY - Math.random() * 90;
      }
    }
    void autoActing;
    if (time - this.lastHudAt > 130) {
      this.updateHud(time);
      this.tabs?.refresh();
    }
    if (time - this.lastSaveAt > 5000) {
      this.lastSaveAt = time;
      this.saveNow();
    }
  }

  private updateEnemies(time: number, dt: number): void {
    for (const enemy of this.enemies) {
      const stats = balance.enemies[enemy.type];
      if (!enemy.alive) {
        if (time >= enemy.respawnAt) {
          enemy.alive = true;
          enemy.hp = stats.maxHp;
          enemy.x = enemy.homeX;
          enemy.aggro = false;
          enemy.container.setAlpha(1);
          enemy.sprite.setTint(stats.tint ?? SILHOUETTE_TINT);
          enemy.sprite.play(`${stats.sheetKey}-idle`, true);
          this.burst(enemy.x, this.groundY - stats.hover - 40, 0x8a7aa8, 12, 150);
        } else {
          continue;
        }
      }
      const distance = this.player.heroX - enemy.x;
      const absolute = Math.abs(distance);
      if (!this.dead && absolute < stats.aggroRange) enemy.aggro = true;
      if (absolute > 640) enemy.aggro = false;
      let moving = false;
      const slowed = time < enemy.slowUntil;
      const speed = stats.speed * (slowed ? enemy.slowFactor : 1);
      if (enemy.aggro && !this.dead) {
        if (absolute > stats.attackRange) {
          enemy.x += Math.sign(distance) * speed * dt;
          moving = true;
        } else if (time >= enemy.attackReadyAt && !enemy.windupPending) {
          enemy.windupPending = true;
          enemy.windupUntil = time + 270;
          enemy.attackReadyAt = time + stats.attackCooldownMs;
          enemy.sprite.play(`${stats.sheetKey}-${stats.attackAnim ?? 'attack-1'}`, true);
        }
      } else if (Math.abs(enemy.x - enemy.homeX) > 8) {
        enemy.x += Math.sign(enemy.homeX - enemy.x) * speed * 0.55 * dt;
        moving = true;
      }
      if (enemy.windupPending && time >= enemy.windupUntil) {
        enemy.windupPending = false;
        if (!this.dead && Math.abs(this.player.heroX - enemy.x) <= stats.attackRange + 30 && this.jumpOffset < 58) {
          this.hurtHero(stats.damage, enemy.x);
        }
      }
      for (const other of this.enemies) {
        if (other === enemy || !other.alive) continue;
        const gap = enemy.x - other.x;
        if (Math.abs(gap) > 0 && Math.abs(gap) < 38) enemy.x += Math.sign(gap) * 26 * dt;
      }
      enemy.x = Phaser.Math.Clamp(enemy.x, 80, this.zone.width - 80);
      const hoverBob = stats.hover > 0 ? Math.sin(time / 360 + enemy.homeX) * 7 : 0;
      enemy.container.setPosition(enemy.x, this.groundY);
      enemy.sprite.setY(-stats.hover + hoverBob);
      enemy.sprite.setFlipX(distance < 0);
      if (time >= enemy.flashUntil && enemy.sprite.tintMode === Phaser.TintModes.FILL) {
        enemy.sprite.setTintMode(Phaser.TintModes.MULTIPLY).setTint(slowed ? 0x7ad8f2 : (stats.tint ?? SILHOUETTE_TINT));
      } else if (enemy.sprite.tintMode !== Phaser.TintModes.FILL) {
        enemy.sprite.setTint(slowed ? 0x7ad8f2 : (stats.tint ?? SILHOUETTE_TINT));
      }
      const currentAnim = enemy.sprite.anims.currentAnim?.key ?? '';
      const busy = currentAnim.endsWith(stats.attackAnim ?? 'attack-1') && enemy.sprite.anims.isPlaying;
      const hurting = currentAnim.endsWith(stats.hurtAnim ?? 'hurt') && enemy.sprite.anims.isPlaying;
      if (!busy && !hurting) {
        const wanted = `${stats.sheetKey}-${moving ? (stats.runAnim ?? 'run') : 'idle'}`;
        if (currentAnim !== wanted) enemy.sprite.play(wanted, true);
      }
      this.drawEnemyEyes(enemy, time, hoverBob);
      enemy.hpBar.clear();
      if (enemy.hp < stats.maxHp || stats.elite) {
        const fraction = Math.max(0, enemy.hp / stats.maxHp);
        const barWidth = stats.elite ? 96 : 54;
        const barY = -stats.hover - (stats.elite ? 126 : 102) + hoverBob;
        enemy.hpBar.fillStyle(0x1c1210, 0.85);
        enemy.hpBar.fillRect(-barWidth / 2, barY, barWidth, 8);
        enemy.hpBar.fillStyle(stats.elite ? 0xF2BF4C : 0xc23b2e, 1);
        enemy.hpBar.fillRect(-barWidth / 2 + 2, barY + 2, (barWidth - 4) * fraction, 4);
      }
    }
  }

  private drawEnemyEyes(enemy: EnemyEntity, time: number, hoverBob: number): void {
    const stats = balance.enemies[enemy.type];
    const blink = Math.sin(time / 1500 + enemy.homeX * 0.01) > 0.965;
    const flare = enemy.windupPending ? 1.7 : enemy.aggro ? 1.25 : 1;
    const eyeY = enemy.type === 'eye' ? -stats.hover - 42 + hoverBob : -62 + hoverBob;
    enemy.eyes.clear();
    const drawEye = (x: number, radius: number): void => {
      enemy.eyes.fillStyle(0xff2a1e, 0.22);
      enemy.eyes.fillCircle(x, eyeY, radius * 2.6 * flare);
      enemy.eyes.fillStyle(0xff3524, 1);
      enemy.eyes.fillEllipse(x, eyeY, radius * 2 * flare, blink ? 1.6 : radius * 1.5 * flare);
      enemy.eyes.fillStyle(0xffd9d0, 0.9);
      if (!blink) enemy.eyes.fillCircle(x, eyeY, Math.max(1, radius * 0.34));
    };
    if (stats.eyeCount === 1) drawEye(0, 5);
    else {
      drawEye(-7, 3);
      drawEye(7, 3);
    }
  }

  private updateResources(time: number): void {
    for (const resource of this.resources) {
      if (!resource.alive && time >= resource.respawnAt) {
        resource.alive = true;
        resource.hp = balance.resources[resource.type].maxHp;
        this.tweens.add({ targets: resource.container, scaleY: 1, alpha: 1, duration: 420, ease: 'Back.easeOut' });
      }
      const shake = time < resource.shakeUntil ? Math.sin(time / 18) * 3 : 0;
      resource.container.setPosition(resource.x + shake, this.groundY);
    }
  }

  private updateFx(dt: number): void {
    for (let index = this.particles.length - 1; index >= 0; index -= 1) {
      const particle = this.particles[index];
      if (!particle) continue;
      particle.life += dt * 1000;
      particle.vy += particle.gravity * dt;
      particle.image.x += particle.vx * dt;
      particle.image.y += particle.vy * dt;
      particle.image.setAlpha(Math.max(0, 0.95 * (1 - particle.life / particle.maxLife)));
      if (particle.life >= particle.maxLife) {
        particle.image.destroy();
        this.particles.splice(index, 1);
      }
    }
    for (let index = this.loot.length - 1; index >= 0; index -= 1) {
      const drop = this.loot[index];
      if (!drop) continue;
      drop.t += (dt * 1000) / drop.duration;
      const t = Math.min(1, drop.t);
      const targetX = this.player.heroX;
      const targetY = this.groundY - 58 - this.jumpOffset;
      const controlY = Math.min(drop.fromY, targetY) - 120;
      const inverse = 1 - t;
      drop.image.x = inverse * inverse * drop.fromX + 2 * inverse * t * ((drop.fromX + targetX) / 2) + t * t * targetX;
      drop.image.y = inverse * inverse * drop.fromY + 2 * inverse * t * controlY + t * t * targetY;
      drop.image.setScale(1 - t * 0.35);
      if (drop.t >= 1) {
        if (drop.value > 0) {
          this.player.gold += drop.value;
          this.burst(targetX, targetY, 0xF2BF4C, 3, 80);
        }
        drop.image.destroy();
        this.loot.splice(index, 1);
        this.updateHud(this.time.now);
      }
    }
  }
}
