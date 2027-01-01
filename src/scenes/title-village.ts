import Phaser from 'phaser';
import { buildControlsGuide } from '../ui/controls-guide';
import { imageByKey, sheetByKey } from '../assets/manifest';
import { createPlayer, emptyKillsByType, ensureClassWeapon } from '../game/logic';
import type { HeroClass } from '../game/logic';
import { forgetSession, loadSession, replacePlayer, saveSession } from '../game/session';
import { RECIPES, makeGear } from '../game/items';
import { availableQuest, canCraft, pinnedMissing, readyQuest } from '../game/progression';
import { TabsUi, resourceLabel, showSessionNotice, showWelcomeBack } from '../ui/panels';
import { VillagePanels, villageQuestLine } from '../ui/village-panels';
import { TravelMapUi } from '../ui/travel-map';
import type { TravelNodeId } from '../game/zones';
import type { VillagePanelKind } from '../ui/village-panels';
import { lt } from '../locale/lt';
import { SKILLS } from '../game/skills';
import { skillIconHtml } from '../game/skill-sprites';
import { setMood, sfx } from '../audio/sound';
import { loadSettings, updateSettings } from '../game/settings';
import { clearGameSave, gameSaveKeys, resetGameSave, writeSaveEntries } from '../game/reset';
import { checkpointEntries } from '../game/checkpoints';
import { pushCloudSave } from '../game/cloud-save';
import { backupCurrent, hasProgress, readBackup, restoreSave, snapshotSave } from '../game/save-sync';
import { buildChapters } from '../ui/chapters';
import { showIntro } from '../ui/intro';
import { hideLoading, trackSceneLoading } from '../ui/polish';
import { CLASS_TINT, HERO_SCALE, loadHero, makeHeroAnims, makeHeroSprite } from './hero-sprite';
import { nearestTalkNpc } from '../game/dialogue';

const FONT = '"Jersey 10", sans-serif';
const VILLAGE_WIDTH = 1700;

const loadSheet = (scene: Phaser.Scene, key: string): void => {
  if (scene.textures.exists(key)) return;
  const sheet = sheetByKey(key);
  scene.load.spritesheet(key, encodeURI(sheet.file), { frameWidth: sheet.frameWidth, frameHeight: sheet.frameHeight });
};

const loadImage = (scene: Phaser.Scene, key: string): void => {
  if (scene.textures.exists(key)) return;
  scene.load.image(key, encodeURI(imageByKey(key).file));
};

const makeAnim = (scene: Phaser.Scene, sheetKey: string, name: string): void => {
  const key = `${sheetKey}-${name}`;
  if (scene.anims.exists(key)) return;
  const sheet = sheetByKey(sheetKey);
  const animation = sheet.animations.find((entry) => entry.name === name);
  if (!animation) return;
  const columns = Math.floor(sheet.sheetWidth / sheet.frameWidth);
  const start = animation.row * columns;
  scene.anims.create({
    key,
    frames: scene.anims.generateFrameNumbers(sheetKey, { start, end: start + animation.frames - 1 }),
    frameRate: animation.fps,
    repeat: -1,
  });
};

export class TitleScene extends Phaser.Scene {
  private overlay: HTMLDivElement | null = null;
  private frameTimer = 0;

  constructor() {
    super('title');
  }

  preload(): void {
    trackSceneLoading(this);
    loadHero(this);
  }

  create(): void {
    hideLoading();
    setMood('menu');
    makeHeroAnims(this);
    const params = new URLSearchParams(window.location.search);
    if (params.get('seed') === 'rich') {
      const seeded = createPlayer(240);
      seeded.level = 11;
      seeded.gold = 640;
      seeded.ore = 18;
      seeded.wood = 14;
      seeded.leather = 6;
      seeded.bone = 4;
      seeded.essence = 2;
      seeded.kills = 24;
      seeded.killsByType = {
        ...emptyKillsByType(),
        goblin: 10, slime: 6, skeleton: 5, eye: 3,
        rat: 8, caveSlime: 5, warlock: 4, skeletonWarrior: 2,
        advancedGoblin: 6, forestWarlock: 4, reaper: 3, eliteGoblin: 1,
      };
      seeded.bossDefeated = true;
      seeded.gathered = 20;
      seeded.talentPoints = 4;
      seeded.healthPotions = 3;
      seeded.powerPotions = 1;
      seeded.inventory = [
        makeGear('seed-rare-sword', 'weapon', 'rare', 5),
        makeGear('seed-epic-armor', 'armor', 'epic', 6),
        makeGear('seed-common-boots', 'boots', 'common', 3),
      ];
      seeded.stash = [makeGear('seed-legendary-amulet', 'amulet', 'legendary', 8)];
      seeded.questStatus['first-blood'] = 'active';
      seeded.questBaseline['first-blood'] = 20;
      seeded.pinnedRecipeId = 'smith-weapon-epic';
      const offlineHours = Number(params.get('offline') ?? '0');
      seeded.lastSeenAt = Date.now() - (Number.isFinite(offlineHours) ? offlineHours : 0) * 3600000;
      replacePlayer(seeded, seeded.lastSeenAt);
    }
    if (params.get('class') === 'assassin') {
      const sessionPlayer = loadSession(240).player;
      sessionPlayer.heroClass = 'assassin';
      ensureClassWeapon(sessionPlayer);
      saveSession();
    }
    const go = params.get('go');
    if (go === 'step-a' || go === 'village' || go === 'zone1' || go === 'boss' || go === 'zone2' || go === 'zone3' || go === 'boss2' || go === 'boss3' || go === 'map') {
      const sessionPlayer = loadSession(240).player;
      if (go === 'boss3') sessionPlayer.boss2Defeated = true;
      if (go === 'zone2' || go === 'zone3' || go === 'boss2' || go === 'boss3') sessionPlayer.bossDefeated = true;
      if (go === 'zone3') sessionPlayer.boss2Defeated = true;
      saveSession();
      this.registry.set('entry', go === 'map' ? 'map-open' : 'village');
      if (go === 'zone2' || go === 'zone3') {
        this.registry.set('zone', go === 'zone2' ? 2 : 3);
        this.scene.start('zone1');
      } else if (go === 'boss2' || go === 'boss3') {
        this.registry.set('bossId', go === 'boss2' ? 2 : 3);
        this.scene.start('boss');
      } else if (go === 'map') {
        this.scene.start('village');
      } else {
        this.scene.start(go);
      }
      return;
    }
    this.add.rectangle(0, 0, 4000, 2000, 0x070b18).setOrigin(0, 0).setScrollFactor(0);
    const parent = document.querySelector<HTMLElement>('#app');
    if (!parent) throw new Error('Missing #app');
    const session = loadSession(240);
    const player = session.player;
    player.heroClass = 'assassin';
    ensureClassWeapon(player);
    const hasSave = gameSaveKeys(window.localStorage).length > 0;
    const overlay = document.createElement('div');
    overlay.className = 'start-menu';
    const card = (heroClass: HeroClass, name: string, desc: string, stats: readonly number[]): string => `
      <button type="button" class="hero-card hero-card-${heroClass}${player.heroClass === heroClass ? ' selected' : ''}" data-class="${heroClass}" ${heroClass === 'assassin' ? '' : 'disabled'}>
        <span class="card-diamond"></span>
        <b>${name}</b>
        <span class="pedestal"><span class="pedestal-glow"></span><span class="hero-card-img" role="img" aria-label="${name}" style="background-image:url(assets/heroes/${heroClass}_idle.png)"></span></span>
        <span class="skill-icons">${SKILLS[heroClass].map((def, i) => skillIconHtml(heroClass, i, def)).join('')}</span>
        <span class="card-stats">
          <span>${lt.statPower}<i><em style="width:${stats[0]}%"></em></i></span>
          <span>${lt.statSpeed}<i><em style="width:${stats[1]}%"></em></i></span>
          <span>${lt.statHealth}<i><em style="width:${stats[2]}%"></em></i></span>
        </span>
        <small>${heroClass === 'assassin' ? desc : 'Netrukus'}</small>
      </button>`;
    overlay.innerHTML = `
      <div class="menu-scene" aria-hidden="true"></div>
      <div class="menu-content">
        <div class="menu-top" role="img" aria-label="${lt.title} — ${lt.chooseHero}"></div>
        <div class="hero-select">
          ${card('assassin', lt.classAssassin, lt.classAssassinDesc, [72, 92, 58])}
          ${card('mage', lt.classMage, lt.classMageDesc, [95, 55, 48])}
          ${card('archer', lt.classArcher, lt.classArcherDesc, [78, 80, 55])}
        </div>
        <div class="class-note"></div>
        <button type="button" class="btn-play"><span>${lt.playPlaque}</span></button>
        ${hasSave ? `<button type="button" class="btn-continue">${lt.continueFight}</button>` : ''}
        <div class="menu-extra"><button type="button" class="btn-chapters">Skyriai</button>
        ${hasSave ? `<button type="button" class="btn-new-game">${lt.newGame}</button>` : ''}</div>
        <nav class="menu-bottom-bar">
          <button type="button" data-menu="settings"><b>⚙</b><span>${lt.menuSettings}</span></button>
          <button type="button" data-menu="records"><b>♛</b><span>${lt.menuRecords}</span></button>
          <button type="button" data-menu="help"><b>?</b><span>${lt.menuHelp}</span></button>
          <button type="button" data-menu="exit"><b>⎋</b><span>${lt.menuExit}</span></button>
        </nav>
      </div>
      <div class="menu-sheet hidden"><div class="hud-panel menu-sheet-card">
        <div class="game-panel-header"><div class="game-panel-title menu-sheet-title"></div>
        <button type="button" class="panel-close menu-sheet-close">${lt.close}</button></div>
        <div class="menu-sheet-body"></div>
      </div></div>`;
    parent.append(overlay);
    this.overlay = overlay;
    const note = overlay.querySelector<HTMLDivElement>('.class-note');
    const updateNote = (): void => {
      if (note) note.textContent = player.heroClass === 'assassin' ? lt.classSwordNote : player.heroClass === 'archer' ? lt.classArcherNote : lt.classMageNote;
    };
    updateNote();
    // Tap a skill icon: show its short description under the cards without
    // changing the selected class (title tooltip covers desktop hover).
    overlay.querySelectorAll<HTMLElement>('.skill-icons i[data-skill-index]').forEach((icon) => {
      icon.addEventListener('click', (event) => {
        event.stopPropagation();
        const heroClass = icon.dataset['skillClass'];
        const index = Number(icon.dataset['skillIndex']);
        if (heroClass !== 'assassin' && heroClass !== 'mage' && heroClass !== 'archer') return;
        const def = SKILLS[heroClass][index];
        if (!def || !note) return;
        sfx('click');
        overlay.querySelectorAll('.skill-icons i').forEach((entry) => entry.classList.toggle('skill-icon-active', entry === icon));
        note.classList.add('skill-desc');
        note.textContent = `${def.name} (nuo lygio ${def.unlockLevel}): ${def.description}`;
      });
    });
    overlay.querySelectorAll<HTMLButtonElement>('.hero-card').forEach((button) => {
      button.addEventListener('click', () => {
        const heroClass = button.dataset['class'];
        if (heroClass !== 'assassin' && heroClass !== 'mage' && heroClass !== 'archer') return;
        sfx('click');
        player.heroClass = heroClass;
        ensureClassWeapon(player);
        saveSession();
        overlay.querySelectorAll('.hero-card').forEach((entry) => entry.classList.toggle('selected', entry === button));
        overlay.querySelectorAll('.skill-icons i').forEach((entry) => entry.classList.remove('skill-icon-active'));
        note?.classList.remove('skill-desc');
        updateNote();
      });
    });
    overlay.querySelector<HTMLButtonElement>('.btn-play')?.addEventListener('click', () => {
      sfx('door');
      ensureClassWeapon(player);
      saveSession();
      const forceIntro = new URLSearchParams(window.location.search).get('intro') === '1';
      if (forceIntro || !loadSettings().seenIntro) {
        showIntro(parent, () => this.scene.start('step-a'));
      } else {
        this.scene.start('step-a');
      }
    });
    overlay.querySelector<HTMLButtonElement>('.btn-continue')?.addEventListener('click', () => {
      sfx('click');
      ensureClassWeapon(player);
      saveSession();
      this.scene.start('step-a');
    });
    // New game: two-tap confirm, then wipe every save key (levels, quests,
    // talents, gear) and restart the menu fresh; intro shows on ŽAISTI.
    const newGameButton = overlay.querySelector<HTMLButtonElement>('.btn-new-game');
    let newGameArmed = false;
    newGameButton?.addEventListener('click', () => {
      sfx('click');
      if (!newGameArmed) {
        newGameArmed = true;
        newGameButton.textContent = lt.newGameConfirm;
        newGameButton.classList.add('armed');
        return;
      }
      backupCurrent(window.localStorage);
      resetGameSave();
      replacePlayer(createPlayer(240));
      void pushCloudSave();
      this.scene.restart();
    });
    const sheet = overlay.querySelector<HTMLDivElement>('.menu-sheet');
    const sheetTitle = overlay.querySelector<HTMLDivElement>('.menu-sheet-title');
    const sheetBody = overlay.querySelector<HTMLDivElement>('.menu-sheet-body');
    overlay.querySelector<HTMLButtonElement>('.menu-sheet-close')?.addEventListener('click', () => sheet?.classList.add('hidden'));
    sheet?.addEventListener('pointerdown', (event) => {
      if (event.target === sheet) sheet.classList.add('hidden');
    });
    const openSheet = (title: string, build: (body: HTMLDivElement) => void): void => {
      if (!sheet || !sheetTitle || !sheetBody) return;
      sheetTitle.textContent = title;
      sheetBody.replaceChildren();
      build(sheetBody);
      sheet.classList.remove('hidden');
    };
    overlay.querySelector<HTMLButtonElement>('.btn-chapters')?.addEventListener('click', () => {
      sfx('click');
      openSheet('Skyriai', (body) => buildChapters(body, {
        hasSave: hasProgress(snapshotSave(window.localStorage)),
        onStart: (checkpoint, heroName) => {
          sfx('door');
          const heroClass = player.heroClass;
          const entries = checkpointEntries(checkpoint, heroName);
          backupCurrent(window.localStorage);
          clearGameSave(window.localStorage);
          writeSaveEntries(window.localStorage, entries);
          const fresh = createPlayer(240);
          fresh.heroClass = heroClass;
          ensureClassWeapon(fresh);
          replacePlayer(fresh);
          updateSettings({ seenIntro: true });
          if (entries.length === 0) showIntro(parent, () => this.scene.start('step-a'));
          else this.scene.start('step-a');
        },
        onRestore: () => {
          const backup = readBackup(window.localStorage);
          if (!backup) return;
          sfx('door');
          backupCurrent(window.localStorage);
          restoreSave(window.localStorage, backup);
          forgetSession();
          this.scene.start('step-a');
        },
      }));
    });
    overlay.querySelectorAll<HTMLButtonElement>('[data-menu]').forEach((button) => {
      button.addEventListener('click', () => {
        sfx('click');
        const kind = button.dataset['menu'];
        if (kind === 'settings') {
          openSheet(lt.settingsTitle, (body) => {
            const autoButton = document.createElement('button');
            autoButton.type = 'button';
            autoButton.className = 'small-button';
            const renderAuto = (): void => {
              autoButton.textContent = `${lt.settingsAuto}: ${player.autoMode ? lt.autoOn : lt.autoOff}`;
            };
            renderAuto();
            autoButton.addEventListener('click', () => {
              player.autoMode = !player.autoMode;
              saveSession();
              renderAuto();
            });
            const resetButton = document.createElement('button');
            resetButton.type = 'button';
            resetButton.className = 'small-button';
            resetButton.textContent = lt.settingsReset;
            let armed = false;
            resetButton.addEventListener('click', () => {
              if (!armed) {
                armed = true;
                resetButton.textContent = lt.settingsResetConfirm;
                return;
              }
              backupCurrent(window.localStorage);
              resetGameSave();
              replacePlayer(createPlayer(240));
              resetButton.textContent = lt.settingsResetDone;
              window.setTimeout(() => this.scene.restart(), 500);
            });

            const settings = loadSettings();
            const slider = (label: string, value: number, apply: (v: number) => void): HTMLLabelElement => {
              const row = document.createElement('label');
              row.className = 'settings-slider';
              const caption = document.createElement('span');
              caption.textContent = label;
              const input = document.createElement('input');
              input.type = 'range';
              input.min = '0';
              input.max = '100';
              input.value = String(Math.round(value * 100));
              input.addEventListener('input', () => apply(Number(input.value) / 100));
              input.addEventListener('change', () => sfx('click'));
              row.append(caption, input);
              return row;
            };
            const muteButton = document.createElement('button');
            muteButton.type = 'button';
            muteButton.className = 'small-button';
            const renderMute = (): void => {
              muteButton.textContent = loadSettings().muted ? lt.settingsSoundOff : lt.settingsSoundOn;
            };
            renderMute();
            muteButton.addEventListener('click', () => {
              updateSettings({ muted: !loadSettings().muted });
              renderMute();
              sfx('click');
            });
            const motionButton = document.createElement('button');
            motionButton.type = 'button';
            motionButton.className = 'small-button';
            const renderMotion = (): void => {
              motionButton.textContent = loadSettings().reducedMotion
                ? lt.settingsReducedMotionOn
                : lt.settingsReducedMotionOff;
            };
            renderMotion();
            motionButton.addEventListener('click', () => {
              updateSettings({ reducedMotion: !loadSettings().reducedMotion });
              renderMotion();
              sfx('click');
            });
            const introButton = document.createElement('button');
            introButton.type = 'button';
            introButton.className = 'small-button';
            introButton.textContent = lt.settingsReplayIntro;
            introButton.addEventListener('click', () => {
              sheet?.classList.add('hidden');
              showIntro(parent, () => undefined);
            });
            const wrap = document.createElement('div');
            wrap.className = 'menu-sheet-actions';
            wrap.append(
              buildControlsGuide(),
              slider(lt.settingsMusic, settings.musicVolume, (v) => updateSettings({ musicVolume: v })),
              slider(lt.settingsSfx, settings.sfxVolume, (v) => updateSettings({ sfxVolume: v })),
              muteButton,
              motionButton,
              introButton,
              autoButton,
              resetButton,
            );
            body.append(wrap);
          });
        } else if (kind === 'records') {
          openSheet(lt.recordsTitle, (body) => {
            const line = document.createElement('div');
            line.className = 'welcome-text';
            line.textContent = hasSave ? lt.recordsLine(player.level, player.kills, player.gold) : lt.recordsEmpty;
            const boss = document.createElement('div');
            boss.className = 'welcome-text';
            boss.textContent = lt.recordsBosses(player.bossDefeated, player.boss2Defeated, player.boss3Defeated);
            body.append(line, boss);
          });
        } else if (kind === 'help') {
          openSheet(lt.helpTitle, (body) => {
            const text = document.createElement('div');
            text.className = 'welcome-text';
            text.textContent = lt.helpText;
            body.append(text);
          });
        } else if (kind === 'exit') {
          openSheet(lt.exitTitle, (body) => {
            const text = document.createElement('div');
            text.className = 'welcome-text';
            text.textContent = lt.exitText;
            const closeButton = document.createElement('button');
            closeButton.type = 'button';
            closeButton.className = 'small-button';
            closeButton.textContent = lt.exitClose;
            closeButton.addEventListener('click', () => window.close());
            const wrap = document.createElement('div');
            wrap.className = 'menu-sheet-actions';
            wrap.append(closeButton);
            body.append(text, wrap);
          });
        }
      });
    });
    let frame = 0;
    this.frameTimer = window.setInterval(() => {
      if (loadSettings().reducedMotion) return;
      frame = (frame + 1) % 6;
      overlay.querySelectorAll<HTMLElement>('.hero-card-img').forEach((image) => {
        image.style.backgroundPosition = `${-frame * 112}px 0`;
      });
    }, 140);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      window.clearInterval(this.frameTimer);
      overlay.remove();
    });
  }
}

interface Npc {
  readonly x: number;
  readonly line: string;
  readonly panel: VillagePanelKind;
  readonly label: string;
  readonly sprite: Phaser.GameObjects.Sprite;
  readonly marker: Phaser.GameObjects.Text;
  readonly sign: Phaser.GameObjects.Text;
}

export class VillageScene extends Phaser.Scene {
  private hero!: Phaser.GameObjects.Sprite;
  private heroX = 260;
  private facing = 1;
  private groundY = 600;
  private keys: Record<string, Phaser.Input.Keyboard.Key> = {};
  private readonly held = new Set<number>();
  private readonly npcs: Npc[] = [];
  private bgLayers: { readonly sprite: Phaser.GameObjects.TileSprite; readonly parallax: number }[] = [];
  private houses!: Phaser.GameObjects.Image;
  private props!: Phaser.GameObjects.Image;
  private groundRect!: Phaser.GameObjects.Rectangle;
  private gate!: Phaser.GameObjects.Container;
  private structures: Phaser.GameObjects.Container[] = [];
  private forgeFire: Phaser.GameObjects.Ellipse | null = null;
  private dialogue: HTMLDivElement | null = null;
  private actionButton: HTMLButtonElement | null = null;
  private questLine: HTMLDivElement | null = null;
  private resourceLine: HTMLDivElement | null = null;
  private toastNode: HTMLDivElement | null = null;
  private toastTimer = 0;
  private tabs: TabsUi | null = null;
  private panels: VillagePanels | null = null;
  private travelMap: TravelMapUi | null = null;
  private mapButton: HTMLButtonElement | null = null;
  private panelOpen = false;
  private welcomeOpen = false;

  constructor() {
    super('village');
  }

  preload(): void {
    trackSceneLoading(this);
    loadImage(this, 'town-background');
    loadImage(this, 'town-middleground');
    loadImage(this, 'town-houses');
    loadImage(this, 'town-props');
    loadHero(this);
    loadSheet(this, 'town-bearded-idle');
    loadSheet(this, 'town-woman-idle');
    loadSheet(this, 'town-oldman-idle');
  }

  create(): void {
    hideLoading();
    setMood('village');
    const session = loadSession(240);
    const entry = this.registry.get('entry');
    this.heroX = entry === 'zone1-return' ? VILLAGE_WIDTH - 220 : 260;
    this.registry.set('entry', 'village');
    this.held.clear();
    this.npcs.length = 0;
    this.bgLayers = [];
    this.structures = [];
    this.panelOpen = false;
    this.welcomeOpen = false;
    makeHeroAnims(this);
    const sky = this.add.graphics().setScrollFactor(0).setDepth(0);
    sky.fillGradientStyle(0x854a62, 0x854a62, 0xc98a6a, 0xc98a6a, 1);
    sky.fillRect(0, 0, 4000, 2000);
    const back = this.add.tileSprite(0, 0, 384, 288, 'town-background').setOrigin(0, 0).setScrollFactor(0).setDepth(1);
    const mid = this.add.tileSprite(0, 0, 384, 288, 'town-middleground').setOrigin(0, 0).setScrollFactor(0).setDepth(2);
    this.bgLayers.push({ sprite: back, parallax: 0.15 }, { sprite: mid, parallax: 0.5 });
    this.groundRect = this.add.rectangle(0, 0, VILLAGE_WIDTH, 220, 0x241b39).setOrigin(0, 0).setDepth(3);
    this.houses = this.add.image(880, 0, 'town-houses').setOrigin(0.5, 1).setDepth(4).setAlpha(0.9);
    this.props = this.add.image(300, 0, 'town-props').setOrigin(0.5, 1).setDepth(5).setAlpha(0.88);
    this.buildStructures();
    const npcDefs: readonly { readonly key: string; readonly x: number; readonly line: string; readonly panel: VillagePanelKind; readonly label: string }[] = [
      { key: 'town-bearded-idle', x: 520, line: lt.npcBearded, panel: 'forge', label: lt.forgeSign },
      { key: 'town-woman-idle', x: 900, line: lt.npcWoman, panel: 'quests', label: lt.questSign },
      { key: 'town-oldman-idle', x: 1240, line: lt.npcOldman, panel: 'shop', label: lt.shopSign },
    ];
    for (const def of npcDefs) {
      makeAnim(this, def.key, 'idle');
      const sprite = this.add.sprite(def.x, 0, def.key, 0).setOrigin(0.5, 1).setScale(2).setDepth(7);
      sprite.play(`${def.key}-idle`);
      const marker = this.add.text(def.x, 0, '!', { fontFamily: FONT, fontSize: '34px', color: '#F2BF4C' })
        .setOrigin(0.5, 1).setDepth(8).setStroke('#1c1210', 5);
      const sign = this.add.text(def.x, 0, def.label, { fontFamily: FONT, fontSize: '20px', color: '#F3E6C8' })
        .setOrigin(0.5, 1).setDepth(8).setStroke('#1c1210', 4)
        .setBackgroundColor('rgba(43,33,26,0.85)').setPadding(8, 2, 8, 2);
      this.npcs.push({ x: def.x, line: def.line, panel: def.panel, label: def.label, sprite, marker, sign });
    }
    this.gate = this.add.container(VILLAGE_WIDTH - 130, 0).setDepth(6);
    const gateDrawing = this.add.graphics();
    gateDrawing.fillStyle(0x2a1c16, 1);
    gateDrawing.fillRect(-56, -168, 15, 168);
    gateDrawing.fillRect(41, -168, 15, 168);
    gateDrawing.fillRect(-64, -184, 128, 18);
    gateDrawing.fillStyle(0x4a3421, 1);
    gateDrawing.fillRect(-72, -214, 144, 32);
    gateDrawing.lineStyle(3, 0xA98547, 1);
    gateDrawing.strokeRect(-72, -214, 144, 32);
    const gateText = this.add.text(0, -198, lt.mapButton, { fontFamily: FONT, fontSize: '20px', color: '#F3E6C8' }).setOrigin(0.5);
    const gateGlow = this.add.ellipse(0, -72, 84, 150, 0xe8a05c, 0.16);
    this.gate.add([gateGlow, gateDrawing, gateText]);
    this.hero = makeHeroSprite(this, this.heroX, 0, HERO_SCALE, CLASS_TINT[session.player.heroClass], session.player.heroClass).setDepth(9);
    const keyboard = this.input.keyboard;
    if (keyboard) {
      keyboard.addCapture(['LEFT', 'RIGHT', 'SPACE']);
      this.keys = keyboard.addKeys('A,D,LEFT,RIGHT,E,ENTER') as Record<string, Phaser.Input.Keyboard.Key>;
      keyboard.on('keydown-E', () => this.interact());
      keyboard.on('keydown-ENTER', () => this.interact());
    }
    this.buildOverlay();
    this.layout();
    this.cameras.main.scrollX = Phaser.Math.Clamp(
      this.heroX - this.scale.width / 2,
      0,
      Math.max(0, VILLAGE_WIDTH - this.scale.width),
    );
    this.refreshBanner();
    if (entry === 'map-open') this.travelMap?.show();
    this.scale.on('resize', this.layout, this);
    window.addEventListener('beforeunload', this.saveNow);
    document.addEventListener('visibilitychange', this.onVisibility);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.layout, this);
      window.removeEventListener('beforeunload', this.saveNow);
      document.removeEventListener('visibilitychange', this.onVisibility);
      window.clearTimeout(this.toastTimer);
      this.tabs?.destroy();
      this.tabs = null;
      this.panels?.destroy();
      this.panels = null;
      this.travelMap?.destroy();
      this.travelMap = null;
      this.mapButton?.remove();
      this.mapButton = null;
    });
    const parent = document.querySelector<HTMLElement>('#app');
    if (parent) {
      const noticeShown = showSessionNotice(parent, session, () => {
        this.welcomeOpen = false;
      });
      if (noticeShown) this.welcomeOpen = true;
      else if (session.pendingOffline) {
        this.welcomeOpen = showWelcomeBack(parent, session, (message) => {
          this.welcomeOpen = false;
          this.toast(message);
          this.refreshAll();
        });
      }
    }
  }

  private readonly saveNow = (): void => saveSession();

  private readonly onVisibility = (): void => {
    if (document.visibilityState === 'hidden') saveSession();
  };

  private buildStructures(): void {
    const forge = this.add.container(430, 0).setDepth(6);
    const forgeDrawing = this.add.graphics();
    forgeDrawing.fillStyle(0x3a2c28, 1);
    forgeDrawing.fillRect(-58, -92, 116, 92);
    forgeDrawing.fillStyle(0x241b18, 1);
    forgeDrawing.fillRect(-34, -72, 68, 72);
    forgeDrawing.fillStyle(0x4a3421, 1);
    forgeDrawing.fillRect(-66, -108, 132, 18);
    forgeDrawing.fillRect(34, -152, 22, 52);
    forgeDrawing.fillStyle(0x2b211a, 1);
    forgeDrawing.fillRect(58, -34, 52, 12);
    forgeDrawing.fillRect(76, -22, 14, 22);
    forgeDrawing.fillStyle(0xb8c4d4, 1);
    forgeDrawing.fillRect(64, -42, 40, 8);
    this.forgeFire = this.add.ellipse(0, -30, 52, 44, 0xff7a2a, 0.85);
    const forgeCore = this.add.ellipse(0, -26, 28, 26, 0xffd76a, 0.95);
    forge.add([forgeDrawing, this.forgeFire, forgeCore]);
    const board = this.add.container(810, 0).setDepth(6);
    const boardDrawing = this.add.graphics();
    boardDrawing.fillStyle(0x2a1c16, 1);
    boardDrawing.fillRect(-46, -96, 10, 96);
    boardDrawing.fillRect(36, -96, 10, 96);
    boardDrawing.fillStyle(0x4a3421, 1);
    boardDrawing.fillRect(-62, -142, 124, 62);
    boardDrawing.lineStyle(3, 0xA98547, 1);
    boardDrawing.strokeRect(-62, -142, 124, 62);
    boardDrawing.fillStyle(0xf3e6c8, 1);
    boardDrawing.fillRect(-48, -130, 28, 36);
    boardDrawing.fillRect(-8, -130, 28, 36);
    boardDrawing.fillRect(30, -130, 22, 36);
    board.add(boardDrawing);
    const stall = this.add.container(1140, 0).setDepth(6);
    const stallDrawing = this.add.graphics();
    stallDrawing.fillStyle(0x2a1c16, 1);
    stallDrawing.fillRect(-70, -118, 10, 118);
    stallDrawing.fillRect(60, -118, 10, 118);
    stallDrawing.fillRect(-76, -58, 152, 14);
    stallDrawing.fillStyle(0x6b2c20, 1);
    stallDrawing.fillTriangle(-88, -118, 88, -118, 0, -158);
    stallDrawing.fillStyle(0xf2bf4c, 1);
    stallDrawing.fillTriangle(-44, -138, 0, -158, 44, -138);
    stallDrawing.fillStyle(0x8e241c, 1);
    stallDrawing.fillRect(-52, -88, 14, 30);
    stallDrawing.fillStyle(0x2e6b4f, 1);
    stallDrawing.fillRect(-24, -88, 14, 30);
    stallDrawing.fillStyle(0x5a4490, 1);
    stallDrawing.fillRect(4, -88, 14, 30);
    stallDrawing.fillStyle(0x4a3421, 1);
    stallDrawing.fillRect(34, -44, 38, 44);
    stall.add(stallDrawing);
    this.structures.push(forge, board, stall);
  }

  private buildOverlay(): void {
    const parent = document.querySelector<HTMLElement>('#app');
    if (!parent) throw new Error('Missing #app');
    const overlay = document.createElement('div');
    overlay.className = 'village-overlay';
    overlay.innerHTML = `
      <div class="hud-panel village-quest"><span class="village-name">${lt.village}</span><span class="village-quest-line"></span>
        <div class="village-resources"></div>
        <div class="village-hint village-hint-desktop">${lt.villageHint}</div>
        <div class="village-hint village-hint-touch">${lt.villageHintTouch}</div>
      </div>
      <div class="village-toast"></div>
      <div class="village-dialogue hidden"></div>
      <div class="village-controls">
        <div class="village-left">
          <button type="button" class="hud-touch-button" data-dir="-1"><span class="hud-triangle village-tri-left"></span></button>
          <button type="button" class="hud-touch-button" data-dir="1"><span class="hud-triangle"></span></button>
        </div>
        <button type="button" class="hud-action-button village-action"><span class="hud-action-label">${lt.actionTalk}</span></button>
      </div>`;
    parent.append(overlay);
    this.dialogue = overlay.querySelector<HTMLDivElement>('.village-dialogue');
    this.actionButton = overlay.querySelector<HTMLButtonElement>('.village-action');
    this.questLine = overlay.querySelector<HTMLDivElement>('.village-quest-line');
    this.resourceLine = overlay.querySelector<HTMLDivElement>('.village-resources');
    this.toastNode = overlay.querySelector<HTMLDivElement>('.village-toast');
    overlay.querySelectorAll<HTMLButtonElement>('[data-dir]').forEach((button) => {
      const direction = Number(button.dataset['dir']);
      button.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        this.held.add(direction);
      });
      const release = (): void => {
        this.held.delete(direction);
      };
      button.addEventListener('pointerup', release);
      button.addEventListener('pointercancel', release);
    });
    this.actionButton?.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      this.interact();
    });
    const onChange = (): void => {
      saveSession();
      this.refreshAll();
    };
    const onOpenChange = (open: boolean): void => {
      this.panelOpen = open || (this.tabs?.isOpen() ?? false) || (this.panels?.isOpen() ?? false) || (this.travelMap?.isOpen() ?? false);
      this.held.clear();
    };
    this.tabs = new TabsUi(parent, () => loadSession(240).player, {
      onChange,
      onOpenChange,
      toast: (message) => this.toast(message),
    });
    this.panels = new VillagePanels(parent, () => loadSession(240).player, {
      onChange,
      onOpenChange,
      toast: (message) => this.toast(message),
    });
    this.travelMap = new TravelMapUi(parent, () => loadSession(240).player, 'village', {
      onTravel: (node) => this.travelTo(node),
      onOpenChange,
    });
    this.mapButton = document.createElement('button');
    this.mapButton.type = 'button';
    this.mapButton.className = 'map-button';
    this.mapButton.textContent = lt.mapButton;
    this.mapButton.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      this.travelMap?.show();
    });
    parent.append(this.mapButton);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => overlay.remove());
  }

  private toast(message: string): void {
    if (!this.toastNode) return;
    this.toastNode.textContent = message;
    this.toastNode.classList.add('visible');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastNode?.classList.remove('visible'), 2400);
  }

  private refreshBanner(): void {
    const player = loadSession(240).player;
    if (this.questLine) this.questLine.textContent = villageQuestLine(player);
    if (this.resourceLine) {
      const missing = pinnedMissing(player);
      const pinned = missing.length > 0
        ? ` · ${lt.missingMaterials(missing.map((entry) => `${resourceLabel(entry.resource)} ${entry.have}/${entry.needed}`).join(' · '))}`
        : '';
      this.resourceLine.textContent = `${lt.villageResources(player.gold, player.ore, player.wood)}${pinned}`;
    }
  }

  private refreshAll(): void {
    this.refreshBanner();
    this.tabs?.refresh();
    this.panels?.refresh();
  }

  private layout = (): void => {
    const width = this.scale.width;
    const height = this.scale.height;
    const phone = width < 700;
    this.groundY = height - Math.max(118, Math.min(168, height * 0.19));
    for (const layer of this.bgLayers) {
      const scale = Math.min((this.groundY + 24) / 288, phone ? 1.45 : 1.95);
      layer.sprite.setSize(width, this.groundY + 24);
      layer.sprite.setTileScale(scale, scale);
      layer.sprite.tilePositionY = Math.max(0, 288 - (this.groundY + 24) / scale);
    }
    this.groundRect.setPosition(0, this.groundY).setSize(VILLAGE_WIDTH, height - this.groundY + 4);
    this.houses.setScale(phone ? 0.68 : 1).setY(this.groundY + 4);
    this.props.setScale(phone ? 0.55 : 0.8).setY(this.groundY + 2);
    this.gate.setY(this.groundY);
    for (const structure of this.structures) structure.setY(this.groundY);
    for (const npc of this.npcs) {
      npc.sprite.setY(this.groundY);
      npc.marker.setY(this.groundY - 132);
      npc.sign.setY(this.groundY - 146);
    }
    this.cameras.main.setBounds(0, 0, VILLAGE_WIDTH, height);
  };

  private nearNpc(): Npc | null {
    return nearestTalkNpc(this.npcs, this.heroX);
  }

  private nearGate(): boolean {
    return Math.abs(VILLAGE_WIDTH - 130 - this.heroX) < 130;
  }

  private interact(): void {
    if (this.panelOpen || this.welcomeOpen) return;
    sfx('click');
    if (this.nearGate()) {
      this.travelMap?.show();
      return;
    }
    const npc = this.nearNpc();
    if (npc) {
      if (this.dialogue) {
        this.dialogue.textContent = npc.line;
        this.dialogue.classList.remove('hidden');
        window.setTimeout(() => this.dialogue?.classList.add('hidden'), 2600);
      }
      this.panels?.open(npc.panel);
    }
  }

  private travelTo(node: TravelNodeId): void {
    saveSession();
    if (node === 'village') return;
    if (node.startsWith('boss')) {
      this.registry.set('bossId', Number(node.slice(4)));
      this.registry.set('entry', 'map');
      this.scene.start('boss');
      return;
    }
    this.registry.set('zone', Number(node.slice(4)));
    this.registry.set('entry', 'map');
    this.scene.start('zone1');
  }

  private markerFor(npc: Npc): string {
    const player = loadSession(240).player;
    if (npc.panel === 'quests') {
      if (readyQuest(player)) return '?';
      if (availableQuest(player)) return '!';
      return '';
    }
    if (npc.panel === 'forge') {
      const recipe = RECIPES.find((entry) => entry.id === player.pinnedRecipeId);
      return recipe && canCraft(player, recipe) ? '!' : '';
    }
    return '';
  }

  override update(time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs, 50) / 1000;
    let direction = 0;
    if (!this.panelOpen && !this.welcomeOpen) {
      if (this.keys['A']?.isDown || this.keys['LEFT']?.isDown || this.held.has(-1)) direction -= 1;
      if (this.keys['D']?.isDown || this.keys['RIGHT']?.isDown || this.held.has(1)) direction += 1;
    }
    if (direction !== 0) {
      this.facing = direction;
      this.heroX = Phaser.Math.Clamp(this.heroX + direction * 225 * dt, 60, VILLAGE_WIDTH - 60);
      if (this.dialogue) this.dialogue.classList.add('hidden');
    }
    const kind = loadSession(240).player.heroClass;
    const wanted = direction !== 0 ? `${kind}-run` : `${kind}-idle`;
    if (this.hero.anims.currentAnim?.key !== wanted) this.hero.play(wanted, true);
    this.hero.setPosition(this.heroX, this.groundY);
    this.hero.setFlipX(this.facing < 0);
    if (this.forgeFire) {
      const flicker = 0.9 + Math.sin(time / 90) * 0.12;
      this.forgeFire.setScale(flicker, 1.05 - Math.sin(time / 90) * 0.1);
    }
    for (const npc of this.npcs) {
      const marker = this.markerFor(npc);
      npc.marker.setText(marker);
      npc.marker.setVisible(marker !== '');
      npc.marker.setAlpha(Math.abs(npc.x - this.heroX) < 180 ? 1 : 0.55);
      npc.marker.setY(this.groundY - 132 + Math.sin(time / 320 + npc.x) * 4);
    }
    if (this.actionButton) {
      const label = this.actionButton.querySelector<HTMLSpanElement>('.hud-action-label');
      const npc = this.nearNpc();
      if (label) label.textContent = this.nearGate() ? lt.enterGate : npc ? npc.label : lt.actionTalk;
    }
    const camera = this.cameras.main;
    const target = Phaser.Math.Clamp(this.heroX - this.scale.width / 2, 0, Math.max(0, VILLAGE_WIDTH - this.scale.width));
    camera.scrollX += (target - camera.scrollX) * Math.min(1, dt * 6);
    camera.scrollY = 0;
    for (const layer of this.bgLayers) {
      layer.sprite.tilePositionX = (camera.scrollX * layer.parallax) / layer.sprite.tileScaleX;
    }
  }
}
