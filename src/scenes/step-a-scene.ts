import Phaser from 'phaser';
import { imageByKey, sheetByKey } from '../assets/manifest';
import { enemyStats, gainStepAXp, heroStats, levelUpGains, parseStepAState } from '../game/step-a';
import { GEAR_MAX_UPGRADE, GEAR_SLOT_NAMES, RARITY_NAMES, buyGear, equipGear, equippedPiece, gearName, gearPieceStats, gearPower, gearRarity, gearSellValue, gearStatsText, gearTotals, parseGearState, pieceById, sellGear, shopOffers, unequipGear, upgradeCost, upgradeGear } from '../game/gear';
import type { GearSlotId, GearState } from '../game/gear';
import { unlocksAtLevel } from '../game/levelup';
import type { StepAEnemyKind, StepAState } from '../game/step-a';
import { setMood, sfx, toggleMute } from '../audio/sound';
import { hideLoading, trackSceneLoading } from '../ui/polish';
import { HERO_ORIGIN_X, HERO_ORIGIN_Y, loadHero, makeHeroAnims } from './hero-sprite';
import type { HeroKind } from './hero-sprite';
import { CAST_ORIGIN, SkillFxLayer, castAnimKey, fxKey, isCastTexture, loadSkillFx, makeSkillFxAnims } from './skill-fx';
import type { FxPoint } from './skill-fx';
import { loadSession, saveSession } from '../game/session';
import { QUESTS, QUEST_SAVE_VERSION, claimQuest, deliverItem, migrateQuestSave, questBarLabel, questQueue, QUEST_DONE_STAGE, recordQuestEvent, sideQuestHint } from '../data/quests';
import type { QuestEventType } from '../data/quests';
import { DIALOGUES, NPCS, QUEST_DIALOGUES } from '../data/dialogues';
import { ALL_MOB_PLACEMENTS, ORUILK_FUSE_MS, kethilkAction, kethumSplit, mobStats, oruilkBlastHits, oruilkShouldFuse, pineconeHits, xpForKill } from '../data/enemies';
import type { EnemyKind, MobBehaviour } from '../data/enemies';
import { ARCHER_RAIN_ARROWS, ARCHER_RAIN_MS, ARCHER_RAIN_SLOW_MS, ASSASSIN_DAGGERS, MARK_MAX, DEATH_DANCE_VANISH_MS, EXPLOSIVE_FUSE_MS, FIRST_SKILLS, FROST_FREEZE_MS, FROST_SLOW_MS, HITSTOP_MS, SKILLS, SKILL_FX, STARFALL_DELAY_MS, addMark, areaHits, archerAutoSkill, assassinAutoSkill, assassinComboMultiplier, chargedShotMultiplier, cappedSkillDamage, dashPathTargets, detonationMultiplier, explosionHits, flameMultiplier, freezeSpeedFactor, impactDelayMs, isFrozenAt, mageAutoSkill, marksAt, nextComboStep, pierceHits, skillUnlocked, skillsUnlockedAt, slowFactorAt } from '../game/skills';
import type { SkillDef } from '../game/skills';
import { MINE_IMPACT_T, MINE_SWING_MS, crackStage, pickaxeAngle, resolveContextAction } from '../game/mining';
import { autoQuestAction, canTalkToNpc, nearestTalkNpc } from '../game/dialogue';
import { CLASS_TALENTS, TALENT_MAX_RANK, TALENT_TIER_REQUIREMENTS, parseTalentRanks, talentBranches, talentEffects } from '../game/talents';
import type { TalentEffects } from '../game/talents';
import { ARCHER_ICON_FILES, ASSASSIN_ICON_FILES, MAGE_ICON_FILES, availableSkillSprites, skillIconHtml, skillTooltip } from '../game/skill-sprites';
import { BOSS_STATS, KETHTAR_TIRED_DAMAGE_MULT, ORUNASH_CHARGE_MS, ORUNASH_CHARGE_TELEGRAPH_MS, ORUNASH_LANTERN_COOLDOWN_MS, kethtarPhaseAt, orunashChargeSpeed, orunashPhase, orunashThrowsLanterns } from '../game/bosses';
import { applyRegen, isInCombat, regenPerSecond } from '../game/regen';
import { BOSS_GATES, LOCATIONS, bossGateStatus, travelStatuses, walkStatus, deathRespawnLocation, hasCampfire, locationAt, locationById, lockedGateMessage, parseDefeatedBosses, parseReachedLocations, ENEMY_RESPAWN_MS, BOSS_RESPAWN_MS, respawnReady } from '../game/locations';
import type { BossGateDef, LocationDef, ProgressState } from '../game/locations';
import { createAnimMachine, jumpFrame, requestAnim, resolveAnim } from '../game/animation-state';
import type { AnimMachine, HeroAnimState } from '../game/animation-state';

const SAVE_KEY = 'in-the-shadows-step-a-v1';
const FONT = '"Jersey 10", sans-serif';
const WORLD_W = 15400;
const ZONE_KINDS = ['dulilk','shozi','dulzi','umzi','orudul','dultar','dulzigra','gradul','umilk','nashzi','nashilk','umketh','nashoru','umtar','umgra','nashvei','shotar','tarnash','veizi','shonash','veigra','nashgra','oruzi','shovei'] as const;
const ZONE_BOSSES = new Set(['dulzigra','gradul','umgra','nashvei','oruzi','shovei']);
const zoneAt = (x: number): { id: string; name: string; subtitle: string; tint: number; ground: number; stone: number; hazeAlpha: number; location: LocationDef } => {
  const location = locationAt(x);
  return { id: location.zone, name: location.name, subtitle: location.subtitle,
    tint: location.tint, ground: location.ground, stone: location.stone,
    hazeAlpha: location.hazeAlpha, location };
};
const BOTTOM_GAP = 90;
const CAMERA_LEAD = 0.36;
const EDGE_MARGIN = 16;
const EDGE_ARRIVAL = 48;
const MOB_STRIKE_MS = 300;
const MOB_SPACING = 34;
const HOVER_OFFSET = -34;
const HOVERING_KINDS: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['oruilk', 'shozi', 'umzi', 'nashilk', 'veizi']);

const ICONS = {
  sword: '<svg viewBox="0 0 24 24"><path d="M4 20l3-1 9-9 3-6-6 3-9 9-1 3zM3 17l4 4M14 4l6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  whirl: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 3v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  moon: '<svg viewBox="0 0 24 24"><path d="M20 15.5A8.5 8.5 0 1 1 8.5 4a7 7 0 0 0 11.5 11.5z" fill="currentColor"/></svg>',
  pickaxe: '<img src="assets/pickaxe.png" alt="" style="width:44px;height:44px;image-rendering:pixelated" />',
  talk: '<svg viewBox="0 0 24 24"><path d="M4 4h16v11H9l-5 5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="8.5" cy="9.5" r="1.4" fill="currentColor"/><circle cx="12.5" cy="9.5" r="1.4" fill="currentColor"/><circle cx="16.5" cy="9.5" r="1.4" fill="currentColor"/></svg>',
  jump: '<svg viewBox="0 0 24 24"><path d="M12 4l7 9h-4v7H9v-7H5z" fill="currentColor"/></svg>',
  left: '<svg viewBox="0 0 24 24"><path d="M16 4L7 12l9 8z" fill="currentColor"/></svg>',
  right: '<svg viewBox="0 0 24 24"><path d="M8 4l9 8-9 8z" fill="currentColor"/></svg>',
  auto: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 3v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  music: '<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="6" cy="18" r="3" fill="currentColor"/><circle cx="17" cy="16" r="3" fill="currentColor"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.4" fill="currentColor"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  map: '<svg viewBox="0 0 24 24"><path d="M4 5l5-2 6 2 5-2v16l-5 2-6-2-5 2zM9 3v16M15 5v16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  bag: '<svg viewBox="0 0 24 24"><path d="M6 9h12l-1 11H7zM9 9a3 3 0 0 1 6 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z" fill="currentColor"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M5 3h13a1 1 0 0 1 1 1v17H6a1 1 0 0 1-1-1zM5 17a2 2 0 0 1 2-2h12" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  coin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="currentColor"/><circle cx="12" cy="12" r="4.5" fill="none" stroke="#8a6420" stroke-width="2"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.3-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.7-9 9-9 9z" fill="currentColor"/></svg>',
  helmet: '<svg viewBox="0 0 24 24"><path d="M5 19v-6a7 7 0 0 1 14 0v6h-4v-5H9v5z" fill="currentColor"/></svg>',
  armor: '<svg viewBox="0 0 24 24"><path d="M8 3h8l3 5-3 2v11H8V10L5 8z" fill="currentColor"/></svg>',
  boots: '<svg viewBox="0 0 24 24"><path d="M6 3h6v10l7 4v4H6z" fill="currentColor"/></svg>',
  ring: '<svg viewBox="0 0 24 24"><circle cx="12" cy="15" r="6" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 2l3 4h-6z" fill="currentColor"/></svg>',
  amulet: '<svg viewBox="0 0 24 24"><path d="M5 3l7 8 7-8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 11l4 5-4 6-4-6z" fill="currentColor"/></svg>',
  crystal: '<svg viewBox="0 0 24 24"><path d="M12 2l6 7-6 13L6 9z" fill="currentColor"/></svg>',
  skull: '<svg viewBox="0 0 24 24"><path d="M12 2a8 8 0 0 1 8 8c0 3-2 5-4 6v4H8v-4C6 15 4 13 4 10a8 8 0 0 1 8-8z" fill="currentColor"/></svg>',
  leaf: '<svg viewBox="0 0 24 24"><path d="M20 4C10 4 4 10 4 20c10 0 16-6 16-16zM4 20C7 14 12 9 18 6" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  bow: '<svg viewBox="0 0 24 24"><path d="M7 2c6 5 6 15 0 20M7 2v20M7 12h11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  staff: '<svg viewBox="0 0 24 24"><circle cx="15" cy="5" r="3.4" fill="currentColor"/><path d="M13 8L5 22" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  shadowDash: '<svg viewBox="0 0 24 24"><path d="M2 7h9M1 12h10M2 17h9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M17 3l5 9-5 9-2-9z" fill="currentColor"/></svg>',
  pierce: '<svg viewBox="0 0 24 24"><path d="M2 12h17M15 6l7 6-7 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="8" cy="12" r="3.4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  flame: '<svg viewBox="0 0 24 24"><path d="M12 2c1 5-5 7-5 12a5.5 5.5 0 0 0 11 0c0-3-2-4.5-3.4-7C14 9 13 10.6 12 12c-.8-3 0-6 0-10z" fill="currentColor"/></svg>',
  fan: '<svg viewBox="0 0 24 24"><path d="M12 21L4 6M12 21V4M12 21l8-15" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M4 6l-1-4M12 4V1M20 6l1-4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  dance: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5L19 19M19 5l-3.5 3.5M8.5 15.5L5 19" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  rain: '<svg viewBox="0 0 24 24"><path d="M6 3v13M6 16l-3-3M6 16l3-3M12 2v15M12 17l-3-3M12 17l3-3M18 3v13M18 16l-3-3M18 16l3-3M3 22h18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  boomArrow: '<svg viewBox="0 0 24 24"><path d="M2 19L15 6M11 5l5-1-1 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M18 13l4-1-3 3 3 2-4 1 1 4-3-3-2 3-1-4-4 1 3-3-3-2 4-1-1-4 3 3z" fill="currentColor" transform="translate(-3 1) scale(.8)"/></svg>',
  frost: '<svg viewBox="0 0 24 24"><path d="M12 2v20M3.5 7l17 10M20.5 7l-17 10M12 2l-3 3M12 2l3 3M12 22l-3-3M12 22l3-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  starfall: '<svg viewBox="0 0 24 24"><path d="M14 3l2 4.5L21 8l-3.6 3.4.9 5L14 14l-4.3 2.4.9-5L7 8l5-.5z" fill="currentColor"/><path d="M6 15l-3 6M11 17l-2 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
} as const;

interface Enemy {
  kind: EnemyKind; name: string; level: number; speed: number; height: number;
  attackRange: number; attackCooldownMs: number; drop: string; behaviour: MobBehaviour;
  fuseAt: number; splitChild: boolean; scale: number; slowUntil: number; xp: number;
  bossMode: string; bossModeAt: number; phase2: boolean; chargeDir: number; chargeHit: boolean; lanternAt: number; chopHit: number;
  homeX: number; x: number; hp: number; maxHp: number;
  damage: number; gold: number; attackAt: number; respawnAt: number; alive: boolean;
  marks: number; markUntil: number; frozenUntil: number; strikeAt: number; staggerUntil: number; iceBlock: Phaser.GameObjects.Sprite | null; markPips: Phaser.GameObjects.Image[];
  node: Phaser.GameObjects.Container; sprite: Phaser.GameObjects.Sprite; hpBar: Phaser.GameObjects.Graphics;
}
interface Ore { x: number; hp: number; maxHp: number; respawnAt: number; shakeUntil: number; node: Phaser.GameObjects.Image; crack: Phaser.GameObjects.Graphics; }
interface Npc { x: number; name: string; line: string; node: Phaser.GameObjects.Container; bang: Phaser.GameObjects.Text; }
interface InteractPoint { x: number; target: string; node: Phaser.GameObjects.Container; bang: Phaser.GameObjects.Text; done: boolean; line: string }

// Stone tiers: [fromX, toX, topOffset] — negative is higher. Village flat at left.
const TIERS: readonly (readonly [number, number, number])[] = [
  [0, 980, 0], [980, 1220, -38], [1220, 1480, -76], [1480, 1760, -38],
  [1760, 2140, 0], [2140, 2400, -44], [2400, 2680, -88], [2680, 2980, -44], [2980, 4600, 0],
  [4600, 5400, 0], [5400, 5660, -38], [5660, 5920, -76], [5920, 8200, 0],
  [8200, 9000, 0], [9000, 9260, -34], [9260, 9520, -68], [9520, 11800, 0],
  [11800, 12600, 0], [12600, 12860, -38], [12860, 13120, -76], [13120, WORLD_W, 0],
];
const groundAt = (x: number): number => {
  for (const [from, to, top] of TIERS) if (x >= from && x < to) return top;
  return 0;
};

export class StepAScene extends Phaser.Scene {
  private state: StepAState = parseStepAState(null);
  private oreCount = 0;
  private hp = 150;
  private heroX = 430;
  private heroY = 0;
  private vy = 0;
  private grounded = true;
  private facing = 1;
  private camX = 0;
  private camLead = CAMERA_LEAD;
  private groundScreenY = 540;
  private auto = false;
  private attackAt = 0;
  private readonly skillAt = [0, 0, 0];
  private readonly skillCdTotal = [1, 1, 1];
  private readonly held = new Set<string>();
  private readonly heldPointers = new Map<number, string>();
  private lastMoveDir = 0;
  private readonly animMachine: AnimMachine = createAnimMachine();
  private defeatedBosses: string[] = [];
  private visitedSecrets: string[] = [];
  private locationId = '';
  private appliedLocationId = '';
  private transitioning = false;
  private transitionNode: HTMLDivElement | null = null;
  private locBannerNode: HTMLDivElement | null = null;
  private locBannerTimer = 0;
  private tabletNodes: { location: LocationDef; node: Phaser.GameObjects.Container; glow: Phaser.GameObjects.Graphics }[] = [];
  private gateNodes: { gate: BossGateDef; node: Phaser.GameObjects.Container; label: Phaser.GameObjects.Text }[] = [];
  private campfireNodes: { location: LocationDef; node: Phaser.GameObjects.Container; flame: Phaser.GameObjects.Graphics }[] = [];
  private secretNodes: { location: LocationDef; node: Phaser.GameObjects.Container }[] = [];
  private questStage = 0;
  private questKills = 0;
  private questProgress = 0;
  private questOre = 0;
  private sapCount = 0;
  private questItems: Record<string, number> = {};
  private inspectedHouses: number[] = [];
  private foundLanterns: number[] = [];
  private pendingClaims: string[] = [];
  private claimedQuests: string[] = [];
  private hasWeapon = false;
  private elixirCount = 0;
  private waitingItems: string[] = [];
  private heroKind: HeroKind = 'assassin';
  private hero!: Phaser.GameObjects.Container;
  private heroSprite!: Phaser.GameObjects.Sprite;
  private fx!: SkillFxLayer;
  private floatLayer!: Phaser.GameObjects.Container;
  private edgeGfx!: Phaser.GameObjects.Graphics;
  private edgeSigns: { location: LocationDef; node: Phaser.GameObjects.Text }[] = [];
  private reachedLocations: string[] = [];
  private vanishUntil = 0;
  private worldGfx!: Phaser.GameObjects.Graphics;
  private readonly layers: { sprite: Phaser.GameObjects.TileSprite; factor: number; zone: string; sourceHeight: number; baseAlpha: number }[] = [];
  private readonly enemies: Enemy[] = [];
  private readonly ores: Ore[] = [];
  private readonly npcs: Npc[] = [];
  private readonly houses: { node: Phaser.GameObjects.Image; x: number }[] = [];
  private readonly interacts: InteractPoint[] = [];
  private skyBackdrop: Phaser.GameObjects.Image | null = null;
  private darkRect: Phaser.GameObjects.Rectangle | null = null;
  private eyesGfx: Phaser.GameObjects.Graphics | null = null;
  private skyDecor: Phaser.GameObjects.Graphics | null = null;
  private horizonHaze: Phaser.GameObjects.Graphics | null = null;
  private dialogueDone: (() => void) | null = null;
  private skillCastUntil = 0;
  private comboStep = 0;
  private chargeStart = 0;
  private chargePointer = -1;
  private veiziStealAt = 0;
  private comboAt = -100000;
  private invulnUntil = 0;
  private mineUntil = 0;
  private pickaxe!: Phaser.GameObjects.Image;
  private overlay: HTMLDivElement | null = null;
  private hpFill: HTMLDivElement | null = null;
  private hpText: HTMLSpanElement | null = null;
  private hpRegenText: HTMLSpanElement | null = null;
  private lastCombatAt = -100000;
  private xpFill: HTMLDivElement | null = null;
  private levelBadge: HTMLSpanElement | null = null;
  private goldText: HTMLSpanElement | null = null;
  private questText: HTMLSpanElement | null = null;
  private questBar: HTMLButtonElement | null = null;
  private questBadge: HTMLSpanElement | null = null;
  private toastNode: HTMLDivElement | null = null;
  private rewardNode: HTMLDivElement | null = null;
  private rewardTimer = 0;
  private toastTimer = 0;
  private actionBtn: HTMLButtonElement | null = null;
  private autoBtn: HTMLButtonElement | null = null;
  private musicBtn: HTMLButtonElement | null = null;
  private elixirBtn: HTMLButtonElement | null = null;
  private autoClaimAt = 0;
  private autoElixirAt = 0;
  private autoInteractAt = 0;
  private gateToastAt = 0;
  private sheet: HTMLDivElement | null = null;
  private sheetBody: HTMLDivElement | null = null;
  private readonly skillBtns: HTMLButtonElement[] = [];
  private readonly floatPool: Phaser.GameObjects.Text[] = [];
  private readonly keys = new Set<string>();
  private panelTab = '';
  private selectedBag = 'pickaxe';
  private selectedTalent = 0;
  private talentRanks: number[] = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  private weaponEquipped = true;
  private gear: GearState = parseGearState(null, { hasWeapon: false, weaponEquipped: true, hasHood: false });
  private selectedSlot: GearSlotId = 'weapon';
  private doneInteracts: string[] = [];
  private zoneId = '';
  private heroSlowUntil = 0;
  private lastLevelBanner: { title: string; lines: string[] } | null = null;

  constructor() { super('step-a'); }

  preload(): void {
    trackSceneLoading(this);
    loadHero(this);
    for (const key of ['town-bearded-idle', 'town-woman-idle']) {
      if (this.textures.exists(key)) continue;
      const sheet = sheetByKey(key);
      this.load.spritesheet(key, encodeURI(sheet.file), { frameWidth: sheet.frameWidth, frameHeight: sheet.frameHeight });
    }
    for (const name of ['taroth', 'orume', 'ilme']) for (const row of ['idle', 'run', 'attack']) {
      const key = `${name}-${row}`;
      if (!this.textures.exists(key)) this.load.spritesheet(key, `assets/stage1/${name}_${row}.png`, { frameWidth: 112, frameHeight: 72 });
    }
    for (const name of ['shoilk', 'kethilk', 'oruilk', 'kethum', 'kethzi', 'kethgra']) for (const row of ['idle', 'run', 'attack']) {
      const key = `${name}-${row}`;
      if (!this.textures.exists(key)) this.load.spritesheet(key, `assets/stage1/${name}_${row}.png`, { frameWidth: 112, frameHeight: 96 });
    }
    for (const row of ['idle', 'run', 'attack']) {
      const key = `kethtar-${row}`;
      if (!this.textures.exists(key)) this.load.spritesheet(key, `assets/stage1/kethtar_${row}.png`, { frameWidth: 144, frameHeight: 112 });
    }
    for (const row of ['idle', 'run', 'attack']) {
      const key = `orunash-${row}`;
      if (!this.textures.exists(key)) this.load.spritesheet(key, `assets/stage1/orunash_${row}.png`, { frameWidth: 224, frameHeight: 168 });
    }
    for (const row of ['hurt', 'run', 'death']) {
      const key = `orunash2-${row}`;
      if (!this.textures.exists(key)) this.load.spritesheet(key, `assets/stage1/orunash2_${row}.png`, { frameWidth: 224, frameHeight: 168 });
    }
    for (const name of ZONE_KINDS) for (const row of ['idle', 'run', 'attack']) {
      const key = `${name}-${row}`;
      const boss = ZONE_BOSSES.has(name);
      if (!this.textures.exists(key)) this.load.spritesheet(key, `assets/zones/${name}_${row}.png`, { frameWidth: boss ? 192 : 112, frameHeight: boss ? 160 : 96 });
    }
    for (const spec of availableSkillSprites()) {
      if (!this.textures.exists(spec.key)) this.load.spritesheet(spec.key, spec.file, { frameWidth: spec.frameWidth, frameHeight: spec.frameHeight });
    }
    loadSkillFx(this);
    if (!this.textures.exists('lantern')) this.load.image('lantern', 'assets/stage1/lantern.png');
    if (!this.textures.exists('orutar-sky')) this.load.image('orutar-sky', 'assets/orutar-sky-faded.webp');
    if (!this.textures.exists('pickaxe')) this.load.image('pickaxe', 'assets/pickaxe.png');
    if (!this.textures.exists('ore-sheet')) this.load.spritesheet('ore-sheet', 'assets/overworld/Ores.png', { frameWidth: 32, frameHeight: 32 });
    for (const key of ['bg-sunset-forest-layer1', 'bg-sunset-forest-layer3', 'bg-sunset-forest-layer4', 'bg-sunset-forest-layer5', 'bg-sunset-forest-layer6', 'town-houses', 'bg-cave-back', 'bg-cave-mid', 'bg-cave-front', 'dark-forest-main', 'dark-forest-trees-3', 'dark-forest-trees-1', 'bg-cemetery-background', 'bg-cemetery-mountains', 'bg-cemetery-graveyard']) {
      if (!this.textures.exists(key)) this.load.image(key, encodeURI(imageByKey(key).file));
    }
  }

  create(): void {
    hideLoading();
    setMood('zone');
    this.state = parseStepAState(window.localStorage.getItem(SAVE_KEY));
    this.oreCount = Number(window.localStorage.getItem(`${SAVE_KEY}-ore`) ?? 0) || 0;
    this.hp = this.heroMaxHp();
    this.heroX = 180; this.heroY = 0; const savedQuest = migrateQuestSave(Number(window.localStorage.getItem(`${SAVE_KEY}-quest`) ?? 0) || 0, Number(window.localStorage.getItem(`${SAVE_KEY}-qkills`) ?? 0) || 0, window.localStorage.getItem(`${SAVE_KEY}-qclaimed`), window.localStorage.getItem(`${SAVE_KEY}-qpending`), Number(window.localStorage.getItem(`${SAVE_KEY}-qv`) ?? 1) || 1, window.localStorage.getItem(`${SAVE_KEY}-qprogress`)); this.questStage = savedQuest.stage; this.questProgress = savedQuest.progress; this.questKills = savedQuest.progress; this.claimedQuests = savedQuest.claimed; this.pendingClaims = savedQuest.pending; this.hasWeapon = window.localStorage.getItem(`${SAVE_KEY}-has-weapon`) === '1' || this.questStage > 2; try { const items = JSON.parse(window.localStorage.getItem(`${SAVE_KEY}-qitems`) ?? '{}') as { elixir?: unknown; waiting?: unknown; sap?: unknown; extra?: unknown; houses?: unknown; lanterns?: unknown }; this.elixirCount = Math.max(0, Number(items.elixir) || 0); this.sapCount = Math.max(0, Number(items.sap) || 0); this.waitingItems = Array.isArray(items.waiting) ? items.waiting.filter((v): v is string => typeof v === 'string') : []; this.inspectedHouses = Array.isArray(items.houses) ? items.houses.filter((v): v is number => typeof v === 'number') : []; this.foundLanterns = Array.isArray(items.lanterns) ? items.lanterns.filter((v): v is number => typeof v === 'number') : []; this.doneInteracts = Array.isArray((items as {done?:unknown}).done) ? ((items as {done:unknown[]}).done.filter((v): v is string => typeof v === 'string')) : []; this.questItems = {}; if (items.extra && typeof items.extra === 'object') for (const [k, v] of Object.entries(items.extra as Record<string, unknown>)) this.questItems[k] = Math.max(0, Number(v) || 0); } catch { this.elixirCount = 0; this.sapCount = 0; this.waitingItems = []; this.questItems = {}; this.inspectedHouses = []; this.foundLanterns = []; } this.vy = 0; this.auto = loadSession(240).player.autoMode === true;
    this.defeatedBosses = parseDefeatedBosses(window.localStorage.getItem(`${SAVE_KEY}-bosses`), this.questStage);
    try { const v: unknown = JSON.parse(window.localStorage.getItem(`${SAVE_KEY}-secrets`) ?? '[]'); this.visitedSecrets = Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []; } catch { this.visitedSecrets = []; }
    this.reachedLocations = parseReachedLocations(window.localStorage.getItem(`${SAVE_KEY}-reached`));
    this.locationId = ''; this.transitioning = false; this.skillCastUntil = 0; this.vanishUntil = 0; this.invulnUntil = 0; this.mineUntil = 0; this.attackAt = 0; this.skillAt.fill(0);
    this.hitstopUntil = 0; this.setPace(1);
    Object.assign(this.animMachine, createAnimMachine());
    this.held.clear(); this.keys.clear();
    this.enemies.length = 0; this.ores.length = 0; this.npcs.length = 0;
    this.layers.length = 0; this.houses.length = 0; this.interacts.length = 0; this.skillBtns.length = 0; this.floatPool.length = 0; this.tabletNodes = []; this.gateNodes = []; this.campfireNodes = []; this.secretNodes = []; this.heldPointers.clear();
    this.heroKind = loadSession(240).player.heroClass;
    this.talentRanks = parseTalentRanks(window.localStorage.getItem(`${SAVE_KEY}-talents-${this.heroKind}`) ?? window.localStorage.getItem(`${SAVE_KEY}-talents`));
    this.weaponEquipped = window.localStorage.getItem(`${SAVE_KEY}-weapon`) !== 'off';
    // Gear save; first run migrates Dulkan's quest weapon + woodcutters' hood.
    const gearRaw = window.localStorage.getItem(`${SAVE_KEY}-gear`);
    this.gear = parseGearState(gearRaw, {
      hasWeapon: this.hasWeapon,
      weaponEquipped: this.weaponEquipped,
      hasHood: (this.questItems['hood'] ?? 0) > 0,
    });
    if (!gearRaw && (this.questItems['hood'] ?? 0) > 0) delete this.questItems['hood']; // now worn as gear
    this.hp = this.heroMaxHp();
    this.panelTab = '';
    this.makeAnims();
    this.makeStage1Anims();
    makeSkillFxAnims(this);
    this.buildWorld();
    this.buildHero();
    this.buildUi();
    this.prewarmFloatPool();
    this.layout();
    this.scale.on('resize', this.layout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.layout, this);
      window.clearTimeout(this.toastTimer);
      window.clearTimeout(this.rewardTimer);
      this.overlay?.remove();
      this.overlay = null;
    });
    this.refreshUi();
    this.save(); // persist any repaired claimable rewards at once
  }

  private makeAnims(): void {
    makeHeroAnims(this);
    for (const key of ['town-bearded-idle', 'town-woman-idle']) {
      const sheet = sheetByKey(key);
      const columns = Math.floor(sheet.sheetWidth / sheet.frameWidth);
      for (const animation of sheet.animations) {
        const animKey = `${key}-${animation.name}`;
        if (this.anims.exists(animKey)) continue;
        const start = animation.row * columns;
        this.anims.create({ key: animKey, frames: this.anims.generateFrameNumbers(key, { start, end: start + animation.frames - 1 }), frameRate: animation.fps, repeat: animation.name === 'idle' || animation.name === 'run' ? -1 : 0 });
      }
    }
  }

  private makeStage1Anims(): void {
    for (const name of ['shoilk', 'kethilk', 'oruilk', 'kethum', 'kethzi', 'kethgra', 'taroth', 'orume', 'ilme']) for (const row of ['idle', 'run', 'attack']) {
      const key = `${name}-${row}`;
      if (!this.anims.exists(key)) this.anims.create({ key, frames: this.anims.generateFrameNumbers(key, { start: 0, end: 5 }), frameRate: row === 'idle' ? 6 : row === 'run' ? 12 : 16, repeat: row === 'attack' ? 0 : -1 });
    }
    for (const name of ZONE_KINDS) for (const row of ['idle', 'run', 'attack']) {
      const key = `${name}-${row}`;
      if (!this.anims.exists(key)) this.anims.create({ key, frames: this.anims.generateFrameNumbers(key, { start: 0, end: 5 }), frameRate: row === 'idle' ? 6 : row === 'run' ? 11 : 14, repeat: row === 'attack' ? 0 : -1 });
    }
    for (const key of ['kethtar-idle', 'kethtar-run', 'kethtar-attack', 'orunash-idle', 'orunash-run', 'orunash-attack', 'orunash2-hurt', 'orunash2-run', 'orunash2-death']) {
      if (this.anims.exists(key)) continue;
      const once = key.endsWith('attack') || key.endsWith('hurt') || key.endsWith('death');
      this.anims.create({ key, frames: this.anims.generateFrameNumbers(key, { start: 0, end: 5 }), frameRate: key.endsWith('idle') ? 6 : key.endsWith('death') ? 7 : key.endsWith('run') ? 11 : 13, repeat: once ? 0 : -1 });
    }
  }
  private fadedLayerKey(key: string): string {
    const fadedKey = `${key}-fade`;
    if (this.textures.exists(fadedKey)) return fadedKey;
    const source = this.textures.get(key).getSourceImage() as HTMLImageElement | HTMLCanvasElement;
    const width = source.width;
    const height = source.height;
    const texture = this.textures.createCanvas(fadedKey, width, height);
    if (!texture) return key;
    const ctx = texture.getContext();
    ctx.drawImage(source, 0, 0);
    ctx.globalCompositeOperation = 'destination-in';
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, 'rgba(0,0,0,0)');
    gradient.addColorStop(0.32, 'rgba(0,0,0,0.45)');
    gradient.addColorStop(0.62, 'rgba(0,0,0,1)');
    gradient.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    texture.refresh();
    return fadedKey;
  }
  private buildWorld(): void {
    const sky = this.add.graphics().setDepth(0).setScrollFactor(0);
    sky.fillGradientStyle(0x4a3555, 0x7a4a4a, 0xf0b95e, 0xe08a3c, 1);
    sky.fillRect(0, 0, 4000, 2000);
    this.skyBackdrop = this.add.image(0, 0, 'orutar-sky').setOrigin(0, 0).setDepth(0.5).setAlpha(0.38).setTint(0xc9a37a);
    this.skyDecor = this.add.graphics().setDepth(0.6).setScrollFactor(0);
    const layerDefs = [
      { key: 'bg-sunset-forest-layer3', factor: 0.12, alpha: 0.55, zone: 'shoketh', sourceHeight: 180, fade: true },
      { key: 'bg-sunset-forest-layer4', factor: 0.3, alpha: 0.75, zone: 'shoketh', sourceHeight: 180, fade: true },
      { key: 'bg-sunset-forest-layer5', factor: 0.52, alpha: 0.9, zone: 'shoketh', sourceHeight: 180, fade: true },
      { key: 'bg-sunset-forest-layer6', factor: 0.78, alpha: 1, zone: 'shoketh', sourceHeight: 180, fade: true },
      { key: 'bg-cave-back', factor: 0.1, alpha: 0.95, zone: 'umdul', sourceHeight: 250, fade: false },
      { key: 'bg-cave-mid', factor: 0.38, alpha: 0.95, zone: 'umdul', sourceHeight: 250, fade: false },
      { key: 'bg-cave-front', factor: 0.68, alpha: 1, zone: 'umdul', sourceHeight: 250, fade: false },
      { key: 'dark-forest-main', factor: 0.1, alpha: 0.9, zone: 'nashum', sourceHeight: 576, fade: false },
      { key: 'dark-forest-trees-3', factor: 0.42, alpha: 0.95, zone: 'nashum', sourceHeight: 288, fade: true },
      { key: 'dark-forest-trees-1', factor: 0.74, alpha: 1, zone: 'nashum', sourceHeight: 288, fade: true },
      { key: 'bg-cemetery-background', factor: 0.1, alpha: 0.95, zone: 'veinash', sourceHeight: 224, fade: false },
      { key: 'bg-cemetery-mountains', factor: 0.36, alpha: 0.9, zone: 'veinash', sourceHeight: 179, fade: true },
      { key: 'bg-cemetery-graveyard', factor: 0.72, alpha: 1, zone: 'veinash', sourceHeight: 123, fade: true },
    ] as const;
    layerDefs.forEach((def, index) => {
      const sprite = this.add.tileSprite(0, 0, 640, def.sourceHeight, def.fade ? this.fadedLayerKey(def.key) : def.key)
        .setOrigin(0, 0).setDepth(1 + (index % 4) * 0.2).setAlpha(0);
      this.layers.push({ sprite, factor: def.factor, zone: def.zone, sourceHeight: def.sourceHeight, baseAlpha: def.alpha });
    });
    this.horizonHaze = this.add.graphics().setDepth(2.2).setScrollFactor(0);
    // Village houses (one strip image, placed twice at different crops via scale/flip)
    for (const [x, flip] of [[280, false], [620, true], [940, false]] as const) {
      const node = this.add.image(0, 0, 'town-houses').setOrigin(0.5, 1).setDepth(3)
        .setScale(0.5).setFlipX(flip).setTint(0x6b4a3a);
      this.houses.push({ node, x });
    }
    this.worldGfx = this.add.graphics().setDepth(5);
    for (const npc of NPCS) this.makeNpc(npc.x, npc.name, DIALOGUES[npc.name]?.[0] ?? '', npc.sheet);
    const houseLines = ['Lova dar šilta. Ant stalo dvi lėkštės — viena neliesta.', 'Ant sienos vardai, pusė jų išblukę kaip dūmai.', 'Vaiko žaislas prie durų. Namuose nieko nėra jau metus.'];
    [240, 600, 920].forEach((x, i) => this.makeInteract(x, 'namas', houseLines[i] ?? '', this.inspectedHouses.includes(x), false));
    const lanternLines = ['Medkirčio žibintas. Viduje pelenai, šalia — šešėlio pėdsakai.', 'Antras žibintas kabo ant šakos. Kažkas jį pakabino jau be rankų.', 'Trečias žibintas dar šiltas. Medkirčiai čia buvo. Nebėra.'];
    [1520, 2320, 3180].forEach((x, i) => this.makeInteract(x, 'žibintas', lanternLines[i] ?? '', this.foundLanterns.includes(x), true));
    const zoneObjects: readonly (readonly [string, number, string])[] = [
      ...[4950,5450,5950,6450,6950,7350].map((x): readonly [string,number,string] => ['kristalas', x, 'Kristalas pulsuoja kibirkšties ritmu.']),
      ...[5600,6400,7200].map((x): readonly [string,number,string] => ['keltuvas', x, 'Keltuvas girgžda ir kyla. Apačioje kažkas šnabžda.']),
      ...[6000,6600,7200,7800].map((x): readonly [string,number,string] => ['sklende', x, 'Sklendė atsidaro. Vanduo traukiasi į tamsą.']),
      ...[8600,9600,10600].map((x): readonly [string,number,string] => ['tiltas', x, 'Tiltas vėl laiko. Pelkė po juo tyli.']),
      ...[8800,9600,10400,11200].map((x): readonly [string,number,string] => ['giesmės dalis', x, 'Giesmės dalis: vardas, kurio nebegirdi niekas.']),
      ['varpo-liezuvis', 10850, 'Varpo liežuvis sunkus ir šaltas.'],
      ['keliones-plokste', 12960, 'Kelionės plokštė atsiliepia. Veinash atrodo kaip Orutar be žmonių.'],
      ...[12400,13200,14000,14380].map((x): readonly [string,number,string] => ['prisiminimas', x, 'Prisiminimas: Ilme serga, tu stovi prie Lempos, sandoris, tamsa.']),
      ...[12600,13000,13400,13800,14200].map((x): readonly [string,number,string] => ['fakelas', x, 'Fakelas dega. Oruzi negali jo praryti.']),
      ...[12800,13600,14400].map((x): readonly [string,number,string] => ['sargo-zenklas', x, 'Sargo ženklas tinka tavo delnui.']),
      ['pabaiga', 15230, 'A: atsiimi vardą. Lempa silpna, Ilme išnyksta.'],
      ['pabaiga', 15330, 'B: atiduodi vardą Lempai. Miestas išgelbėtas, tavęs niekas neprisimena. Taroth vėl klausia tavo vardo.'],
    ];
    for (const [target, x, line] of zoneObjects) this.makeInteract(x, target, line, this.doneInteracts.includes(`${target}:${x}`), false);
    for (const [kind, x] of ALL_MOB_PLACEMENTS) this.makeEnemy(kind, x);
    // End of Shoketh: mini-boss Kethtar, then boss Orunash in his clearing
    this.makeEnemy('kethtar', BOSS_STATS.kethtar.homeX);
    this.makeEnemy('orunash', BOSS_STATS.orunash.homeX);
    this.darkRect = this.add.rectangle(0, 0, 4000, 2000, 0x020208, 0).setOrigin(0, 0).setDepth(24).setScrollFactor(0);
    this.eyesGfx = this.add.graphics().setDepth(25).setScrollFactor(0);
    for (const x of [1080, 1550, 2010, 2480, 2900, 3300, 5000, 6100, 7200, 8700, 9900, 11100, 12300, 13500, 14700]) {
      const node = this.add.image(0, 0, 'ore-sheet', 5).setOrigin(0.5, 1).setDepth(6).setScale(1.5);
      const crack = this.add.graphics().setDepth(7);
      this.ores.push({ x, hp: 3, maxHp: 3, respawnAt: 0, shakeUntil: 0, node, crack });
    }
    this.buildLocationProps();
    this.fx = new SkillFxLayer(this);
    this.floatLayer = this.add.container(0, 0).setDepth(30);
    this.edgeGfx = this.add.graphics().setDepth(28);
    this.buildEdgeSigns();
  }

  private buildEdgeSigns(): void {
    this.edgeSigns = LOCATIONS.slice(1).map((location) => {
      const node = this.add.text(0, 0, '', { fontFamily: FONT, fontSize: '15px', color: '#F2BF4C', align: 'right' })
        .setOrigin(1, 1).setStroke('#17100c', 4).setDepth(9);
      return { location, node };
    });
  }


  private progress(): ProgressState {
    return { questStage: this.questStage, level: this.state.level, defeatedBosses: this.defeatedBosses };
  }

  /** Stone travel tablets, boss gates, the single Orutar campfire, secret
   *  markers. Pixel-stepped stone/flame shapes only — characters stay
   *  generated sprites. No campfires outside starting Orutar. */
  private buildLocationProps(): void {
    for (const location of LOCATIONS) {
      // Travel tablet: stepped stone slab with glowing rune pixels.
      const glow = this.add.graphics();
      const tablet = this.add.container(0, 0).setDepth(7);
      const stone = this.add.graphics();
      stone.fillStyle(0x2b2b33, 1); stone.fillRect(-17, -78, 34, 78);
      stone.fillStyle(0x3d3d48, 1); stone.fillRect(-13, -74, 26, 70);
      stone.fillStyle(0x23232b, 1); stone.fillRect(-21, -8, 42, 8);
      stone.fillStyle(0x17171e, 1);
      for (let i = 0; i < 5; i += 1) stone.fillRect(-9, -66 + i * 13, 18 - (i % 2) * 6, 3);
      const label = this.add.text(0, -92, 'Kelionės plokštė', { fontFamily: FONT, fontSize: '14px', color: '#F2BF4C' })
        .setOrigin(0.5, 1).setStroke('#17100c', 4);
      tablet.add([glow, stone, label]);
      this.tabletNodes.push({ location, node: tablet, glow });
      // The one campfire: starting Orutar only.
      if (hasCampfire(location)) {
        const flame = this.add.graphics();
        const fire = this.add.container(0, 0).setDepth(7);
        const logs = this.add.graphics();
        logs.fillStyle(0x3a2a1c, 1); logs.fillRect(-16, -6, 32, 6); logs.fillRect(-12, -11, 24, 5);
        logs.fillStyle(0x55555f, 1); logs.fillRect(-20, -4, 7, 5); logs.fillRect(13, -4, 7, 5);
        fire.add([logs, flame]);
        this.campfireNodes.push({ location, node: fire, flame });
      }
      // Secret place marker: faint rune stones.
      const secret = this.add.container(0, 0).setDepth(6);
      const runes = this.add.graphics();
      runes.fillStyle(0x3d3d48, 1); runes.fillRect(-12, -22, 9, 22); runes.fillRect(4, -15, 8, 15);
      runes.fillStyle(0xf2bf4c, 0.9); runes.fillRect(-9, -17, 3, 3); runes.fillRect(6, -11, 3, 3);
      secret.add(runes);
      this.secretNodes.push({ location, node: secret });
    }
    for (const gate of BOSS_GATES) {
      const node = this.add.container(0, 0).setDepth(8);
      const g = this.add.graphics();
      g.fillStyle(0x23232b, 1); g.fillRect(-8, -132, 16, 132); g.fillRect(-30, -140, 60, 14);
      g.fillStyle(0x3d3d48, 1); g.fillRect(-5, -128, 10, 124);
      const label = this.add.text(0, -150, gate.name, { fontFamily: FONT, fontSize: '16px', color: '#F2BF4C' })
        .setOrigin(0.5, 1).setStroke('#17100c', 4);
      node.add([g, label]);
      this.gateNodes.push({ gate, node, label });
    }
  }

  private nearestGate(): BossGateDef | null {
    return BOSS_GATES.find((gate) => Math.abs(gate.gateX - this.heroX) < 80) ?? null;
  }
  private nearestCampfire(): LocationDef | null {
    return LOCATIONS.find((location) => hasCampfire(location)
      && location.campfireX !== null && Math.abs(location.campfireX - this.heroX) < 70) ?? null;
  }
  private nearestSecret(): LocationDef | null {
    return LOCATIONS.find((location) => !this.visitedSecrets.includes(location.id) && Math.abs(location.secretX - this.heroX) < 70) ?? null;
  }

  /** Location select (travel tablet + map share it). Locked rows are dark,
   *  show a lock and the concrete missing requirements; no bypass. */
  private renderLocationSelect(title: string): void {
    if (!this.sheetBody) return;
    const current = locationAt(this.heroX);
    const rows = travelStatuses(this.progress(), this.reachedLocations).map((status) => {
      const { location } = status;
      const here = location.id === current.id;
      const desc = status.unlocked
        ? `${location.zoneName} · ${location.subtitle}${location.enemies.length ? ` · ${location.enemies.join(', ')}` : ''}`
        : `Dar neįvykdyta: ${status.missing.join('; ')}`;
      return `<div class="pn-selected pn-quest-row pn-loc-row${status.unlocked ? '' : ' locked'}${here ? ' current' : ''}">`
        + `<span class="pn-sel-text"><b>${location.name}${here ? ' · čia esi' : ''}</b><small>${desc}</small></span>`
        + (status.unlocked && !here ? `<button type="button" class="pn-btn" data-travel-loc="${location.id}">Keliauti</button>` : '')
        + (status.unlocked ? '' : `<span class="pn-loc-lock">${ICONS.lock}</span>`)
        + '</div>';
    }).join('');
    this.sheetBody.innerHTML = `<div class="pn-title-row"><h2>${title}</h2><span class="pn-count-box">${current.name}</span></div>`
      + rows + '<p class="pn-map-hint">Nubėk iki lokacijos galo — kita atsivers pati. Žemėlapis tik greitai kelionei į jau atrakintas vietas.</p>';
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-travel-loc]').forEach((button) =>
      button.addEventListener('click', () => this.travelTo(button.dataset['travelLoc'] ?? '')));
  }

  private travelTo(id: string): void {
    const location = locationById(id);
    if (!location || this.transitioning) return;
    const status = travelStatuses(this.progress(), this.reachedLocations).find((entry) => entry.location.id === id);
    if (!status?.unlocked) {
      this.toast(status ? `Dar neįvykdyta: ${status.missing.join('; ')}` : 'Užrakinta');
      return;
    }
    this.closePanel();
    this.transitioning = true;
    this.held.clear(); this.heldPointers.clear(); this.keys.clear(); this.chargeStart = 0;
    sfx('door');
    this.transitionNode?.classList.add('on');
    window.setTimeout(() => {
      this.heroX = location.spawnX;
      this.heroY = groundAt(this.heroX);
      this.vy = 0; this.grounded = true; this.facing = 1;
      this.locationId = '';
      this.positionWorld();
      this.save(); this.refreshUi();
      this.showLocationBanner(location);
      window.setTimeout(() => {
        this.transitionNode?.classList.remove('on');
        this.transitioning = false;
      }, 340);
    }, 340);
  }

  private crossEdge(from: LocationDef, direction: 1 | -1): void {
    const target = LOCATIONS[LOCATIONS.indexOf(from) + direction];
    if (!target || this.transitioning) return;
    if (direction > 0) {
      const status = walkStatus(target, this.progress());
      if (!status.open) {
        if (this.time.now >= this.gateToastAt) {
          this.gateToastAt = this.time.now + 3000;
          this.toast(`${target.name}: ${status.reason}`);
        }
        return;
      }
    }
    const firstTime = !this.reachedLocations.includes(target.id);
    if (firstTime) this.reachedLocations.push(target.id);
    this.transitioning = true;
    this.chargeStart = 0;
    sfx('door');
    this.transitionNode?.classList.add('on');
    window.setTimeout(() => {
      this.heroX = direction > 0 ? target.fromX + EDGE_ARRIVAL : target.toX - EDGE_ARRIVAL;
      this.heroY = groundAt(this.heroX);
      this.vy = 0; this.grounded = true; this.facing = direction;
      this.locationId = target.id;
      this.positionWorld();
      this.save(); this.refreshUi();
      this.showLocationBanner(target);
      window.setTimeout(() => {
        this.transitionNode?.classList.remove('on');
        this.transitioning = false;
      }, 160);
    }, 240);
  }

  private showLocationBanner(location: LocationDef): void {
    if (!this.locBannerNode) return;
    this.locBannerNode.innerHTML = `${location.name}<small>${location.zoneName} · ${location.subtitle}</small>`;
    this.locBannerNode.classList.add('visible');
    window.clearTimeout(this.locBannerTimer);
    this.locBannerTimer = window.setTimeout(() => this.locBannerNode?.classList.remove('visible'), 2400);
  }

  private makeNpc(x: number, name: string, line: string, sheet: string): void {
    const shadow = this.add.ellipse(0, 2, 34, 8, 0x000000, 0.4);
    const stage1 = ['taroth', 'orume', 'ilme'].includes(sheet);
    const sprite = this.add.sprite(0, 0, stage1 ? `${sheet}-idle` : sheet).setOrigin(stage1 ? 48 / 112 : 0.5, stage1 ? 66 / 72 : 1).setScale(stage1 ? 1 : 1.35);
    sprite.play(stage1 ? `${sheet}-idle` : `${sheet}-idle`, true);
    const label = this.add.text(0, -72, name, { fontFamily: FONT, fontSize: '15px', color: '#F3E6C8' })
      .setOrigin(0.5, 1).setStroke('#17100c', 4);
    const bang = this.add.text(0, -92, '!', { fontFamily: FONT, fontSize: '22px', color: '#F2BF4C' })
      .setOrigin(0.5, 1).setStroke('#17100c', 4);
    const node = this.add.container(0, 0).setDepth(8);
    node.add([shadow, sprite, label, bang]);
    this.tweens.add({ targets: bang, y: -98, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.npcs.push({ x, name, line, node, bang });
  }

  private makeInteract(x: number, target: string, line: string, done: boolean, lantern: boolean): void {
    const node = this.add.container(0, 0).setDepth(7);
    if (lantern) {
      const img = this.add.image(0, -26, 'lantern').setScale(1.1);
      node.add(img);
      this.tweens.add({ targets: img, y: -32, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    if (!lantern && target !== 'namas' && target !== 'keliones-plokste') {
      const pretty: Record<string,string> = { sklende:'sklendė', 'varpo-liezuvis':'varpo liežuvis', 'sargo-zenklas':'sargo ženklas' };
      const label = this.add.text(0, -44, pretty[target] ?? target, { fontFamily: FONT, fontSize: '15px', color: '#F3E6C8' }).setOrigin(0.5, 1).setStroke('#17100c', 4);
      node.add(label);
    }
    const bang = this.add.text(0, lantern ? -64 : -118, '!', { fontFamily: FONT, fontSize: '24px', color: '#F2BF4C' })
      .setOrigin(0.5, 1).setStroke('#17100c', 4);
    node.add(bang);
    this.tweens.add({ targets: bang, y: bang.y - 6, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    node.setVisible(!done);
    this.interacts.push({ x, target, node, bang, done, line });
  }
  private makeEnemy(kind: EnemyKind, x: number, opts?: { hp?: number; scale?: number; splitChild?: boolean; level?: number }): Enemy {
    const stats = mobStats(kind, x);
    const scale = opts?.scale ?? 1;
    const height = Math.round(stats.height * scale);
    const shadow = this.add.ellipse(0, 2, Math.max(20, height * 0.7), 9, 0x000000, 0.45);
    // Normal mobs 112x96 (feet 90, centre 48); Kethtar 144x112 (104/64);
    // Orunash 224x168 (156/104). Scale 1 = hero pixel size.
    const origin = kind === 'kethtar' ? [64 / 144, 104 / 112] : kind === 'orunash' ? [104 / 224, 156 / 168] : ZONE_BOSSES.has(kind) ? [96 / 192, 150 / 160] : ZONE_KINDS.includes(kind as typeof ZONE_KINDS[number]) ? [56 / 112, 90 / 96] : [48 / 112, 90 / 96];
    const sprite = this.add.sprite(0, 6, `${kind}-idle`).setOrigin(origin[0], origin[1]).setScale(scale);
    sprite.play(`${kind}-idle`, true); if (kind === 'shonash') sprite.setAlpha(0.42);
    const hpBar = this.add.graphics();
    // Split children spawn mid-combat: no new Phaser Text there (see
    // prewarmFloatPool), and the small copies need no name label anyway.
    const label = opts?.splitChild ? null : this.add.text(0, -height - 14, `${stats.name} Lv ${opts?.level ?? stats.level}`,
      { fontFamily: FONT, fontSize: stats.behaviour === 'boss' ? '18px' : '14px', color: stats.behaviour === 'boss' ? '#F2BF4C' : '#F3E6C8' }).setOrigin(0.5, 1).setStroke('#17100c', 4);
    const pipKey = fxKey(`pip-${this.heroKind}`);
    const markPips = [-19, 0, 19].map((mx) => this.add.image(mx, -height - 40, pipKey, 0).setScale(2).setVisible(false));
    const node = this.add.container(0, 0).setDepth(8);
    node.add([shadow, sprite, hpBar, ...(label ? [label] : []), ...markPips]);
    const maxHp = opts?.hp ?? stats.maxHp;
    const enemy: Enemy = {
      kind, name: stats.name, level: opts?.level ?? stats.level,
      speed: opts?.splitChild ? stats.speed * 1.5 : stats.speed, height,
      attackRange: stats.attackRange, attackCooldownMs: stats.attackCooldownMs, drop: stats.drop,
      behaviour: stats.behaviour, fuseAt: 0, splitChild: opts?.splitChild ?? false, scale, slowUntil: 0, xp: stats.xp,
      bossMode: 'idle', bossModeAt: 0, phase2: false, chargeDir: 1, chargeHit: false, lanternAt: 0, chopHit: 0,
      homeX: x, x, hp: maxHp, maxHp, damage: stats.damage,
      gold: opts?.splitChild ? Math.ceil(stats.gold / 2) : stats.gold,
      marks: 0, markUntil: 0, frozenUntil: 0, strikeAt: 0, staggerUntil: 0, iceBlock: null, markPips,
      attackAt: 0, respawnAt: 0, alive: true, node, sprite, hpBar,
    };
    this.enemies.push(enemy);
    return enemy;
  }

  private hurtHero(rawAmount: number): void {
    if (this.time.now < this.invulnUntil) return; // Mirties šokis vanish
    this.lastCombatAt = this.time.now;
    const amount = Math.max(1, Math.round(rawAmount - this.heroArmor()));
    this.hp -= amount;
    this.floating(this.heroX, this.heroY - 84, `-${amount}`, '#ff8a7a');
    sfx('hurt');
    if (this.hp > 0) {
      requestAnim(this.animMachine, { state: 'hurt', until: this.time.now + 260 }, this.time.now);
      this.heroSprite.setTint(0xff8a7a);
      this.time.delayedCall(140, () => this.heroSprite.clearTint());
    }
    this.refreshUi();
    if (this.hp <= 0) {
      requestAnim(this.animMachine, { state: 'death' }, this.time.now);
      this.heroSprite.setAngle(-72);
      const lost = Math.floor(this.state.gold * 0.05);
      this.state.gold -= lost;
      const respawnLocation = deathRespawnLocation(this.heroX);
      this.time.delayedCall(900, () => {
        this.heroSprite.setAngle(0);
        requestAnim(this.animMachine, { state: 'idle' }, this.time.now);
        this.hp = this.heroMaxHp();
        this.heroX = respawnLocation.tabletX; this.heroY = groundAt(this.heroX); this.vy = 0; this.grounded = true;
        this.locationId = '';
        this.toast(lost > 0 ? `Atsigavai prie kelionės plokštės (${respawnLocation.name}) · -${lost} aukso` : `Atsigavai prie kelionės plokštės (${respawnLocation.name})`);
        this.save();
        this.refreshUi();
        this.positionWorld();
      });
    }
  }

  private throwLantern(enemy: Enemy): void {
    const fromX = enemy.x + (enemy.sprite.flipX ? -46 : 46);
    const fromY = groundAt(enemy.x) - 118;
    const targetX = this.heroX;
    const targetY = groundAt(targetX);
    const node = this.add.image(fromX - this.camX, this.groundScreenY + fromY, 'lantern').setDepth(12);
    const state = { t: 0 };
    this.tweens.add({
      targets: state, t: 1, duration: 780, ease: 'Linear',
      onUpdate: () => {
        const x = fromX + (targetX - fromX) * state.t;
        const y = fromY + (targetY - fromY) * state.t - Math.sin(state.t * Math.PI) * 90;
        node.setPosition(x - this.camX, this.groundScreenY + y);
        node.setRotation(state.t * 7 * (targetX >= fromX ? 1 : -1));
      },
      onComplete: () => {
        node.destroy();
        sfx('fire');
        if (Math.abs(this.heroX - targetX) <= 64 && Math.abs(this.heroY - targetY) < 70) this.hurtHero(enemy.damage);
      },
    });
  }

  // Kethtar: chase, then 3 telegraphed axe chops, then tired 2 s.
  // Orunash: chase, telegraphed charge, lantern throws; phase 2 dark.
  private updateBoss(enemy: Enemy, time: number, dt: number): void {
    const gate = BOSS_GATES.find((entry) => entry.kind === enemy.kind);
    if (gate && !bossGateStatus(gate, this.progress()).unlocked) {
      const idleKey = `${enemy.kind}-idle`;
      if (enemy.sprite.anims.currentAnim?.key !== idleKey) enemy.sprite.play(idleKey, true);
      return; // arena locked: boss waits, cannot be fought early
    }
    const dist = this.heroX - enemy.x;
    const near = Math.abs(dist) < 340 && Math.abs(this.heroY - groundAt(enemy.x)) < 110;
    const arena = enemy.kind === 'kethtar' ? 240 : 320;
    const clampArena = (): void => { enemy.x = Phaser.Math.Clamp(enemy.x, enemy.homeX - arena, enemy.homeX + arena); };
    if (enemy.kind !== 'kethtar' && enemy.kind !== 'orunash') {
      // Generic zone boss: chase, telegraphed slam/charge, phase 2 faster.
      const phase2 = enemy.hp < enemy.maxHp / 2;
      if (phase2 && !enemy.phase2) { enemy.phase2 = true; this.toast(`${enemy.name}: antra fazė!`); sfx('bossHit'); }
      if (enemy.bossMode === 'tele') {
        enemy.sprite.setFlipX(dist < 0); enemy.sprite.setTint(Math.floor(time / 110) % 2 === 0 ? 0xffb0a0 : 0xffffff);
        if (time - enemy.bossModeAt >= 650) {
          enemy.bossMode = 'idle'; enemy.attackAt = time + (phase2 ? 850 : 1250); enemy.sprite.clearTint();
          enemy.sprite.play(`${enemy.kind}-attack`, true); sfx('hit'); this.cameras.main.shake(110, 0.003);
          if (Math.abs(dist) <= enemy.attackRange + 46 && Math.abs(this.heroY - groundAt(enemy.x)) < 70) this.hurtHero(enemy.damage);
          if (enemy.kind === 'gradul' || enemy.kind === 'nashvei' || enemy.kind === 'shovei') {
            const tx = this.heroX; this.fx.groundMark(tx, groundAt(tx), 70, 0xff5a6a, 500);
            this.time.delayedCall(500, () => { if (Math.abs(this.heroX - tx) < 70 && this.grounded) this.hurtHero(Math.round(enemy.damage * 0.8)); });
          }
          if (enemy.kind === 'umgra' && Math.abs(dist) < 90) { this.heroSlowUntil = time + 1600; this.toast('Umgra tave prarijo — spausk veiksmą!'); }
        }
        return;
      }
      if (!near) { this.bossLeash(enemy, dt); return; }
      enemy.sprite.setFlipX(dist < 0);
      if (Math.abs(dist) > enemy.attackRange) {
        enemy.x += Math.sign(dist) * enemy.speed * (phase2 ? 1.3 : 1) * freezeSpeedFactor(enemy.frozenUntil, enemy.slowUntil, time, true) * dt; clampArena();
        if (enemy.sprite.anims.currentAnim?.key !== `${enemy.kind}-run`) enemy.sprite.play(`${enemy.kind}-run`, true);
      } else if (time >= enemy.attackAt) { enemy.bossMode = 'tele'; enemy.bossModeAt = time; }
      else if (enemy.sprite.anims.currentAnim?.key !== `${enemy.kind}-idle`) enemy.sprite.play(`${enemy.kind}-idle`, true);
      return;
    }
    if (enemy.kind === 'kethtar') {
      if (enemy.bossMode === 'chops' || enemy.bossMode === 'tired') {
        const { phase, chop } = kethtarPhaseAt(time - enemy.bossModeAt);
        if (phase === 'done') { enemy.bossMode = 'idle'; enemy.attackAt = time + 900; }
        else if (phase === 'tired') {
          if (enemy.bossMode !== 'tired') { enemy.bossMode = 'tired'; this.floating(enemy.x, groundAt(enemy.x) - 110, 'Pavargęs!', '#cfe3a8'); }
          if (enemy.sprite.anims.currentAnim?.key !== 'kethtar-idle') enemy.sprite.play('kethtar-idle', true);
          enemy.sprite.setTint(0x9db38a);
        } else if (phase === 'telegraph') {
          enemy.sprite.clearTint();
          enemy.sprite.setFlipX(dist < 0);
          if (enemy.sprite.anims.currentAnim?.key !== 'kethtar-attack') enemy.sprite.play('kethtar-attack', true);
          enemy.sprite.anims.pause(enemy.sprite.anims.currentFrame ?? undefined);
        } else if (enemy.chopHit < chop) {
          enemy.chopHit = chop;
          enemy.sprite.anims.resume();
          enemy.sprite.play('kethtar-attack', true);
          sfx('hit');
          if (Math.abs(dist) <= 96 && Math.abs(this.heroY - groundAt(enemy.x)) < 46) this.hurtHero(enemy.damage);
        }
        return;
      }
      enemy.sprite.clearTint();
      if (!near) { this.bossLeash(enemy, dt); return; }
      enemy.sprite.setFlipX(dist < 0);
      if (Math.abs(dist) > enemy.attackRange) {
        enemy.x += Math.sign(dist) * enemy.speed * freezeSpeedFactor(enemy.frozenUntil, enemy.slowUntil, time, enemy.behaviour === 'boss') * dt; clampArena();
        if (enemy.sprite.anims.currentAnim?.key !== 'kethtar-run') enemy.sprite.play('kethtar-run', true);
      } else if (time >= enemy.attackAt) {
        enemy.bossMode = 'chops'; enemy.bossModeAt = time; enemy.chopHit = 0;
      } else if (enemy.sprite.anims.currentAnim?.key !== 'kethtar-idle') enemy.sprite.play('kethtar-idle', true);
      return;
    }
    // Orunash
    const runKey = enemy.phase2 ? 'orunash2-run' : 'orunash-run';
    if (enemy.bossMode === 'hurt') {
      if (time - enemy.bossModeAt > 900) { enemy.bossMode = 'idle'; enemy.attackAt = time + 500; }
      return;
    }
    if (enemy.bossMode === 'charge-tele') {
      enemy.sprite.setFlipX(enemy.chargeDir < 0);
      if (enemy.sprite.anims.currentAnim?.key !== runKey) enemy.sprite.play(runKey, true);
      enemy.sprite.setTint(Math.floor(time / 110) % 2 === 0 ? 0xffb0a0 : 0xffffff);
      if (time - enemy.bossModeAt >= ORUNASH_CHARGE_TELEGRAPH_MS) {
        enemy.bossMode = 'charge'; enemy.bossModeAt = time; enemy.chargeHit = false;
        enemy.sprite.clearTint();
        sfx('bossHit');
      }
      return;
    }
    if (enemy.bossMode === 'charge') {
      enemy.x += enemy.chargeDir * orunashChargeSpeed(enemy.phase2 ? 2 : 1) * dt;
      clampArena();
      if (enemy.sprite.anims.currentAnim?.key !== runKey) enemy.sprite.play(runKey, true);
      if (!enemy.chargeHit && Math.abs(this.heroX - enemy.x) < 58 && Math.abs(this.heroY - groundAt(enemy.x)) < 80) {
        enemy.chargeHit = true;
        this.hurtHero(enemy.damage);
      }
      if (time - enemy.bossModeAt >= ORUNASH_CHARGE_MS) { enemy.bossMode = 'idle'; enemy.attackAt = time + 1100; }
      return;
    }
    if (!near) { this.bossLeash(enemy, dt); return; }
    enemy.sprite.setFlipX(dist < 0);
    if (orunashThrowsLanterns(enemy.phase2 ? 2 : 1) && Math.abs(dist) > 150 && time >= enemy.lanternAt) {
      enemy.lanternAt = time + ORUNASH_LANTERN_COOLDOWN_MS;
      enemy.sprite.play('orunash-attack', true);
      this.throwLantern(enemy);
      return;
    }
    if (time >= enemy.attackAt && Math.abs(dist) > 90) {
      enemy.bossMode = 'charge-tele'; enemy.bossModeAt = time;
      enemy.chargeDir = Math.sign(dist) || 1;
      return;
    }
    if (Math.abs(dist) > enemy.attackRange) {
      enemy.x += Math.sign(dist) * enemy.speed * freezeSpeedFactor(enemy.frozenUntil, enemy.slowUntil, time, enemy.behaviour === 'boss') * dt; clampArena();
      if (enemy.sprite.anims.currentAnim?.key !== runKey) enemy.sprite.play(runKey, true);
    } else if (time >= enemy.attackAt) {
      enemy.attackAt = time + enemy.attackCooldownMs;
      enemy.sprite.play(enemy.phase2 ? 'orunash2-run' : 'orunash-attack', true);
      this.hurtHero(enemy.damage);
    } else if (enemy.sprite.anims.currentAnim?.key !== 'orunash-idle' && !enemy.phase2) enemy.sprite.play('orunash-idle', true);
  }

  private bossLeash(enemy: Enemy, dt: number): void {
    if (Math.abs(enemy.x - enemy.homeX) > 6) {
      enemy.x += Math.sign(enemy.homeX - enemy.x) * enemy.speed * 0.8 * freezeSpeedFactor(enemy.frozenUntil, enemy.slowUntil, this.time.now, enemy.behaviour === 'boss') * dt;
      enemy.hp = Math.min(enemy.maxHp, enemy.hp + 20 * dt);
      const runKey = enemy.kind === 'orunash' && enemy.phase2 ? 'orunash2-run' : `${enemy.kind}-run`;
      if (enemy.sprite.anims.currentAnim?.key !== runKey) enemy.sprite.play(runKey, true);
    } else {
      const idleKey = enemy.kind === 'orunash' && enemy.phase2 ? 'orunash2-run' : `${enemy.kind}-idle`;
      if (enemy.sprite.anims.currentAnim?.key !== idleKey) enemy.sprite.play(idleKey, true);
    }
  }

  private throwPinecone(enemy: Enemy): void {
    const fromX = enemy.x;
    const fromY = groundAt(enemy.x) - enemy.height;
    const targetX = this.heroX;
    const targetY = groundAt(targetX);
    const cone = this.add.ellipse(fromX - this.camX, this.groundScreenY + fromY, enemy.kind === 'tarnash' ? 16 : 9, enemy.kind === 'orudul' ? 5 : 12, enemy.kind === 'orudul' ? 0x6fd8ff : enemy.kind === 'tarnash' ? 0xd8e6ff : 0x6b4423, 1).setDepth(12);
    cone.setStrokeStyle(2, 0x3d2812);
    const state = { t: 0 };
    this.tweens.add({
      targets: state, t: 1, duration: 620, ease: 'Linear',
      onUpdate: () => {
        const x = fromX + (targetX - fromX) * state.t;
        const y = fromY + (targetY - fromY) * state.t - Math.sin(state.t * Math.PI) * 70;
        cone.setPosition(x - this.camX, this.groundScreenY + y);
        cone.setRotation(state.t * 9);
      },
      onComplete: () => {
        cone.destroy();
        if (pineconeHits(this.heroX, targetX) && Math.abs(this.heroY - groundAt(targetX)) < 46) this.hurtHero(enemy.damage);
      },
    });
  }

  private explodeOruilk(enemy: Enemy): void {
    enemy.alive = false;
    enemy.fuseAt = 0;
    this.clearMarks(enemy);
    this.clearMarks(enemy);
    enemy.respawnAt = this.time.now + ENEMY_RESPAWN_MS;
    enemy.sprite.clearTint();
    enemy.sprite.setScale(enemy.scale);
    enemy.sprite.play('oruilk-attack', true);
    enemy.hpBar.clear();
    sfx('fire');
    if (oruilkBlastHits(this.heroX - enemy.x) && Math.abs(this.heroY - groundAt(enemy.x)) < 90) this.hurtHero(enemy.damage);
    this.time.delayedCall(650, () => enemy.node.setVisible(false));
  }

  private buildHero(): void {
    const shadow = this.add.ellipse(0, 2, 36, 9, 0x000000, 0.45);
    this.heroSprite = this.add.sprite(0, 0, `${this.heroKind}-idle`).setOrigin(HERO_ORIGIN_X, HERO_ORIGIN_Y).setScale(1);
    this.heroSprite.play(`${this.heroKind}-idle`);
    this.pickaxe = this.add.image(13, -30, 'pickaxe').setOrigin(0.5, 0.92).setVisible(false);
    this.hero = this.add.container(0, 0).setDepth(10);
    this.hero.add([shadow, this.heroSprite, this.pickaxe]);
  }

  private buildUi(): void {
    const parent = document.querySelector<HTMLElement>('#app');
    if (!parent) throw new Error('Missing #app');
    const overlay = document.createElement('div');
    overlay.className = `step-a-ui hero-${this.heroKind}`;
    overlay.innerHTML = `
      <div class="sa-top">
        <div class="sa-portrait"><span class="sa-level"></span></div>
        <div class="sa-bars">
          <div class="sa-hp"><div class="sa-hp-fill"></div><span class="sa-hp-text"></span><span class="sa-hp-regen"></span></div>
          <div class="sa-xp"><div class="sa-xp-fill"></div></div>
        </div>
        <div class="sa-gold">${ICONS.coin}<span class="sa-gold-text"></span></div>
      </div>
      <div class="sa-quest-row">
        <button type="button" class="sa-quest"><span class="sa-quest-text"></span><span class="sa-quest-count hidden"></span><span class="sa-quest-bang">!</span></button>
        <div class="sa-small-btns">
          <button type="button" class="sa-small sa-auto">${ICONS.auto}<span>Auto</span></button>
          <button type="button" class="sa-small sa-music">${ICONS.music}<span>Muzika</span></button>
          <button type="button" class="sa-small sa-menu">${ICONS.gear}<span>Meniu</span></button>
          <button type="button" class="sa-small sa-map">${ICONS.map}<span>Žemėlapis</span></button>
        </div>
      </div>
      <div class="sa-toast"></div><div class="sa-loc-banner"></div><div class="sa-transition"></div>
      <div class="sa-reward hidden"></div>
      <div class="sa-skills"></div><button type="button" class="sa-elixir" aria-label="Eliksyras (Q)"><span class="sa-elixir-icon"></span><span class="sa-elixir-count">0</span></button>
      <div class="sa-controls">
        <div class="sa-move">
          <button type="button" class="sa-move-btn" data-hold="left" aria-label="Kairėn">${ICONS.left}</button>
          <button type="button" class="sa-move-btn" data-hold="right" aria-label="Dešinėn">${ICONS.right}</button>
        </div>
        <div class="sa-act">
          <button type="button" class="sa-jump" aria-label="Šokti">${ICONS.jump}</button>
          <button type="button" class="sa-action" aria-label="Veiksmas">${ICONS.sword}</button>
        </div>
      </div>
      <nav class="sa-tabs">
        <button type="button" data-tab="hero">${ICONS.shield}<span>Herojus</span></button>
        <button type="button" data-tab="bag">${ICONS.bag}<span>Krepšys</span></button>
        <button type="button" data-tab="talents">${ICONS.star}<span>Talentai</span></button>
        <button type="button" data-tab="monsters">${ICONS.book}<span>Monstrai</span></button>
      </nav>
      <div class="sa-sheet hidden"><div class="sa-sheet-card">
        <button type="button" class="sa-sheet-close" aria-label="Uždaryti">✕</button>
        <div class="sa-sheet-body"></div>
      </div></div>`;
    parent.append(overlay);
    this.overlay = overlay;
    this.hpFill = overlay.querySelector('.sa-hp-fill');
    this.hpText = overlay.querySelector('.sa-hp-text');
    this.hpRegenText = overlay.querySelector('.sa-hp-regen');
    this.xpFill = overlay.querySelector('.sa-xp-fill');
    this.levelBadge = overlay.querySelector('.sa-level');
    this.goldText = overlay.querySelector('.sa-gold-text');
    this.questText = overlay.querySelector('.sa-quest-text');
    this.questBar = overlay.querySelector('.sa-quest');
    this.questBadge = overlay.querySelector('.sa-quest-count');
    this.toastNode = overlay.querySelector('.sa-toast');
    this.transitionNode = overlay.querySelector('.sa-transition');
    this.locBannerNode = overlay.querySelector('.sa-loc-banner');
    this.rewardNode = overlay.querySelector('.sa-reward');
    this.actionBtn = overlay.querySelector('.sa-action');
    this.autoBtn = overlay.querySelector('.sa-auto');
    this.musicBtn = overlay.querySelector('.sa-music');
    this.elixirBtn = overlay.querySelector('.sa-elixir');
    this.elixirBtn?.addEventListener('pointerdown', (event) => { event.preventDefault(); this.useElixir(); });
    this.sheet = overlay.querySelector('.sa-sheet');
    this.sheetBody = overlay.querySelector('.sa-sheet-body');

    const skills = overlay.querySelector<HTMLDivElement>('.sa-skills');
    const skillIcons = {
      assassin: ASSASSIN_ICON_FILES, archer: ARCHER_ICON_FILES, mage: MAGE_ICON_FILES,
    }[this.heroKind].map((file) => `<img src="${file}" alt="" class="sa-skill-icon" />`);
    SKILLS[this.heroKind].forEach((def, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'sa-skill';
      button.setAttribute('aria-label', skillTooltip(def));
      button.title = skillTooltip(def);
      if (index === 0) button.classList.add('sa-skill-first');
      button.innerHTML = `${skillIcons[index]}<span class="sa-skill-cd"></span><span class="sa-skill-lock">${ICONS.lock}<span class="sa-skill-lv">${def.unlockLevel} lygis</span></span>`;
      button.addEventListener('pointerdown', (event) => { event.preventDefault(); this.useSkill(index); });
      skills?.append(button);
      this.skillBtns.push(button);
    });
    overlay.querySelectorAll<HTMLButtonElement>('[data-hold]').forEach((button) => {
      const dir = button.dataset['hold'] ?? '';
      const on = (event: PointerEvent): void => {
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        this.heldPointers.set(event.pointerId, dir);
        this.lastMoveDir = dir === 'left' ? -1 : 1;
        this.held.add(dir);
        button.classList.add('pressed');
      };
      const off = (event: PointerEvent): void => {
        this.heldPointers.delete(event.pointerId);
        if (![...this.heldPointers.values()].includes(dir)) {
          this.held.delete(dir); button.classList.remove('pressed');
        }
      };
      button.addEventListener('pointerdown', on);
      button.addEventListener('pointerup', off);
      button.addEventListener('pointercancel', off);
      button.addEventListener('lostpointercapture', off);
    });
    overlay.querySelector('.sa-jump')?.addEventListener('pointerdown', (event) => { event.preventDefault(); this.jump(); });
    this.actionBtn?.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      if (this.chargeStart > 0) return;
      if (this.heroKind === 'archer' && this.contextKind() === 'attack') {
        this.chargePointer = event.pointerId;
        this.chargeStart = performance.now();
        this.fx.gather(this.heroX + 28 * this.facing, this.heroY - 32, [0xf2bf4c, 0xfff3c8], 600);
      } else this.contextAction();
    });
    const releaseCharge = (event: PointerEvent): void => {
      if (this.chargeStart > 0 && event.pointerId === this.chargePointer) {
        const held = performance.now() - this.chargeStart; this.chargeStart = 0; this.chargePointer = -1;
        this.contextAction(held);
      }
    };
    this.actionBtn?.addEventListener('pointerup', releaseCharge);
    this.actionBtn?.addEventListener('pointercancel', releaseCharge);
    this.autoBtn?.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      this.auto = !this.auto;
      const player = loadSession(240).player;
      player.autoMode = this.auto;
      saveSession();
      sfx('click');
      this.toast(this.auto ? 'Automatinis režimas įjungtas' : 'Automatinis režimas išjungtas');
      this.refreshUi();
    });
    this.musicBtn?.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      const muted = toggleMute();
      this.musicBtn?.classList.toggle('off', muted);
      sfx('click');
    });
    overlay.querySelector('.sa-menu')?.addEventListener('click', () => { this.save(); this.scene.start('title'); });
    overlay.querySelector('.sa-map')?.addEventListener('click', () => this.openTab('map'));
    this.questBar?.addEventListener('click', () => this.onQuestBarTap());
    overlay.querySelector('.sa-sheet-close')?.addEventListener('click', () => this.closePanel());
    
    overlay.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((button) => {
      button.addEventListener('click', () => this.openTab(button.dataset['tab'] ?? 'hero'));
    });
    const keydown = (event: KeyboardEvent): void => {
      const key = event.key.toLowerCase();
      if (key === 'a' || key === 'arrowleft') this.keys.add('left');
      if (key === 'd' || key === 'arrowright') this.keys.add('right');
      if (key === 'w' || key === 'arrowup' || key === ' ') { event.preventDefault(); if (!event.repeat) this.jump(); }
      if (key === 'j' && !event.repeat) {
        if (this.heroKind === 'archer' && this.contextKind() === 'attack') this.chargeStart = performance.now();
        else this.contextAction();
      }
      if (key === 'q' && !event.repeat) this.useElixir();
      if (!event.repeat && key === '1') this.useSkill(0);
      if (!event.repeat && key === '2') this.useSkill(1);
      if (!event.repeat && key === '3') this.useSkill(2);
    };
    const keyup = (event: KeyboardEvent): void => {
      const key = event.key.toLowerCase();
      if (key === 'j' && this.chargeStart > 0) {
        const held = performance.now() - this.chargeStart; this.chargeStart = 0; this.contextAction(held);
      }
      if (key === 'a' || key === 'arrowleft') this.keys.delete('left');
      if (key === 'd' || key === 'arrowright') this.keys.delete('right');
    };
    window.addEventListener('keydown', keydown);
    window.addEventListener('keyup', keyup);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      window.removeEventListener('keydown', keydown);
      window.removeEventListener('keyup', keyup);
    });
  }

  private effects(): TalentEffects { return talentEffects(this.heroKind, this.talentRanks); }
  private heroDamage(): number {
    const fx = this.effects();
    return Math.round((heroStats(this.state.level, this.heroKind).damage + gearTotals(this.gear).damage
      + fx.damageFlat) * (1 + fx.damagePct));
  }
  private heroMaxHp(): number {
    return heroStats(this.state.level, this.heroKind).maxHp + gearTotals(this.gear).maxHp + this.effects().maxHp;
  }
  private heroArmor(): number {
    return gearTotals(this.gear).armor + this.effects().armor;
  }
  private heroCritChance(): number {
    return Math.min(0.75, heroStats(this.state.level, this.heroKind).critChance
      + gearTotals(this.gear).critChance + this.effects().critChance);
  }
  private heroPower(): number {
    return this.heroDamage() * 4 + this.heroMaxHp() + Math.round(this.heroArmor()) * 12
      + Math.round(this.heroCritChance() * 400) + this.state.level * 10;
  }
  /** XP with full heal + banner on level-up; returns levels gained. */
  private applyXp(amount: number): number {
    const before = this.state.level;
    const levels = gainStepAXp(this.state, amount);
    if (levels <= 0) return 0;
    this.hp = this.heroMaxHp(); // full heal on level-up
    sfx('levelup');
    const gains = levelUpGains(this.heroKind);
    const unlocks: string[] = [];
    for (let level = before + 1; level <= this.state.level; level += 1) {
      unlocks.push(...unlocksAtLevel(level, this.heroKind));
    }
    this.lastLevelBanner = {
      title: `Naujas lygis ${this.state.level}!`,
      lines: [
        `+${gains.maxHp * levels} gyvybės · +${gains.damage * levels} žala`,
        `+${levels} talento taškas · gyvybės atstatytos`,
        ...unlocks,
      ],
    };
    this.showRewardBanner(this.lastLevelBanner.title, this.lastLevelBanner.lines);
    const fresh = skillsUnlockedAt(this.heroKind, this.state.level);
    if (fresh.length > 0) this.toast(`Naujas gebėjimas: ${fresh[0]?.name ?? ''}`);
    this.toast(unlocks[0] ?? `Lygis ${this.state.level}!`);
    return levels;
  }
  private closePanel(): void {
    this.overlay?.classList.remove('panel-open');
    const done = this.dialogueDone; this.dialogueDone = null;
    this.panelTab = '';
    this.sheet?.classList.add('hidden');
    this.overlay?.querySelectorAll('[data-tab]').forEach((b) => b.classList.remove('active'));
    done?.();
  }
  private showPanel(tab: string): void {
    this.overlay?.classList.add('panel-open');
    this.panelTab = tab;
    const compact = tab === '';
    this.held.clear(); this.keys.clear();
    this.sheet?.classList.toggle('compact', compact);
    if (this.sheet) {
      this.sheet.style.height = compact ? 'auto' : '';
      this.sheet.style.maxHeight = compact ? '260px' : '';
      this.sheet.style.top = compact ? 'auto' : '';
    }
    this.sheet?.classList.remove('hidden');
    this.overlay?.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((b) =>
      b.classList.toggle('active', b.dataset['tab'] === tab));
  }
  private showDialogue(name: string, onDone?: () => void): void {
    if (!this.sheet || !this.sheetBody) return;
    // Hard guard: dialogue only opens standing right next to the person,
    // no matter which code path asks for it.
    const npc = this.npcs.find((entry) => entry.name === name);
    if (!npc || !canTalkToNpc(npc, this.heroX)) return;
    this.dialogueDone = onDone ?? null;
    const lines = QUEST_DIALOGUES[`${this.questStage}:${name}`] ?? DIALOGUES[name] ?? [];
    let index = 0;
    const openedAt = performance.now();
    const render = (): void => {
      if (!this.sheetBody) return;
      this.sheetBody.innerHTML = `<div class="pn-dialogue"><div class="pn-dialogue-head"><h2>${name}</h2><span class="pn-dialogue-count">${index + 1}/${Math.max(1, lines.length)}</span></div><p>${lines[index] ?? ''}</p><button type="button" class="pn-btn sa-dialogue-next">${index >= lines.length - 1 ? 'Uždaryti' : 'Toliau'}</button></div>`;
      this.sheetBody.querySelector('.sa-dialogue-next')?.addEventListener('pointerdown', (event) => { event.preventDefault(); event.stopPropagation();
        if (performance.now() - openedAt < 420) return;
        index += 1;
        if (index >= lines.length) { const done = this.dialogueDone; this.dialogueDone = null; this.closePanel(); done?.(); } else render();
      });
    };
    render();
    this.showPanel('');
  }
  private weaponName(): string {
    return this.heroKind === 'archer' ? 'Medinis lankas' : this.heroKind === 'mage' ? 'Lazda su liepsna' : 'Du durklai';
  }
  private weaponIcon(): string {
    return this.heroKind === 'archer' ? ICONS.bow : this.heroKind === 'mage' ? ICONS.staff : ICONS.sword;
  }
  private className(): string {
    return this.heroKind === 'archer' ? 'Archer' : this.heroKind === 'mage' ? 'Mage' : 'Assassin';
  }
  private openTab(tab: string): void {
    if (!this.sheet || !this.sheetBody) return;
    if (this.panelTab === tab) { this.closePanel(); return; }
    if (tab === 'hero') this.renderHeroPanel();
    else if (tab === 'bag') this.renderBagPanel();
    else if (tab === 'talents') this.renderTalentsPanel();
    else if (tab === 'monsters') this.renderMonstersPanel();
    else if (tab === 'quests') this.renderQuestsPanel();
    else this.renderMapPanel();
    this.showPanel(tab);
    sfx('click');
  }

  private renderMapPanel(): void {
    this.renderLocationSelect('Žemėlapis');
  }

  private onQuestBarTap(): void {
    const top = questQueue(this.questStage, this.questProgress, this.pendingClaims)[0];
    if (!top) return;
    if (top.status === 'completed') this.claimReward(top.quest.id);
    else this.openTab('quests');
  }
  private renderQuestsPanel(): void {
    if (!this.sheetBody) return;
    const queue = questQueue(this.questStage, this.questProgress, this.pendingClaims);
    const rows = queue.map((entry) => `
      <div class="pn-selected pn-quest-row${entry.status === 'completed' ? ' done' : ''}">
        <span class="pn-sel-text"><b>${entry.status === 'completed' ? '✓ ' : ''}${entry.quest.title}</b>
        <small>${entry.status === 'completed' ? entry.quest.label : questBarLabel(entry.quest, entry.progress, this.state.level)}<br>„${entry.quest.line}“ — ${entry.quest.giver}</small></span>
        ${entry.status === 'completed' ? `<button type="button" class="pn-btn" data-claim="${entry.quest.id}">Atsiimk atlygį</button>` : ''}
      </div>`).join('');
    const activeQuest = queue.find((e) => e.status === 'active')?.quest;
    const gate = activeQuest && this.state.level < activeQuest.suggestedLevel
      ? `<p>Pasiek ${activeQuest.suggestedLevel} lygį. ${sideQuestHint(this.state.level)}</p>` : '';
    this.sheetBody.innerHTML = `<div class="pn-title-row"><h2>${ICONS.book} Užduotys</h2><span class="pn-count-box">${queue.length}</span></div>${rows || '<p>Užduočių nėra.</p>'}${gate}`;
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-claim]').forEach((button) =>
      button.addEventListener('click', () => this.claimReward(button.dataset['claim'] ?? '')));
  }
  private flyReward(icon: string, label: string, target: Element | null): void {
    if (!this.overlay || !this.questBar || !target) return;
    const from = this.questBar.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const node = document.createElement('div');
    node.className = 'sa-fly';
    node.innerHTML = `${icon}<span>${label}</span>`;
    node.style.left = `${from.left + from.width / 2}px`;
    node.style.top = `${from.top + from.height / 2}px`;
    this.overlay.append(node);
    requestAnimationFrame(() => {
      node.style.transform = `translate(${to.left + to.width / 2 - (from.left + from.width / 2)}px, ${to.top + to.height / 2 - (from.top + from.height / 2)}px) scale(.7)`;
      node.style.opacity = '0';
    });
    window.setTimeout(() => node.remove(), 650);
  }
  private itemName(item: string): string {
    return item === 'weapon' ? this.weaponName() : item === 'elixir' ? 'Eliksyras'
      : item === 'elixir2' ? '2 eliksyrai' : item === 'hood' ? 'Gobtuvas'
      : item === 'key' ? 'Laukymės raktas' : item === 'rare' ? 'Retas daiktas'
      : item === 'armor' ? 'Šarvas' : item === 'boots' ? 'Batai' : item === 'ring' ? 'Žiedas'
      : item === 'amulet' ? 'Amuletas' : item === 'epic' ? 'Epikas daiktas' : item === 'legendary' ? 'Legendinis daiktas' : '';
  }
  private grantItem(item: string): void {
    if (item === 'weapon') {
      this.hasWeapon = true;
      if (!pieceById(this.gear, 'weapon-t1')) this.gear.owned.push({ id: 'weapon-t1', slot: 'weapon', tier: 1, upgrade: 0 });
      if (!equippedPiece(this.gear, 'weapon')) this.gear.equipped.weapon = 'weapon-t1';
    } else if (item === 'hood') {
      if (!pieceById(this.gear, 'hood-t2')) this.gear.owned.push({ id: 'hood-t2', slot: 'hood', tier: 2, upgrade: 0 });
      if (!equippedPiece(this.gear, 'hood')) this.gear.equipped.hood = 'hood-t2';
      this.hp = Math.min(this.heroMaxHp(), this.hp + gearPieceStats(pieceById(this.gear, 'hood-t2')!).maxHp);
    }
    else if (['armor','boots','ring','amulet','epic','legendary'].includes(item)) {
      const slotTier: Record<string, readonly [GearSlotId, number]> = {
        armor: ['armor', 3], boots: ['boots', 3], ring: ['ring', 4], amulet: ['amulet', 4],
        epic: ['weapon', 4], legendary: ['weapon', 6],
      };
      const [slot, tier] = slotTier[item] as readonly [GearSlotId, number];
      const id = `${slot}-t${tier}`;
      if (!pieceById(this.gear, id)) this.gear.owned.push({ id, slot, tier, upgrade: 0 });
      const current = equippedPiece(this.gear, slot);
      if (!current || current.tier < tier) this.gear.equipped[slot] = id;
    }
    else if (item === 'elixir') this.elixirCount += 1;
    else if (item === 'elixir2') this.elixirCount += 2;
    else if (item) this.questItems[item] = (this.questItems[item] ?? 0) + 1;
  }
  private tryDeliverWaiting(): void {
    const still: string[] = [];
    for (const item of this.waitingItems) {
      const result = deliverItem(this.bagItems().length, (item === 'elixir' || item === 'elixir2') && this.elixirCount > 0, item, []);
      if (result.delivered) this.grantItem(item);
      else still.push(item);
    }
    this.waitingItems = still;
  }
  private claimReward(id: string): void {
    const result = claimQuest(this.pendingClaims, this.claimedQuests, id);
    if (!result.reward) return;
    this.pendingClaims = result.pending;
    this.claimedQuests = result.claimed;
    const reward = result.reward;
    this.state.gold += reward.gold;
    const leveled = reward.xp > 0 ? this.applyXp(reward.xp) : 0;
    let itemWaiting = false;
    if (reward.item) {
      const delivery = deliverItem(this.bagItems().length, (reward.item === 'elixir' || reward.item === 'elixir2') && this.elixirCount > 0, reward.item, this.waitingItems);
      this.waitingItems = delivery.waiting;
      itemWaiting = !delivery.delivered;
      if (delivery.delivered) this.grantItem(reward.item);
    }
    this.save();
    sfx('levelup');
    if (reward.gold > 0) this.flyReward(ICONS.coin, `+${reward.gold}`, this.overlay?.querySelector('.sa-gold') ?? null);
    if (reward.xp > 0) this.flyReward(ICONS.star, `+${reward.xp}`, this.overlay?.querySelector('.sa-xp') ?? null);
    if (reward.item) this.flyReward(reward.item === 'weapon' ? this.weaponIcon() : ICONS.heart, itemWaiting ? 'Laukia vietos' : '+1', this.overlay?.querySelector('[data-tab="bag"]') ?? null);
    const itemName = this.itemName(reward.item);
    if (id === 'pirma-kibirkstis') this.toast('Kibirkštis parnešta — Lempa vėl rusena, Orutar atgyja');
    const lines = [
      ...(reward.gold > 0 ? [`+${reward.gold} aukso`] : []),
      ...(reward.xp > 0 ? [`+${reward.xp} patirties`] : []),
      ...(itemName ? [`${itemWaiting ? 'Laukia vietos krepšyje: ' : '+1 '}${itemName}`] : []),
      ...(leveled ? [`Lygis ${this.state.level}!`] : []),
    ];
    this.showRewardBanner('Atlygis gautas!', lines.length ? lines : ['Užduotis įvykdyta']);
    if (leveled && this.lastLevelBanner) {
      const banner = this.lastLevelBanner;
      this.time.delayedCall(3400, () => this.showRewardBanner(banner.title, banner.lines));
    }
    this.toast(`Atlygis: ${lines.join(' · ') || 'gautas'}`);
    this.refreshUi();
    if (this.panelTab === 'quests') this.renderQuestsPanel();
  }
  private slotIcon(slot: GearSlotId): string {
    return slot === 'weapon' ? this.weaponIcon() : slot === 'hood' ? ICONS.helmet
      : slot === 'armor' ? ICONS.armor : slot === 'boots' ? ICONS.boots
      : slot === 'ring' ? ICONS.ring : ICONS.amulet;
  }
  /** Dulkan's smithy: level-gated shop + upgrades to +10 (gold + ore). */
  private renderSmithPanel(): void {
    if (!this.sheetBody) return;
    const offers = shopOffers(this.gear, this.state.level);
    const shopRows = offers.map((offer) => {
      const rarity = gearRarity(offer.tier);
      const stats = gearStatsText(gearPieceStats({ id: 'offer', slot: offer.slot, tier: offer.tier, upgrade: 0 }));
      const next = offer.nextTier && offer.nextUnlockLevel
        ? `<br>Kitas: ${gearName(offer.slot, offer.nextTier, this.heroKind)} nuo ${offer.nextUnlockLevel} lygio` : '';
      const action = offer.locked
        ? `<button type="button" class="pn-btn" disabled>${ICONS.lock} ${offer.unlockLevel} lygis</button>`
        : offer.owned
          ? '<button type="button" class="pn-btn" disabled>Turi</button>'
          : `<button type="button" class="pn-btn" data-buy="${offer.slot}" ${this.state.gold < offer.price ? 'disabled' : ''}>${ICONS.coin} ${offer.price}</button>`;
      return `<div class="pn-selected pn-shop-row">
        <span class="pn-sel-icon ${rarity}">${this.slotIcon(offer.slot)}</span>
        <span class="pn-sel-text"><b class="${rarity}-text">${gearName(offer.slot, offer.tier, this.heroKind)}</b>
        <small>${GEAR_SLOT_NAMES[offer.slot]} · ${RARITY_NAMES[rarity]} · nuo ${offer.unlockLevel} lygio<br>${stats}${next}</small></span>
        ${action}</div>`;
    }).join('');
    const upgradeRows = (['weapon', 'hood', 'armor', 'boots', 'ring', 'amulet'] as GearSlotId[])
      .map((slot) => equippedPiece(this.gear, slot))
      .filter((piece) => piece !== null)
      .map((piece) => {
        const cost = upgradeCost(piece);
        const now = gearStatsText(gearPieceStats(piece));
        const after = cost ? gearStatsText(gearPieceStats({ ...piece, upgrade: piece.upgrade + 1 })) : '';
        const action = !cost
          ? '<button type="button" class="pn-btn" disabled>MAX +10</button>'
          : `<button type="button" class="pn-btn" data-upgrade="${piece.id}" ${this.state.gold < cost.gold || this.oreCount < cost.ore ? 'disabled' : ''}>+${piece.upgrade + 1} · ${cost.gold} aukso · ${cost.ore} rūdos</button>`;
        return `<div class="pn-selected pn-shop-row">
          <span class="pn-sel-icon ${gearRarity(piece.tier)}">${this.slotIcon(piece.slot)}</span>
          <span class="pn-sel-text"><b>${gearName(piece.slot, piece.tier, this.heroKind)}${piece.upgrade > 0 ? ` +${piece.upgrade}` : ''}</b>
          <small>${now}${cost ? `<br>→ ${after}` : ''}</small></span>${action}</div>`;
      }).join('');
    this.sheetBody.innerHTML = `
      <div class="pn-title-row"><h2>${ICONS.pickaxe} Dulkan kalvė</h2>
        <span class="pn-count-box">${ICONS.coin} ${this.state.gold} · ${ICONS.crystal} ${this.oreCount}</span></div>
      <p class="pn-shop-note">Nauji daiktai atsiranda keliant lygį. Nupirktas daiktas keliauja į Krepšį — užsidėk jį ten arba Herojaus lange.</p>
      ${shopRows}
      <h2 class="pn-shop-head">Tobulinimas iki +${GEAR_MAX_UPGRADE}</h2>
      ${upgradeRows || '<p>Užsidėk daiktą, tada galėsi jį tobulinti.</p>'}`;
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-buy]').forEach((button) =>
      button.addEventListener('click', () => {
        const slot = button.dataset['buy'] as GearSlotId;
        const offer = shopOffers(this.gear, this.state.level).find((entry) => entry.slot === slot);
        if (!offer) return;
        const beforePower = this.heroPower();
        const result = buyGear(this.gear, slot, offer.tier, this.state.level, this.state.gold);
        if (!result.ok) {
          this.toast(result.reason === 'gold' ? 'Neužtenka aukso' : result.reason === 'owned' ? 'Jau turi' : `Reikia ${offer.unlockLevel} lygio`);
          return;
        }
        this.state.gold -= offer.price;
        // Equip straight away when the slot is empty or weaker, so the
        // purchase is felt at once; the old piece stays in the bag.
        const current = equippedPiece(this.gear, slot);
        if (!current || current.tier < offer.tier) {
          equipGear(this.gear, result.piece.id);
          this.hp = Math.min(this.heroMaxHp(), this.hp + gearPieceStats(result.piece).maxHp);
        }
        sfx('coin');
        this.toast(`${gearName(slot, offer.tier, this.heroKind)} · Kovos galia ${beforePower} → ${this.heroPower()}`);
        this.save(); this.renderSmithPanel(); this.refreshUi();
      }));
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-upgrade]').forEach((button) =>
      button.addEventListener('click', () => {
        const piece = pieceById(this.gear, button.dataset['upgrade'] ?? '');
        if (!piece) return;
        const beforePower = this.heroPower();
        const result = upgradeGear(this.gear, piece.id, this.state.gold, this.oreCount);
        if (!result.ok) {
          this.toast(result.reason === 'ore' ? 'Neužtenka rūdos — kask Shoketh' : result.reason === 'gold' ? 'Neužtenka aukso' : 'Jau +10');
          return;
        }
        this.state.gold -= result.cost.gold;
        this.oreCount -= result.cost.ore;
        sfx('levelup');
        this.toast(`${gearName(piece.slot, piece.tier, this.heroKind)} +${piece.upgrade} · Kovos galia ${beforePower} → ${this.heroPower()}`);
        this.save(); this.renderSmithPanel(); this.refreshUi();
      }));
  }
  private renderHeroPanel(): void {
    if (!this.sheetBody) return;
    const stats = heroStats(this.state.level, this.heroKind);
    const xpPct = Math.round(Math.min(1, this.state.xp / stats.xpNeeded) * 100);
    const slot = (slotId: GearSlotId): string => {
      const piece = equippedPiece(this.gear, slotId);
      const rarity = piece ? gearRarity(piece.tier) : 'empty';
      return `<button type="button" class="pn-slot ${rarity}${this.selectedSlot === slotId ? ' selected' : ''}" data-slot="${slotId}" title="${GEAR_SLOT_NAMES[slotId]}">${this.slotIcon(slotId)}${piece && piece.upgrade > 0 ? `<span class="pn-count">+${piece.upgrade}</span>` : ''}</button>`;
    };
    const selected = equippedPiece(this.gear, this.selectedSlot);
    const inBag = this.gear.owned.filter((piece) => piece.slot === this.selectedSlot && piece.id !== selected?.id)
      .sort((a, b) => b.tier - a.tier)[0];
    const detail = selected
      ? `<span class="pn-sel-icon ${gearRarity(selected.tier)}">${this.slotIcon(selected.slot)}</span>
         <span class="pn-sel-text"><b class="${gearRarity(selected.tier)}-text">${gearName(selected.slot, selected.tier, this.heroKind)}${selected.upgrade > 0 ? ` +${selected.upgrade}` : ''}</b>
         <small>${RARITY_NAMES[gearRarity(selected.tier)]} · ${gearStatsText(gearPieceStats(selected))}<br>Tobulinti gali pas Dulkan iki +10</small></span>
         <button type="button" class="pn-btn" data-act="unequip">Nuimti</button>`
      : inBag
        ? `<span class="pn-sel-icon ${gearRarity(inBag.tier)}">${this.slotIcon(inBag.slot)}</span>
           <span class="pn-sel-text"><b>${gearName(inBag.slot, inBag.tier, this.heroKind)}</b>
           <small>Krepšyje · ${gearStatsText(gearPieceStats(inBag))}</small></span>
           <button type="button" class="pn-btn" data-act="equip-bag" data-piece="${inBag.id}">Uždėti</button>`
        : `<span class="pn-sel-text"><b>${GEAR_SLOT_NAMES[this.selectedSlot]}: tuščia</b>
           <small>${this.selectedSlot === 'weapon' && !this.hasWeapon ? 'Užduotis: Pirmas plienas — eik pas Dulkan' : 'Nusipirk pas Dulkan kalvėje'}</small></span>`;
    this.sheetBody.innerHTML = `
      <div class="pn-hero-head"><span class="pn-hero-name">Bevardis</span>
        <span class="pn-hero-class">${this.className()}</span>
        <span class="pn-hero-level">Lygis ${this.state.level}</span>
        <span class="pn-xpbar"><span style="width:${xpPct}%"></span></span></div>
      <div class="pn-power"><span>⚔ Kovos galia</span><b>${this.heroPower()}</b></div>
      <div class="pn-hero-grid">
        <div class="pn-col">${slot('hood')}${slot('armor')}${slot('boots')}</div>
        <div class="pn-hero-stage"><div class="pn-hero-sprite hero-sprite-${this.heroKind}"></div></div>
        <div class="pn-col">${slot('weapon')}${slot('ring')}${slot('amulet')}</div>
      </div>
      <div class="pn-stats">
        <span>${ICONS.sword} ${this.heroDamage()}</span>
        <span>${ICONS.shield} ${Math.round(this.heroArmor() * 10) / 10}</span>
        <span>${ICONS.star} ${Math.round(this.heroCritChance() * 100)} %</span>
        <span>${ICONS.heart} ${this.heroMaxHp()}</span>
      </div>
      <div class="pn-skills">${SKILLS[this.heroKind].map((def, i) => {
        const unlocked = skillUnlocked(this.heroKind, i, this.state.level);
        return `<button type="button" class="pn-skill${unlocked ? '' : ' locked'}" data-skill-desc="${i}" title="${skillTooltip(def)}"><span class="skill-icons">${skillIconHtml(this.heroKind, i, def)}</span><span><b>${def.name}</b><small>${unlocked ? 'Atrakinta' : `Nuo lygio ${def.unlockLevel}`}</small></span></button>`;
      }).join('')}</div>
      <p class="pn-skill-desc">Paspausk gebėjimą – parodysiu, ką jis daro.</p>
      <p class="pn-shop-note">Patirtis ${this.state.xp}/${stats.xpNeeded} · kitas lygis: +${levelUpGains(this.heroKind).maxHp} gyvybės, +${levelUpGains(this.heroKind).damage} žala, talento taškas</p>
      <div class="pn-selected">${detail}</div>`;
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-skill-desc]').forEach((button) =>
      button.addEventListener('click', () => {
        const def = SKILLS[this.heroKind][Number(button.dataset['skillDesc'])];
        const desc = this.sheetBody?.querySelector<HTMLElement>('.pn-skill-desc');
        if (!def || !desc) return;
        sfx('click');
        this.sheetBody?.querySelectorAll('[data-skill-desc]').forEach((entry) =>
          entry.classList.toggle('skill-icon-active', entry === button));
        desc.textContent = `${def.name} (nuo lygio ${def.unlockLevel}): ${def.description}`;
      }));
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-slot]').forEach((button) =>
      button.addEventListener('click', () => {
        this.selectedSlot = button.dataset['slot'] as GearSlotId;
        this.renderHeroPanel();
      }));
    this.sheetBody.querySelector('[data-act="unequip"]')?.addEventListener('click', () => {
      unequipGear(this.gear, this.selectedSlot);
      this.hp = Math.min(this.hp, this.heroMaxHp());
      this.save(); this.renderHeroPanel(); this.refreshUi();
    });
    this.sheetBody.querySelector<HTMLButtonElement>('[data-act="equip-bag"]')?.addEventListener('click', (event) => {
      const piece = pieceById(this.gear, (event.currentTarget as HTMLButtonElement).dataset['piece'] ?? '');
      if (!piece) return;
      equipGear(this.gear, piece.id);
      this.hp = Math.min(this.heroMaxHp(), this.hp + gearPieceStats(piece).maxHp);
      sfx('click');
      this.save(); this.renderHeroPanel(); this.refreshUi();
    });
  }
  private bagItems(): { id: string; name: string; desc: string; rarity: string; icon: string; count: number }[] {
    const items: { id: string; name: string; desc: string; rarity: string; icon: string; count: number }[] = [];
    items.push({ id: 'pickaxe', name: 'Kirtiklis', desc: 'Rūdai kasti · Įrankis', rarity: 'common', icon: ICONS.pickaxe, count: 1 });
    for (const piece of this.gear.owned) {
      const worn = this.gear.equipped[piece.slot] === piece.id;
      items.push({
        id: `gear:${piece.id}`,
        name: `${gearName(piece.slot, piece.tier, this.heroKind)}${piece.upgrade > 0 ? ` +${piece.upgrade}` : ''}`,
        desc: `${GEAR_SLOT_NAMES[piece.slot]} · ${RARITY_NAMES[gearRarity(piece.tier)]} · ${gearStatsText(gearPieceStats(piece))}${worn ? ' · Užsidėtas' : ''}`,
        rarity: gearRarity(piece.tier), icon: this.slotIcon(piece.slot), count: 1,
      });
    }
    if (this.oreCount > 0) items.push({ id: 'ore', name: 'Rūda', desc: 'Dulkan tobulinimui · Paprasta', rarity: 'common', icon: ICONS.crystal, count: this.oreCount });
    if (this.elixirCount > 0) items.push({ id: 'elixir', name: 'Eliksyras', desc: 'Atstato gyvybes · Paprastas', rarity: 'common', icon: ICONS.heart, count: this.elixirCount });
    if (this.sapCount > 0) items.push({ id: 'sap', name: 'Sakai', desc: 'Gyvi sakai Lempai · Užduoties daiktas', rarity: 'common', icon: ICONS.leaf, count: this.sapCount });
    if ((this.questItems['key'] ?? 0) > 0) items.push({ id: 'key', name: 'Laukymės raktas', desc: 'Atrakina Orunash laukymę · Užduoties daiktas', rarity: 'rare', icon: ICONS.star, count: 1 });
    if ((this.questItems['rare'] ?? 0) > 0) items.push({ id: 'rare', name: 'Kibirkšties talismanas', desc: 'Retas daiktas iš Orunash', rarity: 'rare', icon: ICONS.crystal, count: 1 });
    return items;
  }
  private renderBagPanel(): void {
    if (!this.sheetBody) return;
    this.tryDeliverWaiting(); this.save();
    const items = this.bagItems();
    const selected = items.find((i) => i.id === this.selectedBag) ?? items[0];
    const piece = selected?.id.startsWith('gear:') ? pieceById(this.gear, selected.id.slice(5)) : null;
    const worn = piece ? this.gear.equipped[piece.slot] === piece.id : false;
    const cells = Array.from({ length: Math.max(15, items.length) }, (_, index) => {
      const item = items[index];
      if (!item) return '<div class="pn-cell empty"></div>';
      return `<button type="button" class="pn-cell ${item.rarity}${selected?.id === item.id ? ' selected' : ''}" data-item="${item.id}">${item.icon}<span class="pn-count">${item.count}</span></button>`;
    }).join('');
    this.sheetBody.innerHTML = `
      <div class="pn-title-row"><h2>${ICONS.bag} Krepšys</h2><span class="pn-count-box">${ICONS.bag} ${items.length}/30</span></div>
      <div class="pn-selected pn-bag-selected">
        ${selected ? `<span class="pn-sel-icon ${selected.rarity}">${selected.icon}<span class="pn-count">${selected.count}</span></span>
          <span class="pn-sel-text"><b>${selected.name}</b><small>${selected.desc}</small></span>
          ${piece && !worn ? `<button type="button" class="pn-btn" data-act="equip">Uždėti</button>
          <button type="button" class="pn-btn" data-act="sell">Parduoti ${gearSellValue(piece)}</button>` : ''}
          ${piece && worn ? '<button type="button" class="pn-btn" data-act="unequip">Nuimti</button>' : ''}`
        : '<span class="pn-sel-text"><b>Tuščia</b><small>Daiktų dar nėra</small></span>'}
      </div>
      <div class="pn-bag-grid">${cells}</div>`;
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-item]').forEach((button) =>
      button.addEventListener('click', () => { this.selectedBag = button.dataset['item'] ?? ''; this.renderBagPanel(); }));
    this.sheetBody.querySelector('[data-act="equip"]')?.addEventListener('click', () => {
      if (!piece) return;
      const beforePower = this.heroPower();
      equipGear(this.gear, piece.id);
      this.hp = Math.min(this.heroMaxHp(), this.hp + gearPieceStats(piece).maxHp);
      sfx('click');
      this.toast(`${gearName(piece.slot, piece.tier, this.heroKind)} · Kovos galia ${beforePower} → ${this.heroPower()}`);
      this.save(); this.renderBagPanel(); this.refreshUi();
    });
    this.sheetBody.querySelector('[data-act="unequip"]')?.addEventListener('click', () => {
      if (!piece) return;
      unequipGear(this.gear, piece.slot);
      this.hp = Math.min(this.hp, this.heroMaxHp());
      this.save(); this.renderBagPanel(); this.refreshUi();
    });
    this.sheetBody.querySelector('[data-act="sell"]')?.addEventListener('click', () => {
      if (!piece) return;
      const gold = sellGear(this.gear, piece.id);
      if (gold > 0) { this.state.gold += gold; sfx('coin'); this.toast(`Parduota už ${gold} aukso`); }
      this.save(); this.renderBagPanel(); this.refreshUi();
    });
  }
  private renderTalentsPanel(): void {
    if (!this.sheetBody) return;
    const defs = CLASS_TALENTS[this.heroKind];
    const branches = talentBranches(this.heroKind);
    const spent = this.talentRanks.reduce((a, b) => a + b, 0);
    const available = Math.max(0, this.state.level - spent);
    const req = TALENT_TIER_REQUIREMENTS;
    const header = `<div class="pn-talent-row pn-branch-row">${branches.map((b) => `<span class="pn-branch">${b}</span>`).join('')}</div>`;
    const rows = [0, 1, 2].map((row) => {
      const locked = spent < (req[row] ?? 0);
      const cells = [0, 1, 2].map((col) => {
        const index = row * 3 + col;
        const def = defs[index];
        return `<button type="button" class="pn-talent${locked ? ' locked' : ''}${this.selectedTalent === index ? ' selected' : ''}" data-talent="${index}" title="${def?.name ?? ''}">${def ? ICONS[def.icon] : ''}<span class="pn-count">${this.talentRanks[index] ?? 0}</span></button>`;
      }).join('');
      return `<div class="pn-talent-row">${cells}${locked ? `<span class="pn-lock-req">${ICONS.lock} ${spent}/${req[row]} ${ICONS.star}</span>` : ''}</div>`;
    }).join('');
    const sel = defs[this.selectedTalent];
    const rank = this.talentRanks[this.selectedTalent] ?? 0;
    const selLocked = spent < (req[Math.floor(this.selectedTalent / 3)] ?? 0);
    this.sheetBody.innerHTML = `
      <div class="pn-title-row"><h2>${ICONS.star} ${this.className()} talentai</h2><span class="pn-count-box">${ICONS.star} ${available}</span></div>
      ${header}${rows}
      <div class="pn-selected">
        <span class="pn-sel-text"><b>${sel?.name ?? ''}</b><small>${sel?.branch ?? ''} · ${sel?.desc ?? ''}</small>
        <span class="pn-dots">${Array.from({ length: TALENT_MAX_RANK }, (_, i) => `<i class="${i < rank ? 'on' : ''}"></i>`).join('')}</span></span>
        <button type="button" class="pn-btn pn-plus" data-act="plus" ${available <= 0 || rank >= TALENT_MAX_RANK || selLocked ? 'disabled' : ''}>+</button>
      </div>`;
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-talent]').forEach((button) =>
      button.addEventListener('click', () => { this.selectedTalent = Number(button.dataset['talent']) || 0; this.renderTalentsPanel(); }));
    this.sheetBody.querySelector('[data-act="plus"]')?.addEventListener('click', () => {
      const beforeMax = this.heroMaxHp();
      this.talentRanks[this.selectedTalent] = Math.min(TALENT_MAX_RANK, rank + 1);
      window.localStorage.setItem(`${SAVE_KEY}-talents-${this.heroKind}`, JSON.stringify(this.talentRanks));
      this.hp += Math.max(0, this.heroMaxHp() - beforeMax);
      sfx('levelup');
      this.renderTalentsPanel(); this.refreshUi();
    });
  }
  private renderMonstersPanel(): void {
    if (!this.sheetBody) return;
    const kills = this.state.kills;
    const bonus = Math.floor(kills / 100);
    const dots = (n: number): string =>
      `<span class="pn-dots">${[10, 50, 100].map((t) => `<i class="${n >= t ? 'on' : ''}"></i>`).join('')}</span>`;
    const row = (name: string, count: string, known: boolean, n: number): string => `
      <div class="pn-monster-row">
        <span class="pn-monster-portrait${known ? '' : ' unknown'}"></span>
        <span class="pn-sel-text"><b>${known ? name : '???'}</b>${dots(n)}</span>
        <span class="pn-monster-count">${count}</span>
      </div>`;
    this.sheetBody.innerHTML = `
      <div class="pn-title-row"><h2>${ICONS.book} Monstrai</h2><span class="pn-count-box">${ICONS.star} +${bonus} %</span></div>
      ${row('Shoilk', `${kills} / 100`, true, kills)}
      ${row('Kethzi', '? / 100', false, 0)}
      ${row('Kethgra', '? / 100', false, 0)}
      ${row('Kethtar', '? / 5', false, 0)}
      ${row('Orunash', '? / 5', false, 0)}`;
  }

  private layout = (): void => {
    const width = this.scale.width;
    const height = this.scale.height;
    this.groundScreenY = Math.round(Math.min(height * 0.66, height - BOTTOM_GAP - 220));
    const skyW = Math.min(118, width * 0.3);
    this.skyBackdrop?.setDisplaySize(skyW, skyW * 470 / 356).setPosition(width - skyW - 6, 116);
    const decor = this.skyDecor;
    if (decor) {
      decor.clear();
      decor.lineStyle(2, 0x2a1c22, 0.45);
      for (const [bx, by, bs] of [[92, 168, 0.55], [126, 186, 0.42], [58, 222, 0.48], [178, 238, 0.38]] as const) {
        decor.beginPath(); decor.arc(bx - 9 * bs, by, 9 * bs, Math.PI * 1.15, Math.PI * 1.85); decor.strokePath();
        decor.beginPath(); decor.arc(bx + 9 * bs, by, 9 * bs, Math.PI * 1.15, Math.PI * 1.85); decor.strokePath();
      }
    }
    for (const layer of this.layers) {
      const displayHeight = Math.max(300, this.groundScreenY - 92);
      const scale = displayHeight / layer.sourceHeight;
      layer.sprite.setSize(width, displayHeight).setTileScale(scale, scale)
        .setPosition(0, this.groundScreenY + 4 - displayHeight);
    }
    const haze = this.horizonHaze;
    if (haze) {
      haze.clear();
      const layerTop = this.groundScreenY + 4 - Math.max(300, this.groundScreenY - 92);
      const bandTop = layerTop - 70;
      const bandHeight = 190;
      const strips = 24;
      for (let i = 0; i < strips; i += 1) {
        const t = i / (strips - 1);
        const alpha = Math.sin(t * Math.PI) * 0.34;
        haze.fillStyle(0xe8a860, alpha);
        haze.fillRect(0, bandTop + (bandHeight * i) / strips, width, bandHeight / strips + 1);
      }
    }
    this.positionWorld();
  };

  private save(): void {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
    window.localStorage.setItem(`${SAVE_KEY}-ore`, String(this.oreCount));
    window.localStorage.setItem(`${SAVE_KEY}-quest`, String(this.questStage));
    window.localStorage.setItem(`${SAVE_KEY}-qkills`, String(this.questProgress));
    window.localStorage.setItem(`${SAVE_KEY}-qprogress`, String(this.questProgress));
    window.localStorage.setItem(`${SAVE_KEY}-qv`, String(QUEST_SAVE_VERSION));
    window.localStorage.setItem(`${SAVE_KEY}-qclaimed`, JSON.stringify(this.claimedQuests));
    window.localStorage.setItem(`${SAVE_KEY}-qpending`, JSON.stringify(this.pendingClaims));
    window.localStorage.setItem(`${SAVE_KEY}-has-weapon`, this.hasWeapon ? '1' : '0');
    window.localStorage.setItem(`${SAVE_KEY}-qitems`, JSON.stringify({ elixir: this.elixirCount, waiting: this.waitingItems, sap: this.sapCount, extra: this.questItems, houses: this.inspectedHouses, lanterns: this.foundLanterns, done: this.doneInteracts }));
    window.localStorage.setItem(`${SAVE_KEY}-gear`, JSON.stringify(this.gear));
    window.localStorage.setItem(`${SAVE_KEY}-bosses`, JSON.stringify(this.defeatedBosses));
    window.localStorage.setItem(`${SAVE_KEY}-reached`, JSON.stringify(this.reachedLocations));
    window.localStorage.setItem(`${SAVE_KEY}-secrets`, JSON.stringify(this.visitedSecrets));
  }

  private toast(message: string): void {
    if (!this.toastNode) return;
    this.toastNode.textContent = message;
    this.toastNode.classList.add('visible');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastNode?.classList.remove('visible'), 2200);
  }

  // Big centre banner so a reward can never be missed or silently lost.
  private showRewardBanner(title: string, lines: readonly string[]): void {
    if (!this.rewardNode) return;
    this.rewardNode.innerHTML = `<b>${title}</b>${lines.map((line) => `<span>${line}</span>`).join('')}`;
    this.rewardNode.classList.remove('hidden');
    window.clearTimeout(this.rewardTimer);
    this.rewardTimer = window.setTimeout(() => this.rewardNode?.classList.add('hidden'), 3200);
  }

  private questLabel(): string {
    const top = questQueue(this.questStage, this.questProgress, this.pendingClaims)[0];
    if (!top) return QUESTS[QUEST_DONE_STAGE]?.label ?? 'Užduotys įvykdytos';
    if (top.status === 'completed') return '✓ Atsiimk atlygį';
    return questBarLabel(top.quest, top.progress, this.state.level);
  }
  private applyQuestEvent(event: QuestEventType, target: string, amount = 1): boolean {
    const result = recordQuestEvent(
      { stage: this.questStage, kills: this.questProgress, progress: this.questProgress, claimed: this.claimedQuests, pending: this.pendingClaims },
      event, target, amount);
    this.questStage = result.stage; this.questProgress = result.progress; this.questKills = result.progress;
    this.claimedQuests = result.claimed; this.pendingClaims = result.pending;
    if (result.completedNow) {
      this.toast('Užduotis įvykdyta – atsiimk atlygį');
      this.showRewardBanner('Užduotis įvykdyta!', ['Paspausk auksinę juostą viršuje', 'ir atsiimk atlygį']);
      sfx('levelup');
    } else if (result.advanced) {
      const next = QUESTS[this.questStage];
      if (next) this.toast(`Nauja užduotis: ${next.title}`);
      // Collected items count even if gathered before the quest (flow rule).
      if (next?.id === 'gyvi-sakai' && this.sapCount >= 5) {
        this.sapCount -= 5;
        return this.applyQuestEvent('collect', 'sakai', 5);
      }
    }
    this.save(); this.refreshUi();
    return result.advanced;
  }

  /** HP bar: current/max plus the live regen rate while healing. */
  private updateHpBar(regenRate = 0): void {
    const maxHp = this.heroMaxHp();
    if (this.hpFill) {
      this.hpFill.style.width = `${Phaser.Math.Clamp(this.hp / maxHp, 0, 1) * 100}%`;
      this.hpFill.classList.toggle('regenerating', regenRate > 0);
    }
    if (this.hpText) this.hpText.textContent = `${Math.max(0, Math.ceil(this.hp))}/${maxHp}`;
    if (this.hpRegenText) {
      this.hpRegenText.textContent = regenRate > 0 ? `+${regenRate.toFixed(1)}/s` : '';
    }
  }

  private refreshUi(): void {
    const stats = heroStats(this.state.level, this.heroKind);
    this.updateHpBar();
    if (this.xpFill) this.xpFill.style.width = `${Phaser.Math.Clamp(this.state.xp / stats.xpNeeded, 0, 1) * 100}%`;
    if (this.levelBadge) this.levelBadge.textContent = String(this.state.level);
    if (this.goldText) this.goldText.textContent = this.state.gold >= 1000 ? `${(this.state.gold / 1000).toFixed(1)}K` : String(this.state.gold);
    if (this.elixirBtn) { const count = this.elixirBtn.querySelector('.sa-elixir-count'); if (count) count.textContent = String(this.elixirCount); this.elixirBtn.classList.toggle('empty', this.elixirCount <= 0); }
    if (this.questText) this.questText.textContent = this.questLabel();
    const queue = questQueue(this.questStage, this.questProgress, this.pendingClaims);
    this.questBar?.classList.remove('hidden-quest'); // quest bar always visible at top
    this.questBar?.classList.toggle('completed', queue[0]?.status === 'completed');
    if (this.questBadge) { this.questBadge.textContent = String(queue.length); this.questBadge.classList.toggle('hidden', queue.length < 2); }
    const quest = QUESTS[this.questStage];
    const target = quest?.event === 'talk' ? quest.target : '';
    for (const npc of this.npcs) npc.bang.setVisible(npc.name === target);
    for (const point of this.interacts) {
      const active = !point.done && quest?.event === 'interact' && quest.target === point.target;
      point.node.setVisible(active);
      point.bang.setVisible(active);
    }
    this.autoBtn?.classList.toggle('active', this.auto);
    this.skillBtns.forEach((button, index) => {
      button.classList.toggle('locked', !skillUnlocked(this.heroKind, index, this.state.level));
    });
  }

  private nearestNpc(): Npc | null {
    return nearestTalkNpc(this.npcs, this.heroX);
  }
  private nearestOre(): Ore | null {
    return this.ores.find((ore) => ore.hp > 0 && Math.abs(ore.x - this.heroX) < 62) ?? null;
  }
  private nearestEnemy(range: number, maxHeight = 110): Enemy | null {
    let best: Enemy | null = null;
    for (const enemy of this.enemies) {
      if (!this.isFoe(enemy)) continue;
      if (Math.abs(groundAt(enemy.x) - this.heroY) > maxHeight) continue;
      const dist = Math.abs(enemy.x - this.heroX);
      if (dist <= range && (!best || dist < Math.abs(best.x - this.heroX))) best = enemy;
    }
    return best;
  }

  private nearestInteract(): InteractPoint | null {
    const quest = QUESTS[this.questStage];
    if (!quest || quest.event !== 'interact') return null;
    return this.interacts.find((point) => !point.done && point.target === quest.target
      && Math.abs(point.x - this.heroX) < 95) ?? null;
  }
  private contextKind(): 'talk' | 'mine' | 'attack' | 'interact' {
    const enemy = this.nearestEnemy(1000);
    const enemyDist = enemy ? Math.abs(enemy.x - this.heroX) : null;
    const threatened = enemyDist !== null && enemyDist < 130;
    if (!threatened && (this.nearestGate() || this.nearestCampfire() || this.nearestSecret())) return 'interact';
    if (this.nearestInteract() && (enemyDist === null || enemyDist >= 80)) return 'interact';
    return resolveContextAction(
      this.nearestNpc() !== null,
      this.nearestOre() !== null,
      enemyDist,
    );
  }

  private jump(): void {
    if (!this.grounded || this.transitioning || this.animMachine.state === 'death') return;
    if (this.time.now < this.skillCastUntil || this.time.now < this.mineUntil) return;
    this.vy = -640;
    this.grounded = false;
    sfx('dodge');
  }

  private swing(): void {
    requestAnim(this.animMachine, { state: 'attack', until: this.time.now + 375 }, this.time.now);
    this.heroSprite.play(`${this.heroKind}-attack`, false);
    this.heroSprite.setFlipX(this.facing < 0);
    if (this.heroKind === 'assassin') this.heroLunge(6);
  }

  private castAnim(def: SkillDef, enemy: Enemy, index: number): void {
    this.facing = enemy.x >= this.heroX ? 1 : -1;
    const state = (`skill_${index + 1}`) as HeroAnimState;
    const until = this.time.now + SKILL_FX[def.kind].castLockMs;
    this.animMachine.until = 0;
    requestAnim(this.animMachine, { state, until }, this.time.now);
    this.heroSprite.play(castAnimKey(def.kind));
    this.skillCastUntil = until;
  }

  private heroLunge(distance: number, holdMs = 60): void {
    this.tweens.killTweensOf(this.heroSprite);
    this.heroSprite.setX(distance * this.facing);
    this.tweens.add({ targets: this.heroSprite, x: 0, delay: holdMs, duration: 130, ease: 'Quad.easeOut' });
  }

  private releaseBow(): void {
    this.heroSprite.play('archer-release', true);
    this.heroLunge(-4);
  }

  private get heroDown(): boolean { return this.animMachine.state === 'death' || this.transitioning; }

  private bodyY(enemy: Enemy): number {
    const hover = HOVERING_KINDS.has(enemy.kind) ? HOVER_OFFSET : 0;
    return groundAt(enemy.x) + hover - Math.max(14, enemy.height * 0.5);
  }
  private bodyOf(enemy: Enemy): FxPoint { return { x: enemy.x, y: this.bodyY(enemy) }; }

  private isFoe(enemy: Enemy): boolean {
    if (!enemy.alive || locationAt(enemy.homeX).id !== locationAt(this.heroX).id) return false;
    const gate = BOSS_GATES.find((entry) => entry.kind === enemy.kind);
    return !gate || bossGateStatus(gate, this.progress()).unlocked;
  }
  private foes(maxHeight = 110): Enemy[] {
    return this.enemies.filter((enemy) => this.isFoe(enemy) && Math.abs(groundAt(enemy.x) - this.heroY) < maxHeight);
  }

  private useElixir(): void {
    if (this.elixirCount <= 0) { this.toast('Neturi eliksyro — gauk už užduotis'); return; }
    if (this.hp >= this.heroMaxHp()) { this.toast('Gyvybės pilnos'); return; }
    this.elixirCount -= 1;
    const heal = Math.round(this.heroMaxHp() * 0.5);
    this.hp = Math.min(this.heroMaxHp(), this.hp + heal);
    this.floating(this.heroX, this.heroY - 96, `+${heal}`, '#7dffb0', 26, 900);
    sfx('levelup');
    this.save(); this.refreshUi();
  }

  private contextAction(heldMs = 0): void {
    if (this.transitioning || this.animMachine.state === 'death') return;
    if (this.sheet && !this.sheet.classList.contains('hidden')) return;
    const kind = this.contextKind();
    const questPoint = kind === 'interact' ? this.nearestInteract() : null;
    // Walking onward is the way to the next location; the stone tablet is
    // only a landmark. Fast travel lives in the Žemėlapis button.
    const gate = questPoint || kind !== 'interact' ? null : this.nearestGate();
    if (gate) {
      const status = bossGateStatus(gate, this.progress());
      if (status.unlocked) {
        this.toast(status.defeated ? `${gate.name} arena — gali kovoti dar kartą` : `${gate.name} arena atverta`);
        sfx('door');
      } else {
        this.toast(lockedGateMessage(status));
        sfx('click');
      }
      return;
    }
    const campfire = questPoint || kind !== 'interact' ? null : this.nearestCampfire();
    if (campfire) {
      this.hp = this.heroMaxHp();
      this.showRewardBanner('Laužas', [`${campfire.name} — gyvybės atstatytos. Po mirties atsigysi prie dabartinės lokacijos kelionės plokštės.`]);
      sfx('levelup');
      this.save(); this.refreshUi();
      return;
    }
    const secret = questPoint || kind !== 'interact' ? null : this.nearestSecret();
    if (secret) {
      const first = !this.visitedSecrets.includes(secret.id);
      if (first) {
        this.visitedSecrets.push(secret.id);
        const gold = 25 + this.state.level * 5;
        this.state.gold += gold;
        this.showRewardBanner(secret.secretName, [secret.secretLine, `+${gold} aukso`]);
        sfx('levelup');
        this.save(); this.refreshUi();
      } else this.toast(`${secret.secretName} — jau rasta`);
      return;
    }
    if (this.time.now < this.skillCastUntil || this.time.now < this.mineUntil) return;
    if (kind === 'interact') {
      const point = this.nearestInteract();
      if (!point) return;
      sfx('click');
      point.done = true;
      if (point.target === 'namas') this.inspectedHouses.push(point.x);
      if (point.target === 'žibintas') this.foundLanterns.push(point.x);
      this.doneInteracts.push(`${point.target}:${point.x}`);
      if (point.target === 'fakelas') this.hp = this.heroMaxHp();
      this.showRewardBanner(point.target === 'namas' ? 'Tuščias namas' : point.target === 'žibintas' ? 'Medkirčio žibintas' : point.target, [point.line]);
      this.applyQuestEvent('interact', point.target);
      const quest = QUESTS[this.questStage];
      if (quest?.event === 'interact') this.toast(`${quest.label} ${this.questProgress}/${quest.total}`);
      this.refreshUi();
      return;
    }
    if (kind === 'talk') {
      const npc = this.nearestNpc();
      if (!npc) return;
      sfx('click');
      this.showDialogue(npc.name, () => {
        if (npc.name === 'Dulkan' && this.questStage === 2) {
          this.grantItem('weapon');
          this.toast(`Gavai ginklą: ${this.weaponName()}`);
        }
        this.applyQuestEvent('talk', npc.name);
        if (npc.name === 'Dulkan') { this.renderSmithPanel(); this.showPanel('smith'); }
      });
      return;
    }
    const now = this.time.now;
    if (now < this.attackAt) return;
    if (kind === 'mine') {
      const ore = this.nearestOre();
      if (!ore) return;
      this.attackAt = now + 520;
      this.mineSwing(ore);
      return;
    }
    this.attackAt = now + Math.round(520 * (1 - this.effects().attackSpeedPct));
    this.swing();
    sfx(this.heroKind === 'mage' ? 'fire' : 'swing');
    const enemy = this.nearestEnemy((this.heroKind === 'assassin' ? 86 : 300) + this.effects().rangeBonus);
    if (enemy) {
      this.facing = enemy.x >= this.heroX ? 1 : -1;
      const fx = this.effects();
      const crit = Math.random() < this.heroCritChance();
      let amount = Math.round(this.heroDamage() * (crit ? 1.7 + fx.critDamagePct : 1));
      if (this.heroKind === 'archer') this.shootArrow(enemy, Math.round(amount * chargedShotMultiplier(heldMs)), crit || heldMs >= 600, heldMs >= 600);
      else if (this.heroKind === 'mage') this.castSpell(enemy, amount, crit);
      else {
        // Assassin: three-stab combo, third hit 150%.
        this.comboStep = nextComboStep(this.comboStep, this.comboAt, now);
        this.comboAt = now;
        amount = Math.round(amount * assassinComboMultiplier(this.comboStep));
        const step = this.comboStep;
        this.time.delayedCall(140, () => {
          if (!enemy.alive) return;
          const at = this.bodyOf(enemy);
          this.fx.play('slash', at.x, at.y, { facing: this.facing, scale: step === 2 ? 1 : 0.75 });
          sfx('hit');
          this.hitstop(step === 2);
          this.damageEnemy(enemy, amount, crit || step === 2);
        });
      }
    }
  }

  // Mining is its own animation for every class: pickaxe raised overhead and
  // driven into the ore. No attack animation, slash arc or projectile.
  private mineSwing(ore: Ore): void {
    const now = this.time.now;
    this.facing = ore.x >= this.heroX ? 1 : -1;
    this.mineUntil = now + MINE_SWING_MS;
    this.heroSprite.play(`${this.heroKind}-idle`, true);
    this.heroSprite.setFlipX(this.facing < 0);
    this.pickaxe.setVisible(true).setPosition(13 * this.facing, -30)
      .setRotation(pickaxeAngle(0, this.facing));
    sfx('swing');
    const swing = { t: 0 };
    this.tweens.add({
      targets: swing, t: 1, duration: MINE_SWING_MS, ease: 'Linear',
      onUpdate: () => {
        this.pickaxe.setPosition(13 * this.facing, -30)
          .setRotation(pickaxeAngle(swing.t, this.facing));
        this.heroSprite.setRotation(0.1 * this.facing * Math.sin(swing.t * Math.PI));
      },
      onComplete: () => {
        this.pickaxe.setVisible(false);
        this.heroSprite.setRotation(0);
      },
    });
    this.time.delayedCall(Math.round(MINE_SWING_MS * MINE_IMPACT_T), () => this.mineImpact(ore));
  }

  private mineImpact(ore: Ore): void {
    if (ore.hp <= 0) return;
    const now = this.time.now;
    ore.hp -= 1;
    ore.shakeUntil = now + 280;
    ore.node.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.time.delayedCall(70, () => ore.node.clearTint());
    ore.node.setScale(1.5 - (ore.maxHp - ore.hp) * 0.12);
    this.drawCracks(ore);
    this.oreChips(ore, ore.hp <= 0 ? 18 : 10);
    sfx('hit');
    if (ore.hp > 0) return;
    ore.respawnAt = now + 45000;
    ore.node.setVisible(false);
    ore.crack.setVisible(false);
    this.oreCount += 1;
    this.questOre += 1;
    this.floating(ore.x, groundAt(ore.x) - 62, '+1 rūda', '#F2BF4C');
    this.toast(`Rūda +1 (${this.oreCount})`);
    sfx('coin');
    this.save(); this.refreshUi();
  }

  private drawCracks(ore: Ore): void {
    const stage = crackStage(ore.hp, ore.maxHp);
    const g = ore.crack;
    g.clear();
    if (stage === 0) return;
    const lines: readonly (readonly [number, number, number, number])[] = stage === 1
      ? [[-4, -42, 2, -30], [2, -30, -3, -18], [2, -30, 9, -24]]
      : [[-4, -44, 2, -30], [2, -30, -5, -14], [2, -30, 12, -22], [-12, -34, -4, -26],
         [10, -40, 4, -28], [-2, -18, 6, -8], [12, -22, 15, -12]];
    g.lineStyle(2, 0x120d0a, 0.95);
    for (const [x0, y0, x1, y1] of lines) g.lineBetween(x0, y0, x1, y1);
    g.lineStyle(1, 0xd8c9a8, 0.55);
    for (const [x0, y0, x1, y1] of lines) g.lineBetween(x0 + 1, y0, x1 + 1, y1);
  }

  private oreChips(ore: Ore, count: number): void {
    const cx = ore.x - this.camX;
    const cy = this.groundScreenY + groundAt(ore.x) - 36;
    const colors = [0x9aa6b4, 0x6e7a88, 0xF2BF4C, 0xd8c9a8];
    for (let i = 0; i < count; i += 1) {
      const spark = i % 4 === 2;
      const chip = this.add.rectangle(cx, cy, spark ? 3 : 5, spark ? 3 : 4,
        colors[i % colors.length]).setDepth(26).setRotation(Math.random() * 3);
      const angle = -Math.PI * (0.15 + Math.random() * 0.7);
      const dist = 26 + Math.random() * 44;
      this.tweens.add({
        targets: chip,
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist + 34,
        alpha: 0, rotation: chip.rotation + 4,
        duration: 380 + Math.random() * 220, ease: 'Cubic.easeOut',
        onComplete: () => chip.destroy(),
      });
    }
    const flash = this.add.circle(cx, cy, 7, 0xffe9a8, 0.9).setDepth(26);
    this.tweens.add({ targets: flash, alpha: 0, scaleX: 2.2, scaleY: 2.2, duration: 180,
      onComplete: () => flash.destroy() });
  }

  private shootArrow(enemy: Enemy, amount: number, crit: boolean, charged = false): void {
    this.time.delayedCall(250, () => {
      if (this.heroDown) return;
      this.releaseBow();
      const from = { x: this.heroX + 30 * this.facing, y: this.heroY - 33 };
      const dist = Math.abs(enemy.x - from.x);
      this.fx.fly(charged ? 'arrow-gold' : 'arrow', from, () => this.bodyOf(enemy), {
        durationMs: Math.max(110, dist * 1.1), arc: Math.min(16, dist * 0.05),
        trail: charged ? [0xf2bf4c, 0xfff3c8] : [0xbfff9a], trailEveryMs: charged ? 18 : 34,
      }, (at) => {
        if (!enemy.alive) return;
        this.fx.play('spark', at.x, at.y, { tint: charged || crit ? 0xf2bf4c : 0xd8ffe2 });
        sfx('hit');
        this.hitstop(charged);
        this.damageEnemy(enemy, amount, crit);
      });
    });
  }
  private castSpell(enemy: Enemy, amount: number, crit: boolean): void {
    this.time.delayedCall(260, () => {
      if (this.heroDown) return;
      const from = { x: this.heroX + 30 * this.facing, y: this.heroY - 46 };
      this.fx.fly('bolt', from, () => this.bodyOf(enemy), {
        durationMs: Math.max(150, Math.abs(enemy.x - from.x) * 1.4), arc: 6, trail: [0x6fd8ff, 0x3a7ab8],
      }, (at) => {
        if (!enemy.alive) return;
        this.fx.play('boltpop', at.x, at.y);
        sfx('hit');
        this.hitstop(false);
        this.damageEnemy(enemy, amount, crit);
      });
    });
  }

  private hitstopUntil = 0;
  private hitstop(strong = false): void {
    if (strong) this.cameras.main.shake(130, 0.005);
    if (this.hitstopUntil > 0) return;
    this.hitstopUntil = this.time.now + HITSTOP_MS;
    this.setPace(0.08);
  }
  private setPace(scale: number): void {
    this.time.timeScale = scale;
    this.tweens.timeScale = scale;
    this.anims.globalTimeScale = scale;
  }
  private endHitstop(now: number): void {
    if (this.hitstopUntil === 0 || now < this.hitstopUntil) return;
    this.hitstopUntil = 0;
    this.setPace(1);
  }

  private marksOf(enemy: Enemy): number {
    return marksAt(enemy.marks, enemy.markUntil, this.time.now);
  }
  private refreshMarkPips(enemy: Enemy): void {
    const marks = this.marksOf(enemy);
    enemy.markPips.forEach((pip, i) => pip.setVisible(enemy.alive && i < marks));
  }
  private applyMark(enemy: Enemy): void {
    const next = addMark(this.marksOf(enemy), this.time.now);
    enemy.marks = next.marks;
    enemy.markUntil = next.until;
    this.refreshMarkPips(enemy);
  }
  private clearMarks(enemy: Enemy): void {
    enemy.marks = 0;
    enemy.markUntil = 0;
    this.refreshMarkPips(enemy);
  }

  private shadowDash(def: SkillDef, enemy: Enemy, amount: number): void {
    const { windupMs, palette } = SKILL_FX[def.kind];
    const { facing } = this;
    this.fx.gather(this.heroX, this.heroY - 28, palette, windupMs);
    this.time.delayedCall(windupMs, () => {
      if (this.heroDown) return;
      const startX = this.heroX;
      const { fromX, toX } = locationAt(startX);
      let landingX = Phaser.Math.Clamp(enemy.x + facing * 64, fromX + 40, toX - 40);
      for (const gate of BOSS_GATES) {
        if (facing > 0 && startX < gate.gateX && landingX >= gate.gateX
          && !bossGateStatus(gate, this.progress()).unlocked) landingX = gate.gateX - 4;
      }
      const targets = dashPathTargets(startX, landingX, this.foes(140));
      const hitDone = new Set<Enemy>();
      const state = { t: 0 };
      let lastPuffX = startX;
      this.fx.play('smoke', startX, this.heroY + 4, { facing, behind: true });
      sfx('dodge');
      this.tweens.add({
        targets: state, t: 1, duration: 240, ease: 'Sine.easeInOut',
        onUpdate: () => {
          this.heroX = startX + (landingX - startX) * state.t;
          this.heroY = groundAt(this.heroX);
          if (Math.abs(this.heroX - lastPuffX) > 34) {
            lastPuffX = this.heroX;
            this.fx.play('smoke', this.heroX - facing * 18, this.heroY + 2, { facing, scale: 0.5, behind: true });
          }
          for (const target of targets) {
            if (hitDone.has(target) || !target.alive || (this.heroX - target.x) * facing < -10) continue;
            hitDone.add(target);
            const at = this.bodyOf(target);
            this.fx.play('slash', at.x, at.y, { facing });
            this.fx.shards(at.x, at.y, [0xff5a6a, 0x8a1f2b], 7, 30);
            sfx('hit');
            this.hitstop(false);
            this.damageSkill(def, target, amount, false);
            if (target.alive) this.applyMark(target);
            else this.skillAt[0] = 0;
          }
        },
        onComplete: () => {
          this.heroX = landingX;
          this.heroY = groundAt(this.heroX);
          this.vy = 0; this.grounded = true;
          this.fx.play('smoke', landingX - facing * 10, this.heroY + 4, { facing, scale: 0.6, behind: true });
          this.refreshUi();
        },
      });
    });
  }

  private piercingArrow(def: SkillDef, amount: number): void {
    const { windupMs, palette } = SKILL_FX[def.kind];
    const { facing } = this;
    this.fx.gather(this.heroX + 32 * facing, this.heroY - 31, palette, windupMs);
    this.time.delayedCall(windupMs, () => {
      if (this.heroDown) return;
      this.releaseBow();
      sfx('swing');
      const from = { x: this.heroX + 32 * facing, y: this.heroY - 27 };
      const endX = this.heroX + def.range * facing;
      const hits = pierceHits(this.heroX, facing, def.range, this.foes(90), def.maxTargets);
      const hitDone = new Set<Enemy>();
      const durationMs = def.range * 1.05;
      const state = { t: 0 };
      this.fx.play('spark', from.x, from.y, { tint: palette[0] });
      const node = this.fx.sprite('pierce', from.x, from.y, { facing });
      this.tweens.add({
        targets: state, t: 1, duration: durationMs, ease: 'Linear',
        onUpdate: () => {
          const x = from.x + (endX - from.x) * state.t;
          node.setPosition(x - facing * 20, from.y).setAlpha(Math.min(1, (1 - state.t) * 6));
          for (const { target } of hits) {
            if (hitDone.has(target) || !target.alive || (x - target.x) * facing < 0) continue;
            hitDone.add(target);
            const at = this.bodyOf(target);
            this.fx.play('spark', at.x, at.y, { tint: palette[0], scale: 1.5 });
            this.fx.shards(at.x, at.y, palette, 8, 34);
            sfx('hit');
            this.hitstop(false);
            this.damageSkill(def, target, amount, false);
            if (target.alive) this.applyMark(target);
          }
        },
        onComplete: () => node.destroy(),
      });
    });
  }

  private fireball(def: SkillDef, enemy: Enemy, amount: number): void {
    const { windupMs, palette } = SKILL_FX[def.kind];
    const { facing } = this;
    const staff = { x: this.heroX + 20 * facing, y: this.heroY - 42 };
    this.fx.gather(staff.x, staff.y, palette, windupMs);
    const charge = this.fx.sprite('fireball', staff.x, staff.y, { facing, scale: 0.2 });
    this.tweens.add({ targets: charge, scale: 0.8, duration: windupMs, ease: 'Quad.easeIn', onComplete: () => charge.destroy() });
    this.time.delayedCall(windupMs, () => {
      if (this.heroDown) return;
      this.heroLunge(5);
      sfx('fire');
      this.fx.fly('fireball', staff, () => this.bodyOf(enemy), {
        durationMs: Math.max(180, Math.abs(enemy.x - staff.x) * 1.4), arc: 12, trail: palette, trailEveryMs: 16,
      }, (at) => {
        this.fx.play('firepop', at.x, at.y);
        this.fx.shards(at.x, at.y, palette, 14, def.radius * 0.8, 400);
        this.hitstop(true);
        sfx('fire');
        for (const { target } of explosionHits(at.x, def.radius, enemy, this.foes(), def.maxTargets)) {
          const frozen = target.behaviour !== 'boss' && isFrozenAt(target.frozenUntil, this.time.now);
          this.damageSkill(def, target, Math.round(flameMultiplier(amount, frozen)), frozen);
        }
      });
    });
  }

  private daggerFan(def: SkillDef, amount: number): void {
    const { windupMs } = SKILL_FX[def.kind];
    const pool = this.foes()
      .filter((target) => Math.abs(target.x - this.heroX) <= def.range)
      .sort((a, b) => (this.marksOf(b) - this.marksOf(a))
        || Math.abs(a.x - this.heroX) - Math.abs(b.x - this.heroX));
    if (pool.length === 0) return;
    const markedOnce = new Set<Enemy>();
    Array.from({ length: ASSASSIN_DAGGERS }, (_, i) => i).forEach((i) => {
      this.time.delayedCall(windupMs + i * 90, () => {
        const alive = pool.filter((entry) => entry.alive);
        const target = alive[i % Math.max(1, alive.length)];
        if (!target || this.heroDown) return;
        const side = target.x >= this.heroX ? 1 : -1;
        const from = { x: this.heroX + side * 30, y: this.heroY - 44 };
        const spread = (i - 2) * 9;
        sfx('swing');
        this.fx.fly('dagger', from, () => this.bodyOf(target), {
          durationMs: Math.max(130, Math.abs(target.x - from.x) * 0.95), arc: 10 - spread, trail: [0xd8414f, 0x6e6a80], trailEveryMs: 22,
        }, (at) => {
          if (!target.alive) return;
          const wasMarked = this.marksOf(target) > 0 && !markedOnce.has(target);
          this.fx.play('blood', at.x, at.y, { facing: side, scale: 0.7 });
          this.fx.play('spark', at.x, at.y, { scale: 0.7 });
          sfx('hit');
          this.hitstop(false);
          this.damageSkill(def, target, amount, false);
          if (wasMarked && target.alive) { markedOnce.add(target); this.applyMark(target); }
        });
      });
    });
  }

  private deathDance(def: SkillDef, amount: number): void {
    const now = this.time.now;
    const hideDelay = 180;
    this.invulnUntil = now + DEATH_DANCE_VANISH_MS + 260;
    this.skillCastUntil = Math.max(this.skillCastUntil, now + DEATH_DANCE_VANISH_MS + 320);
    this.fx.play('smoke', this.heroX, this.heroY + 6, { facing: this.facing });
    sfx('dodge');
    this.time.delayedCall(hideDelay, () => { this.vanishUntil = now + DEATH_DANCE_VANISH_MS; });
    const inReach = (): Enemy[] => this.foes().filter((target) => Math.abs(target.x - this.heroX) <= def.radius);
    for (let i = 0; i < 5; i += 1) {
      this.time.delayedCall(280 + i * 130, () => {
        const around = inReach();
        const target = around[i % Math.max(1, around.length)];
        const x = target ? target.x + (i % 2 === 0 ? -22 : 22) : this.heroX + (i % 2 === 0 ? -50 : 50);
        this.fx.play('smoke', x, groundAt(x) + 4, { scale: 0.5, facing: i % 2 === 0 ? 1 : -1 });
      });
    }
    this.time.delayedCall(DEATH_DANCE_VANISH_MS, () => {
      this.vanishUntil = 0;
      this.fx.play('smoke', this.heroX, this.heroY + 6, { facing: this.facing, scale: 0.8, behind: true });
      this.hitstop(true);
      sfx('swing');
      for (const target of inReach()) {
        const marks = this.marksOf(target);
        const at = this.bodyOf(target);
        const full = marks >= MARK_MAX;
        this.fx.play('cross', at.x, at.y, { facing: target.x >= this.heroX ? 1 : -1 });
        if (marks > 0) this.fx.play('blood', at.x, at.y, { scale: full ? 1.3 : 0.9, behind: true });
        this.fx.shards(at.x, at.y, [0xff5a6a, 0x8a1f2b, 0xffffff], full ? 16 : 9, full ? 58 : 38);
        this.clearMarks(target);
        this.damageSkill(def, target, Math.round(amount * detonationMultiplier(1, marks)), full);
      }
      this.refreshUi();
    });
  }

  private arrowRain(def: SkillDef, enemy: Enemy, amount: number): void {
    const { windupMs, palette } = SKILL_FX[def.kind];
    const { facing } = this;
    const reach = this.foes().filter((target) => Math.abs(target.x - this.heroX) <= def.range + 120);
    const marked = reach.filter((target) => this.marksOf(target) > 0)
      .sort((a, b) => this.marksOf(b) - this.marksOf(a));
    const group = reach.filter((target) => Math.abs(target.x - enemy.x) <= def.radius)
      .sort((a, b) => Math.abs(a.x - enemy.x) - Math.abs(b.x - enemy.x));
    const zones = (marked.length > 0 ? marked : group.length > 0 ? group : [enemy]).map((target) => ({ target, x: target.x }));
    for (const zone of zones) this.fx.groundMark(zone.x, groundAt(zone.x), 38, palette[0], windupMs + ARCHER_RAIN_MS + 260);
    this.time.delayedCall(windupMs, () => {
      if (this.heroDown) return;
      this.heroLunge(-3);
      sfx('swing');
      const bow = { x: this.heroX + 28 * facing, y: this.heroY - 58 };
      this.fx.play('spark', bow.x, bow.y, { tint: palette[0] });
      for (let i = 0; i < 3; i += 1) {
        const away = { x: bow.x + facing * (170 + i * 40), y: bow.y - 420 };
        this.fx.fly('arrow', bow, () => away, { durationMs: 330 + i * 40, trail: palette, trailEveryMs: 20 }, () => undefined);
      }
      const markedOnce = new Set<Enemy>();
      for (let i = 0; i < ARCHER_RAIN_ARROWS; i += 1) {
        const zone = zones[i % zones.length];
        if (!zone) continue;
        this.time.delayedCall(Math.round(((i + 1) / ARCHER_RAIN_ARROWS) * ARCHER_RAIN_MS) - 120, () => {
          const x = zone.x + ((i * 17) % 49) - 24;
          const groundY = groundAt(x);
          this.fx.fly('arrow-fall', { x: x - facing * 95, y: groundY - 380 }, () => ({ x, y: groundY - 13 }), {
            durationMs: 260, trail: palette, trailEveryMs: 12, fixedRotation: 0, flipX: facing < 0,
          }, (at) => {
            this.stickArrow(at, facing);
            const { target } = zone;
            if (!target.alive || Math.abs(target.x - zone.x) > 46) return;
            const body = this.bodyOf(target);
            target.slowUntil = this.time.now + ARCHER_RAIN_SLOW_MS;
            this.fx.play('spark', body.x, body.y, { tint: palette[0] });
            sfx('hit');
            this.damageSkill(def, target, amount, false);
            if (target.alive && !markedOnce.has(target)) { markedOnce.add(target); this.applyMark(target); }
          });
        });
      }
    });
  }

  private stickArrow(at: FxPoint, facing: number): void {
    const node = this.fx.sprite('arrow-fall', at.x, at.y, { facing, behind: true });
    this.tweens.add({ targets: node, alpha: 0, delay: 420, duration: 260, onComplete: () => node.destroy() });
  }

  private explosiveArrow(def: SkillDef, enemy: Enemy, amount: number): void {
    const { windupMs, palette } = SKILL_FX[def.kind];
    const { facing } = this;
    this.fx.gather(this.heroX + 34 * facing, this.heroY - 33, palette, windupMs);
    this.time.delayedCall(windupMs, () => {
      if (this.heroDown) return;
      this.releaseBow();
      sfx('swing');
      const from = { x: this.heroX + 32 * facing, y: this.heroY - 33 };
      const dist = Math.abs(enemy.x - from.x);
      this.fx.fly('arrow-fire', from, () => this.bodyOf(enemy), {
        durationMs: Math.max(160, dist * 1.1), arc: Math.min(26, dist * 0.1), trail: palette, trailEveryMs: 14, scale: 1.5,
      }, (at) => {
        sfx('hit');
        this.fx.play('spark', at.x, at.y, { tint: palette[0] });
        const stuck = this.fx.sprite('arrow-fire', at.x - facing * 8, at.y, { facing, scale: 1.5 });
        const fuse = { t: 0 };
        let center: FxPoint = at;
        this.fx.groundMark(at.x, groundAt(at.x), def.radius, palette[0], 200);
        this.tweens.add({
          targets: fuse, t: 1, duration: EXPLOSIVE_FUSE_MS, ease: 'Linear',
          onUpdate: () => {
            if (enemy.alive) center = this.bodyOf(enemy);
            const urgent = Math.floor(fuse.t * fuse.t * 14) % 2 === 1;
            stuck.setPosition(center.x - facing * 8, center.y);
            if (urgent) stuck.setTint(0xffffff).setScale(1.9); else stuck.clearTint().setScale(1.5);
          },
          onComplete: () => {
            stuck.destroy();
            this.fx.play('boom', center.x, center.y - 8, { scale: 1.4 });
            this.fx.shards(center.x, center.y, palette, 20, def.radius, 460);
            this.hitstop(true);
            sfx('fire');
            for (const { target } of explosionHits(center.x, def.radius, enemy, this.foes(), def.maxTargets)) {
              const marks = this.marksOf(target);
              this.clearMarks(target);
              this.damageSkill(def, target, Math.round(amount * detonationMultiplier(1, marks)), marks >= MARK_MAX);
            }
          },
        });
      });
    });
  }

  private frostRing(def: SkillDef, amount: number): void {
    const { windupMs, palette } = SKILL_FX[def.kind];
    const centerX = this.heroX;
    const waveMs = 430;
    this.fx.gather(centerX + 26 * this.facing, this.heroY - 62, palette, windupMs);
    this.fx.groundMark(centerX, this.heroY, def.radius, palette[0], windupMs + waveMs);
    this.time.delayedCall(windupMs, () => {
      if (this.heroDown) return;
      sfx('fire');
      this.cameras.main.shake(160, 0.003);
      for (let dist = 34, i = 0; dist <= def.radius; dist += 29, i += 1) {
        this.time.delayedCall(impactDelayMs(dist, def.radius / waveMs), () => {
          for (const side of [-1, 1]) {
            const x = centerX + side * dist;
            this.fx.play(i % 2 === 0 ? 'ice-a' : 'ice-b', x, groundAt(x) + 3, { facing: side, behind: i % 2 === 0 });
          }
        });
      }
      for (const { target } of areaHits(centerX, def.radius, this.foes(), def.maxTargets)) {
        this.time.delayedCall(impactDelayMs(target.x - centerX, def.radius / waveMs), () => {
          if (!target.alive || Math.abs(target.x - centerX) > def.radius + 24) return;
          this.freeze(target);
          const at = this.bodyOf(target);
          this.fx.shards(at.x, at.y, palette, 9, 34);
          this.hitstop(false);
          this.damageSkill(def, target, amount, false);
          if (target.alive) this.applyMark(target);
        });
      }
    });
  }

  private freeze(target: Enemy): void {
    const { slowBonusMs } = this.effects();
    const now = this.time.now;
    if (target.behaviour === 'boss') {
      target.frozenUntil = 0;
      target.slowUntil = now + FROST_SLOW_MS + slowBonusMs;
      return;
    }
    target.frozenUntil = now + FROST_FREEZE_MS + slowBonusMs;
    target.slowUntil = target.frozenUntil;
    target.strikeAt = 0;
    target.iceBlock?.destroy();
    const width = Math.max(40, target.sprite.frame.realWidth * target.scale * 0.55);
    const height = Math.max(40, target.height + 16);
    const block = this.add.sprite(0, 8, fxKey('iceblock'), 1).setOrigin(0.5, 1).setAlpha(0.72);
    block.setDisplaySize(Math.round(Math.max(width, height) * 1.25), Math.round(Math.max(width, height) * 1.1));
    target.node.add(block);
    target.iceBlock = block;
  }

  private updateIce(enemy: Enemy, time: number): void {
    const block = enemy.iceBlock;
    if (!block) return;
    const left = enemy.frozenUntil - time;
    if (enemy.alive && left > 0) {
      block.setFrame(left < 350 ? 2 : 1);
      return;
    }
    block.destroy();
    enemy.iceBlock = null;
    enemy.frozenUntil = 0;
    const at = this.bodyOf(enemy);
    this.fx.shards(at.x, at.y, SKILL_FX['frost-ring'].palette, 12, 38);
  }

  private starfall(def: SkillDef, enemy: Enemy, amount: number): void {
    const { windupMs, palette } = SKILL_FX[def.kind];
    const { facing } = this;
    const centerX = enemy.x;
    const groundY = groundAt(centerX);
    const fallMs = 420;
    const signMs = windupMs + STARFALL_DELAY_MS;
    this.fx.gather(this.heroX + 14 * facing, this.heroY - 66, palette, windupMs);
    this.time.delayedCall(windupMs, () => {
      if (this.heroDown) return;
      sfx('levelup');
      const rune = this.fx.sprite('rune', centerX, groundY, { scale: 0.2, alpha: 0.2, behind: true });
      this.tweens.add({ targets: rune, scale: 1, alpha: 1, duration: 260, ease: 'Back.easeOut' });
      this.time.delayedCall(signMs - windupMs, () => {
        this.tweens.killTweensOf(rune);
        rune.destroy();
      });
      this.time.delayedCall(STARFALL_DELAY_MS - fallMs, () => {
        const start = { x: centerX - facing * 330, y: groundY - 350 };
        this.fx.fly('star', start, () => ({ x: centerX - facing * 22, y: groundY - 34 }), {
          durationMs: fallMs, ease: 'Quad.easeIn', fixedRotation: 0, flipX: facing < 0, trail: palette, trailEveryMs: 10,
        }, () => {
          this.fx.play('impact', centerX, groundY + 6);
          this.fx.play('boltpop', centerX, groundY - 30, { scale: 2 });
          this.fx.shards(centerX, groundY - 20, palette, 24, def.radius, 520);
          this.hitstop(true);
          this.cameras.main.shake(260, 0.009);
          sfx('bossHit');
          for (const { target } of explosionHits(centerX, def.radius, enemy, this.foes(), def.maxTargets)) {
            const marks = this.marksOf(target);
            this.clearMarks(target);
            this.damageSkill(def, target, Math.round(amount * detonationMultiplier(1, marks)), marks >= MARK_MAX);
          }
        });
      });
    });
  }

  private useSkill(index: number): void {
    if (this.transitioning || this.animMachine.state === 'death') return;
    if (this.sheet && !this.sheet.classList.contains('hidden')) return;
    if (!this.grounded || this.time.now < this.mineUntil || this.time.now < this.skillCastUntil) return;
    const def = SKILLS[this.heroKind][index];
    if (!def) return;
    if (!skillUnlocked(this.heroKind, index, this.state.level)) {
      this.toast(`${def.name} – nuo lygio ${def.unlockLevel} (dabar ${this.state.level})`);
      return;
    }
    const now = this.time.now;
    if (now < (this.skillAt[index] ?? 0)) return;
    // Validate with the same geometry the impact uses, so cooldown is
    // never consumed by a cast that cannot hit anything.
    const effDef: SkillDef = { ...def, range: def.range + this.effects().rangeBonus };
    const selfArea = def.kind === 'death-dance' || def.kind === 'frost-ring';
    const enemy = selfArea
      ? this.nearestEnemy(def.radius)
      : this.nearestEnemy(effDef.range);
    if (!enemy) { this.toast(selfArea ? 'Nėra priešo aplink' : 'Nėra priešo šalia'); return; }
    this.chargeStart = 0; this.chargePointer = -1; // skill cancels archer charge
    this.skillCdTotal[index] = Math.max(1, Math.round(def.cooldownMs * (1 - this.effects().skillCooldownPct)));
    this.skillAt[index] = now + this.skillCdTotal[index];
    const amount = Math.round(this.heroDamage() * def.damageMultiplier * (1 + this.effects().skillDamagePct));
    this.castAnim(def, enemy, index);
    switch (def.kind) {
      case 'shadow-dash': this.shadowDash(effDef, enemy, amount); break;
      case 'dagger-fan': this.daggerFan(effDef, amount); break;
      case 'death-dance': this.deathDance(effDef, amount); break;
      case 'piercing-arrow': this.piercingArrow(effDef, amount); break;
      case 'arrow-rain': this.arrowRain(effDef, enemy, amount); break;
      case 'explosive-arrow': this.explosiveArrow(effDef, enemy, amount); break;
      case 'fireball': this.fireball(effDef, enemy, amount); break;
      case 'frost-ring': this.frostRing(effDef, amount); break;
      case 'starfall': this.starfall(effDef, enemy, amount); break;
    }
    this.refreshUi();
  }

  private damageSkill(def: SkillDef, enemy: Enemy, amount: number, crit = false): void {
    const capped = enemy.behaviour === 'boss' ? amount : cappedSkillDamage(amount, enemy.maxHp, def.maxHpFraction);
    this.damageEnemy(enemy, capped, crit);
  }
  private damageEnemy(enemy: Enemy, amount: number, crit = false): void {
    if (!enemy.alive) return;
    const gate = BOSS_GATES.find((entry) => entry.kind === enemy.kind);
    if (gate && !bossGateStatus(gate, this.progress()).unlocked) {
      if (this.time.now >= this.gateToastAt) {
        this.gateToastAt = this.time.now + 3000;
        this.toast(lockedGateMessage(bossGateStatus(gate, this.progress())));
      }
      return;
    }
    this.lastCombatAt = this.time.now;
    if (enemy.kind === 'kethtar' && enemy.bossMode === 'tired') amount = Math.round(amount * KETHTAR_TIRED_DAMAGE_MULT);
    if (enemy.kind === 'dulilk' && (this.heroX - enemy.x) * (enemy.sprite.flipX ? -1 : 1) > 0) { amount = 1; this.floating(enemy.x, groundAt(enemy.x) - 70, 'Kiautas!', '#9adcff'); }
    if (enemy.kind === 'oruzi' && this.doneInteracts.filter((d) => d.startsWith('fakelas:')).length < 5) { amount = 1; this.floating(enemy.x, groundAt(enemy.x) - 100, 'Uždek fakelus!', '#ffb03a'); }
    if (enemy.kind === 'veizi' && this.time.now >= this.veiziStealAt && Math.random() < 0.25) { this.veiziStealAt = this.time.now + 5000; const i = Math.floor(Math.random() * 3); this.skillAt[i] = Math.max(this.skillAt[i] ?? 0, this.time.now + 5000); this.toast('Veizi pavogė gebėjimą 5 s!'); }
    enemy.hp -= amount;
    const lifesteal = this.effects().lifestealPct;
    if (lifesteal > 0 && this.hp > 0) this.hp = Math.min(this.heroMaxHp(), this.hp + amount * lifesteal);
    if (enemy.kind === 'orunash' && enemy.hp > 0 && !enemy.phase2 && orunashPhase(enemy.hp, enemy.maxHp) === 2) {
      enemy.phase2 = true;
      enemy.bossMode = 'hurt'; enemy.bossModeAt = this.time.now;
      enemy.sprite.play('orunash2-hurt', true);
      this.toast('Orunash užgesina šviesą!');
      sfx('bossHit');
    }
    const away = enemy.x >= this.heroX ? 1 : -1;
    enemy.sprite.setTint(0xff8a7a);
    this.time.delayedCall(90, () => { if (enemy.alive) enemy.sprite.clearTint(); });
    if (enemy.behaviour !== 'boss') {
      enemy.staggerUntil = this.time.now + 130;
      this.tweens.killTweensOf(enemy.sprite);
      enemy.sprite.setX(away * 7);
      this.tweens.add({ targets: enemy.sprite, x: 0, duration: 150, ease: 'Quad.easeOut' });
    }
    this.floating(enemy.x, this.bodyY(enemy) - enemy.height * 0.5 - 16, crit ? `${amount}!` : String(amount), crit ? '#F2BF4C' : '#F3E6C8');
    if (enemy.hp > 0) return;
    enemy.alive = false;
    this.clearMarks(enemy);
    enemy.fuseAt = 0;
    enemy.respawnAt = this.time.now + (enemy.behaviour === 'boss' ? BOSS_RESPAWN_MS : ENEMY_RESPAWN_MS);
    enemy.sprite.clearTint();
    enemy.sprite.setScale(enemy.scale);
    enemy.strikeAt = 0;
    this.updateIce(enemy, this.time.now);
    if (enemy.kind === 'orunash') enemy.sprite.play('orunash2-death', true);
    else {
      const at = this.bodyOf(enemy);
      enemy.sprite.anims.stop();
      enemy.sprite.setTint(0x5a4660);
      this.tweens.killTweensOf(enemy.sprite);
      this.tweens.add({ targets: enemy.sprite, x: away * 16, angle: away * 24, alpha: 0, scaleY: enemy.scale * 0.6, duration: enemy.behaviour === 'boss' ? 900 : 380, ease: 'Quad.easeIn' });
      this.fx.play('smoke', at.x, groundAt(enemy.x) + 4, { scale: enemy.behaviour === 'boss' ? 1.6 : 0.8 });
    }
    if (enemy.behaviour === 'boss') {
      enemy.bossMode = 'dead';
      if (!this.defeatedBosses.includes(enemy.kind)) this.defeatedBosses.push(enemy.kind);
      const gateDef = BOSS_GATES.find((entry) => entry.kind === enemy.kind);
      this.toast(gateDef ? `${enemy.name} nugalėtas! Atsiveria: ${gateDef.unlocksText}` : `${enemy.name} nugalėtas!`);
      sfx('levelup');
      this.save();
    }
    if (enemy.behaviour === 'split' && !enemy.splitChild) {
      for (const child of kethumSplit(enemy.maxHp)) {
        this.makeEnemy(enemy.kind === 'nashgra' ? 'shoilk' : 'kethum', Phaser.Math.Clamp(enemy.x + child.offsetX, 60, WORLD_W - 60),
          { hp: child.hp, scale: child.scale, splitChild: true, level: enemy.level });
      }
      this.toast('Kethum skilo į dvi!');
    }
    if (enemy.splitChild) {
      this.time.delayedCall(700, () => {
        enemy.node.destroy();
        const index = this.enemies.indexOf(enemy);
        if (index >= 0) this.enemies.splice(index, 1);
      });
    }
    enemy.hpBar.clear();
    this.state.kills += 1;
    this.state.gold += Math.round(enemy.gold * (1 + this.effects().goldPct));
    // All classes/skills/Auto funnel through damageEnemy, so counting here
    // covers every kill. Counts even before Dulkan (stage < 3).
    if (enemy.drop === 'sakai') {
      this.sapCount += 1;
      if (QUESTS[this.questStage]?.id === 'gyvi-sakai') {
        const before = this.questStage;
        this.applyQuestEvent('collect', 'sakai', this.sapCount);
        if (this.questStage !== before) this.sapCount = Math.max(0, this.sapCount - 5);
        else this.toast(`Sakai ${Math.min(this.sapCount, 5)}/5`);
      }
    }
    {
      const questBefore = QUESTS[this.questStage];
      const advanced = this.applyQuestEvent('kill', enemy.kind);
      if (!advanced && questBefore?.event === 'kill' && questBefore.target === enemy.kind && questBefore.total > 1) {
        this.toast(`${enemy.name} ${this.questProgress}/${questBefore.total}`);
      }
    }
    this.applyXp(Math.round((enemy.behaviour === 'boss' ? enemy.xp : xpForKill(enemy.level, this.state.level)) * (1 + this.effects().xpPct)));
    this.floating(enemy.x, groundAt(enemy.x) - enemy.height - 34, `+ ${enemy.drop}`, '#cfe3a8');
    this.floating(enemy.x, groundAt(enemy.x) - 104, `+${enemy.gold} auksas`, '#F2BF4C');
    this.save();
    this.refreshUi();
    this.time.delayedCall(enemy.behaviour === 'boss' ? 2400 : 700, () => enemy.node.setVisible(false));
  }

  // Floating combat text is pooled and pre-created at scene start:
  // creating a Phaser Text mid-combat eventually crashes the game
  // ("Texture key already in use" -> null context) during auto combat,
  // so floating() itself never creates one.
  private prewarmFloatPool(): void {
    for (let i = 0; i < 28; i += 1) {
      const node = this.add.text(0, 0, '', { fontFamily: FONT, fontSize: '22px', color: '#F3E6C8' })
        .setOrigin(0.5).setStroke('#17100c', 5).setVisible(false);
      this.floatLayer.add(node);
      this.floatPool.push(node);
    }
  }
  private floating(worldX: number, worldY: number, text: string, color: string, rise = 44, duration = 750): void {
    const node = this.floatPool.find((entry) => !entry.visible) ?? this.floatPool[0];
    if (!node) return;
    this.tweens.killTweensOf(node);
    const x = Phaser.Math.Clamp(worldX, this.camX + 30, this.camX + this.scale.width - 30);
    const stacked = this.floatPool.filter((entry) => entry.visible && Math.abs(entry.x - x) < 26 && Math.abs(entry.y - worldY) < 26).length;
    node.setText(text).setColor(color).setPosition(x, worldY - Math.min(3, stacked) * 17).setAlpha(1).setVisible(true);
    this.floatLayer.bringToTop(node);
    this.tweens.add({
      targets: node, y: node.y - rise, alpha: { from: 1, to: 0, ease: 'Cubic.easeIn' }, duration, ease: 'Cubic.easeOut',
      onComplete: () => node.setVisible(false),
    });
  }

  private drawZoneProps(gfx: Phaser.GameObjects.Graphics, width: number): void {
    const start = Math.floor(this.camX / 260) * 260;
    for (let wx = start; wx < this.camX + width + 300; wx += 260) {
      const x = wx - this.camX;
      const y = this.groundScreenY + groundAt(wx);
      const zone = zoneAt(wx).id;
      if (zone === 'umdul') {
        gfx.fillStyle(0x0a1420, 0.9);
        gfx.fillTriangle(x, 92, x + 34, 92, x + 17, 190 + (wx % 3) * 18);
        gfx.fillStyle(0x67d8e8, 0.75);
        gfx.fillTriangle(x + 88, y, x + 104, y - 54, x + 120, y);
        gfx.fillStyle(0xbfefff, 0.8);
        gfx.fillTriangle(x + 99, y - 18, x + 104, y - 54, x + 110, y - 18);
        gfx.lineStyle(5, 0x3a2a1c, 0.9);
        gfx.lineBetween(x + 170, y, x + 170, y - 92);
        gfx.lineBetween(x + 150, y - 92, x + 196, y - 92);
      } else if (zone === 'nashum') {
        gfx.fillStyle(0x1d4a3a, 0.55);
        gfx.fillEllipse(x + 110, y + 8, 210, 22);
        gfx.lineStyle(3, 0x315c3a, 0.95);
        for (let reed = 0; reed < 6; reed += 1) {
          const rx = x + 34 + reed * 13;
          gfx.lineBetween(rx, y, rx + (reed % 2 ? 7 : -5), y - 48 - (reed % 3) * 13);
        }
        gfx.fillStyle(0xd8e8c8, 0.16);
        gfx.fillEllipse(x + 150, y - 58, 190, 34);
      } else if (zone === 'veinash') {
        gfx.fillStyle(0x241820, 0.94);
        gfx.fillRect(x + 36, y - 132, 26, 132);
        gfx.fillRect(x + 150, y - 104, 24, 104);
        gfx.fillRect(x + 28, y - 146, 154, 18);
        gfx.fillStyle(0x120c10, 0.9);
        gfx.fillRect(x + 82, y - 82, 42, 82);
        gfx.fillStyle(0xf2bf4c, 0.85);
        gfx.fillCircle(x + 214, y - 72, 5);
        gfx.lineStyle(4, 0x17100c, 0.95);
        gfx.lineBetween(x + 214, y, x + 214, y - 68);
      }
    }
  }

  private positionWorld(): void {
    const width = this.scale.width;
    const height = this.scale.height;
    const place = locationAt(this.heroX);
    const span = place.toX - place.fromX;
    this.camX = Math.round(span <= width ? place.fromX - (width - span) / 2
      : Phaser.Math.Clamp(this.heroX - width * this.camLead, place.fromX, place.toX - width));
    this.fx.follow(this.camX, this.groundScreenY);
    this.floatLayer.setPosition(-this.camX, this.groundScreenY);
    this.edgeGfx.clear();
    this.edgeGfx.fillStyle(0x0b090d, 1);
    if (place.fromX > this.camX) this.edgeGfx.fillRect(0, 0, place.fromX - this.camX, height);
    if (place.toX < this.camX + width) this.edgeGfx.fillRect(place.toX - this.camX, 0, this.camX + width - place.toX, height);
    for (const { location, node } of this.edgeSigns) {
      const near = location.fromX === place.toX;
      node.setVisible(near);
      if (!near) continue;
      const status = walkStatus(location, this.progress());
      node.setText(status.open ? `${location.name}  ▶` : `${location.name}\n${status.reason}`)
        .setColor(status.open ? '#9be89b' : '#F2BF4C')
        .setPosition(location.fromX - this.camX - 10, this.groundScreenY + groundAt(location.fromX - 1) - 128);
    }
    for (const layer of this.layers) layer.sprite.tilePositionX = this.camX * layer.factor;
    this.skyBackdrop?.setX(this.scale.width - Math.min(118, this.scale.width * 0.3) - 6 - (this.camX * 0.015) % 24);
    this.skyDecor?.setX(-(this.camX * 0.08) % 60);
    const zone = zoneAt(this.heroX);
    if (zone.location.id !== this.locationId) {
      const first = this.locationId === '';
      this.locationId = zone.location.id;
      if (!first && !this.transitioning) this.showLocationBanner(zone.location);
    }
    if (zone.id !== this.zoneId || zone.location.id !== this.appliedLocationId) {
      this.zoneId = zone.id;
      this.appliedLocationId = zone.location.id;
      for (const layer of this.layers) {
        const active = layer.zone === zone.id || (zone.id === 'orutar' && layer.zone === 'shoketh');
        layer.sprite.setAlpha(active ? layer.baseAlpha : 0);
        if (active) layer.sprite.setTint(zone.tint);
      }
      this.skyBackdrop?.setAlpha(zone.id === 'orutar' || zone.id === 'shoketh' ? 0.38 : 0).setTint(zone.tint);
      this.horizonHaze?.setAlpha(zone.hazeAlpha);
    }
    const gfx = this.worldGfx;
    gfx.clear();
    // Black cobblestone ground + stone tiers
    for (const [from, to, top] of TIERS) {
      const x0 = from - this.camX;
      const x1 = to - this.camX;
      if (x1 < -40 || x0 > width + 40) continue;
      const y = this.groundScreenY + top;
      for (const location of LOCATIONS) {
        const segFrom = Math.max(from, location.fromX); const segTo = Math.min(to, location.toX);
        if (segTo <= segFrom) continue;
        gfx.fillStyle(location.ground, 1);
        gfx.fillRect(segFrom - this.camX, y, segTo - segFrom, height - y);
      }
      gfx.fillStyle(zoneAt((from + to) / 2).stone, 1);
      const startCol = Math.floor(from / 46);
      for (let col = startCol; col * 46 < to; col += 1) {
        for (let row = 0; row < 7; row += 1) {
          const cx = col * 46 - this.camX + (row % 2) * 23;
          const cy = y + 16 + row * 30;
          if (cy > height - BOTTOM_GAP + 30) break;
          gfx.fillEllipse(cx, cy, 42, 26);
        }
      }
      gfx.lineStyle(3, 0x3d3a33, 1);
      gfx.lineBetween(x0, y, x1, y);
    }
    this.drawZoneProps(gfx, width);
    for (const house of this.houses) {
      house.node.setPosition(house.x - this.camX, this.groundScreenY + 2);
      house.node.setVisible(house.x - this.camX > -320 && house.x - this.camX < width + 320);
    }
    for (const npc of this.npcs) npc.node.setPosition(npc.x - this.camX, this.groundScreenY + groundAt(npc.x));
    for (const point of this.interacts) point.node.setPosition(point.x - this.camX, this.groundScreenY + groundAt(point.x));
    for (const ore of this.ores) {
      const shakeLeft = ore.shakeUntil - this.time.now;
      const shakeX = shakeLeft > 0 ? Math.sin(this.time.now / 16) * 3 * (shakeLeft / 280) : 0;
      const ox = ore.x - this.camX + shakeX;
      const oy = this.groundScreenY + groundAt(ore.x) + 2;
      ore.node.setPosition(ox, oy);
      ore.crack.setPosition(ox, oy);
    }
    for (const enemy of this.enemies) {
      const hover = enemy.alive && HOVERING_KINDS.has(enemy.kind) ? HOVER_OFFSET + Math.sin(this.time.now / 240 + enemy.homeX) * 5 : 0;
      enemy.node.setPosition(enemy.x - this.camX, this.groundScreenY + groundAt(enemy.x) + hover);
      if (enemy.alive) {
        const barW = enemy.behaviour === 'boss' ? Math.round(enemy.height * 0.9) : 48;
        enemy.hpBar.clear();
        enemy.hpBar.fillStyle(0x17100c, 0.85);
        enemy.hpBar.fillRect(-barW / 2, -enemy.height - 10, barW, 6);
        enemy.hpBar.fillStyle(enemy.behaviour === 'boss' ? 0xf2bf4c : 0xd84a3a, 1);
        enemy.hpBar.fillRect(-barW / 2 + 1, -enemy.height - 9, (barW - 2) * Phaser.Math.Clamp(enemy.hp / enemy.maxHp, 0, 1), 4);
      }
    }
    const tNow = this.time.now;
    for (const entry of this.tabletNodes) {
      const x = entry.location.tabletX;
      entry.node.setPosition(x - this.camX, this.groundScreenY + groundAt(x));
      entry.node.setVisible(Math.abs(x - this.heroX) < width);
      entry.glow.clear();
      const pulse = 0.45 + 0.3 * Math.sin(tNow / 280 + x);
      entry.glow.fillStyle(0x8fd8ff, pulse);
      for (let i = 0; i < 4; i += 1) {
        const gy = -70 + ((tNow / 14 + i * 19 + x) % 62);
        entry.glow.fillRect(-8 + (i % 2) * 11, gy, 4, 4);
      }
    }
    for (const entry of this.campfireNodes) {
      const x = entry.location.campfireX ?? entry.location.spawnX;
      entry.node.setPosition(x - this.camX, this.groundScreenY + groundAt(x));
      entry.node.setVisible(Math.abs(x - this.heroX) < width);
      entry.flame.clear();
      const flick = Math.sin(tNow / 90 + x) * 2;
      entry.flame.fillStyle(0xe86a2a, 0.95);
      entry.flame.fillTriangle(-9, -6, 9, -6, flick, -30 - Math.abs(flick) * 2);
      entry.flame.fillStyle(0xf2bf4c, 0.95);
      entry.flame.fillTriangle(-5, -6, 5, -6, flick * 0.6, -21);
      entry.flame.fillStyle(0xfff3cf, 0.95);
      entry.flame.fillTriangle(-2, -6, 3, -6, 0, -13);
    }
    for (const entry of this.secretNodes) {
      const x = entry.location.secretX;
      entry.node.setPosition(x - this.camX, this.groundScreenY + groundAt(x));
      entry.node.setVisible(Math.abs(x - this.heroX) < width && !this.visitedSecrets.includes(entry.location.id));
    }
    for (const entry of this.gateNodes) {
      const x = entry.gate.gateX;
      const status = bossGateStatus(entry.gate, this.progress());
      entry.node.setPosition(x - this.camX, this.groundScreenY + groundAt(x));
      entry.node.setVisible(Math.abs(x - this.heroX) < width);
      entry.node.setAlpha(status.unlocked ? 0.35 : 1);
      entry.label.setText(status.unlocked ? entry.gate.name : `${entry.gate.name} · užrakinta`);
      entry.label.setColor(status.unlocked ? '#9be89b' : '#F2BF4C');
    }
    this.hero.setPosition(this.heroX - this.camX, this.groundScreenY + this.heroY);
    const casting = isCastTexture(this.heroSprite.texture.key);
    this.heroSprite.setOrigin(casting ? CAST_ORIGIN.x : HERO_ORIGIN_X, casting ? CAST_ORIGIN.y : HERO_ORIGIN_Y);
    this.heroSprite.setFlipX(this.facing < 0);
    this.hero.setVisible(this.time.now >= this.vanishUntil);
    // Orunash phase 2: screen extinguished, only his red eyes show
    const orunash = this.enemies.find((e) => e.kind === 'orunash');
    const dark = !!(orunash && orunash.alive && orunash.phase2 && Math.abs(this.heroX - orunash.x) < 560);
    if (this.darkRect) this.darkRect.setAlpha(dark ? 0.86 : 0);
    if (this.eyesGfx) {
      this.eyesGfx.clear();
      if (dark && orunash) {
        const headX = orunash.x - this.camX + (orunash.sprite.flipX ? -62 : 62);
        const headY = this.groundScreenY + groundAt(orunash.x) - 116;
        this.eyesGfx.fillStyle(0xff2a1a, 1);
        this.eyesGfx.fillCircle(headX - 5, headY, 3);
        this.eyesGfx.fillCircle(headX + 5, headY, 3);
        // faint light pool around the hero so controls stay readable
        this.eyesGfx.fillStyle(0xf2bf4c, 0.10);
        this.eyesGfx.fillCircle(this.heroX - this.camX, this.groundScreenY + this.heroY - 30, 74);
      }
    }
  }

  override update(time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs, 50) / 1000;
    this.endHitstop(time);
    if (this.sheet && !this.sheet.classList.contains('hidden')) { this.positionWorld(); return; }
    // Slow automatic HP regeneration: faster out of combat, a trickle in it.
    const aggroed = this.enemies.some((enemy) => this.isFoe(enemy)
      && Math.abs(enemy.x - this.heroX) < (enemy.behaviour === 'boss' ? 340 : enemy.behaviour === 'pinecone' ? 270 : 190)
      && Math.abs(this.heroY - groundAt(enemy.x)) < 90);
    const regenInput = {
      hp: this.hp, maxHp: this.heroMaxHp(),
      inCombat: isInCombat(time, this.lastCombatAt, aggroed),
      talentRegenPerSec: this.effects().regenPerSec,
    };
    const regenRate = regenPerSecond(regenInput);
    if (regenRate > 0) {
      this.hp = applyRegen(regenInput, dt);
      this.updateHpBar(regenPerSecond({ ...regenInput, hp: this.hp }));
    }
    let move = 0;
    const wantLeft = this.held.has('left') || this.keys.has('left');
    const wantRight = this.held.has('right') || this.keys.has('right');
    if (wantLeft && wantRight) move = this.lastMoveDir || 1;
    else if (wantLeft) move = -1;
    else if (wantRight) move = 1;
    if (this.transitioning || this.animMachine.state === 'death') move = 0;
    if (move === 0 && this.auto) {
      if (this.pendingClaims.length && time > this.autoClaimAt) {
        this.autoClaimAt = time + 4000;
        this.claimReward(this.pendingClaims[0] ?? '');
      }
      if (this.hp < this.heroMaxHp() * 0.35 && this.elixirCount > 0 && time > this.autoElixirAt) {
        this.autoElixirAt = time + 3000;
        this.useElixir();
      }
      const quest = QUESTS[this.questStage];
      let questX: number | null = null;
      if (quest?.event === 'talk') questX = this.npcs.find((npc) => npc.name === quest.target)?.x ?? null;
      else if (quest?.event === 'interact') {
        questX = this.interacts.filter((point) => !point.done && point.target === quest.target)
          .sort((a, b) => Math.abs(a.x - this.heroX) - Math.abs(b.x - this.heroX))[0]?.x ?? null;
      }
      const nearby = this.nearestEnemy(460);
      const questEnemy = quest && (quest.event === 'kill' || quest.event === 'collect')
        ? this.enemies.filter((enemy) => enemy.alive && (quest.event === 'collect' ? enemy.drop === quest.target : enemy.kind === quest.target))
          .sort((a, b) => Math.abs(a.x - this.heroX) - Math.abs(b.x - this.heroX))[0] ?? null
        : null;
      const enemy = questX !== null && !nearby ? null : (nearby ?? questEnemy);
      if (questX !== null && !enemy) {
        // Auto walks up to a quest NPC but never opens dialogue — talking
        // needs a manual press standing next to the person.
        const action = autoQuestAction(quest?.event === 'talk' ? 'talk' : 'interact', this.heroX, questX);
        if (action === 'move-left') move = -1;
        else if (action === 'move-right') move = 1;
        else if (action === 'interact' && time > this.autoInteractAt) { this.autoInteractAt = time + 1200; this.contextAction(); }
      } else if (enemy) {
        const dist = enemy.x - this.heroX;
        const stopAt = this.heroKind === 'assassin' ? 62 : this.heroKind === 'mage' ? 150 : 240;
        if (Math.abs(dist) > stopAt) move = Math.sign(dist);
        else {
          const marks = this.marksOf(enemy);
          const ready = [0, 1, 2].map((i) => time >= (this.skillAt[i] ?? 0));
          const unlocked = [0, 1, 2].map((i) => skillUnlocked(this.heroKind, i, this.state.level));
          const pick = this.heroKind === 'assassin' ? assassinAutoSkill(marks, ready, unlocked)
            : this.heroKind === 'archer' ? archerAutoSkill(marks, ready, unlocked)
            : mageAutoSkill(marks, ready, unlocked);
          if (pick >= 0 && Math.abs(dist) <= (SKILLS[this.heroKind][pick]?.range ?? 0)) this.useSkill(pick);
          else if (time >= this.attackAt && this.contextKind() === 'attack') this.contextAction();
        }
        if (Math.abs(dist) > stopAt && groundAt(this.heroX + move * 30) < this.heroY - 24 && this.grounded) this.jump();
      }
    }
    if (time < this.mineUntil || time < this.skillCastUntil) move = 0;
    if (move !== 0) {
      this.facing = move;
      let nextX = Phaser.Math.Clamp(this.heroX + move * 215 * (time < this.heroSlowUntil ? 0.45 : 1) * (1 + this.effects().moveSpeedPct + gearTotals(this.gear).moveSpeedPct) * dt, 50, WORLD_W - 50);
      const progress = this.progress();
      for (const gate of BOSS_GATES) {
        const status = bossGateStatus(gate, progress);
        if (!status.unlocked && this.heroX < gate.gateX && nextX >= gate.gateX) {
          nextX = gate.gateX - 4;
          if (this.time.now >= this.gateToastAt) {
            this.gateToastAt = this.time.now + 3000;
            this.toast(lockedGateMessage(status));
          }
        }
      }
      const place = locationAt(this.heroX);
      if (move > 0 && nextX >= place.toX - EDGE_MARGIN) { nextX = place.toX - EDGE_MARGIN; this.crossEdge(place, 1); }
      else if (move < 0 && nextX <= place.fromX + EDGE_MARGIN) { nextX = place.fromX + EDGE_MARGIN; this.crossEdge(place, -1); }
      const nextGround = groundAt(nextX);
      const blocked = nextGround < this.heroY - 20;
      if (blocked && this.grounded) this.jump();
      if (!blocked) this.heroX = nextX;
    }
    this.camLead += ((this.facing > 0 ? CAMERA_LEAD : 1 - CAMERA_LEAD) - this.camLead) * Math.min(1, dt * 3);
    const ground = groundAt(this.heroX);
    if (!this.grounded || this.heroY < ground) {
      this.vy += 1550 * dt;
      this.heroY += this.vy * dt;
      if (this.heroY >= ground) { this.heroY = ground; this.vy = 0; this.grounded = true; }
    } else {
      this.heroY += (ground - this.heroY) * Math.min(1, dt * 16);
      if (Math.abs(ground - this.heroY) < 0.5) this.heroY = ground;
    }
    const animState = resolveAnim(this.animMachine,
      { moving: move !== 0, grounded: this.grounded, dead: this.animMachine.state === 'death' }, time);
    if (animState === 'jump') {
      this.heroSprite.stop();
      this.heroSprite.setTexture(`${this.heroKind}-run`, jumpFrame(this.vy, this.heroKind));
    } else if (animState === 'run' || animState === 'idle') {
      const wanted = `${this.heroKind}-${animState}`;
      if (this.heroSprite.anims.currentAnim?.key !== wanted || !this.heroSprite.anims.isPlaying) {
        this.heroSprite.play(wanted, true);
      }
    } else if (animState === 'hurt' && this.heroSprite.anims.currentAnim?.key !== `${this.heroKind}-idle`) {
      this.heroSprite.play(`${this.heroKind}-idle`, true);
    }
    // attack/skill states: the attack sheet plays once and resolveAnim
    // returns to run/idle when the timed state expires — never stuck.
    // Enemies: placed, aggro close, leash home, respawn
    for (const enemy of this.enemies) {
      if (!enemy.alive) {
        if (respawnReady(time, enemy.respawnAt, this.heroX, enemy.homeX)) {
          enemy.alive = true; enemy.hp = enemy.maxHp; enemy.x = enemy.homeX; enemy.fuseAt = 0;
          this.clearMarks(enemy);
          enemy.bossMode = 'idle'; enemy.phase2 = false; enemy.chopHit = 0;
          enemy.sprite.clearTint();
          enemy.sprite.setScale(enemy.scale);
          enemy.sprite.setAlpha(enemy.kind === 'shonash' ? 0.42 : 1).setAngle(0).setPosition(0, 6);
          enemy.node.setVisible(true);
          enemy.sprite.play(`${enemy.kind}-idle`, true);
        }
        continue;
      }
      this.updateIce(enemy, time);
      const place = locationAt(enemy.homeX);
      if (place.id !== locationAt(this.heroX).id) continue;
      const dist = this.heroX - enemy.x;
      const homeDist = Math.abs(enemy.x - enemy.homeX);
      if (enemy.behaviour === 'boss') { this.updateBoss(enemy, time, dt); continue; }
      if (isFrozenAt(enemy.frozenUntil, time)) {
        if (enemy.sprite.anims.isPlaying) enemy.sprite.anims.pause();
        continue; // frozen solid 1.5 s, visually frozen too
      }
      if (enemy.sprite.anims.isPaused) enemy.sprite.anims.resume();
      if (time < enemy.staggerUntil) continue;
      if (enemy.strikeAt > 0) {
        if (time >= enemy.strikeAt) {
          enemy.strikeAt = 0;
          if (Math.abs(dist) <= enemy.attackRange + 12 && Math.abs(this.heroY - groundAt(enemy.x)) < 60) this.hurtHero(enemy.damage);
        }
        continue;
      }
      const aggroRange = enemy.behaviour === 'pinecone' ? 270 : 190;
      if (enemy.behaviour === 'explode' && enemy.fuseAt > 0) {
        // Fused: swell and flash, then explode (hero can run out of radius)
        const left = Math.max(0, enemy.fuseAt - time);
        enemy.sprite.setScale(enemy.scale * (1 + (1 - left / ORUILK_FUSE_MS) * 0.45));
        if (Math.floor(time / 90) % 2 === 0) enemy.sprite.setTint(0xffa63d);
        else enemy.sprite.clearTint();
        if (time >= enemy.fuseAt) this.explodeOruilk(enemy);
      } else if (enemy.kind === 'veigra' && Math.abs(dist) < 300 && this.facing === Math.sign(dist)) {
        if (enemy.sprite.anims.currentAnim?.key !== 'veigra-idle') enemy.sprite.play('veigra-idle', true);
      } else if (Math.abs(dist) < aggroRange && Math.abs(this.heroY - groundAt(enemy.x)) < 90) {
        if (enemy.kind === 'umketh' && Math.abs(dist) > 70) this.heroX += Math.sign(enemy.x - this.heroX) * 42 * dt;
        if (enemy.kind === 'umilk' && Math.abs(dist) < 80) this.heroSlowUntil = time + 700;
        enemy.sprite.setFlipX(dist < 0);
        if (enemy.behaviour === 'pinecone') {
          const action = kethilkAction(dist);
          if (action === 'throw') {
            if (time >= enemy.attackAt) {
              enemy.attackAt = time + enemy.attackCooldownMs;
              enemy.sprite.play(`${enemy.kind}-attack`, true);
              this.throwPinecone(enemy);
            } else if (!enemy.sprite.anims.isPlaying
              || (enemy.sprite.anims.currentAnim?.key !== `${enemy.kind}-idle`
                && enemy.sprite.anims.currentAnim?.key !== `${enemy.kind}-attack`)) enemy.sprite.play(`${enemy.kind}-idle`, true);
          } else {
            enemy.x += (action === 'retreat' ? -Math.sign(dist) : Math.sign(dist)) * enemy.speed * freezeSpeedFactor(enemy.frozenUntil, enemy.slowUntil, time, false) * dt;
            if (enemy.sprite.anims.currentAnim?.key !== `${enemy.kind}-run`) enemy.sprite.play(`${enemy.kind}-run`, true);
          }
        } else if (enemy.behaviour === 'explode' && oruilkShouldFuse(dist)) {
          enemy.fuseAt = time + ORUILK_FUSE_MS;
          enemy.sprite.play('oruilk-attack', true);
        } else if (Math.abs(dist) > enemy.attackRange) {
          enemy.x += Math.sign(dist) * enemy.speed * freezeSpeedFactor(enemy.frozenUntil, enemy.slowUntil, time, false) * dt;
          if (enemy.sprite.anims.currentAnim?.key !== `${enemy.kind}-run`) enemy.sprite.play(`${enemy.kind}-run`, true);
        } else if (time >= enemy.attackAt) {
          enemy.attackAt = time + enemy.attackCooldownMs;
          enemy.sprite.play(`${enemy.kind}-attack`, true);
          enemy.strikeAt = time + MOB_STRIKE_MS;
        } else if (!enemy.sprite.anims.isPlaying) enemy.sprite.play(`${enemy.kind}-idle`, true);
      } else if (homeDist > 6) {
        enemy.x += Math.sign(enemy.homeX - enemy.x) * enemy.speed * 0.8 * freezeSpeedFactor(enemy.frozenUntil, enemy.slowUntil, time, false) * dt;
        enemy.sprite.setFlipX(enemy.homeX < enemy.x);
        if (enemy.sprite.anims.currentAnim?.key !== `${enemy.kind}-run`) enemy.sprite.play(`${enemy.kind}-run`, true);
        enemy.hp = Math.min(enemy.maxHp, enemy.hp + 12 * dt);
      } else if (!enemy.sprite.anims.isPlaying
        || (enemy.sprite.anims.currentAnim?.key !== `${enemy.kind}-idle`
          && enemy.sprite.anims.currentAnim?.key !== `${enemy.kind}-attack`)) {
        enemy.sprite.play(`${enemy.kind}-idle`, true);
      }
      for (const other of this.enemies) {
        const gap = enemy.x - other.x;
        if (other !== enemy && other.alive && other.behaviour !== 'boss' && Math.abs(gap) < MOB_SPACING) {
          enemy.x += (gap === 0 ? (enemy.homeX >= other.homeX ? 1 : -1) : Math.sign(gap)) * 34 * dt;
        }
      }
      enemy.x = Phaser.Math.Clamp(enemy.x, place.fromX + 24, place.toX - 24);
    }
    for (const ore of this.ores) {
      if (ore.hp <= 0 && time >= ore.respawnAt) {
        ore.hp = ore.maxHp; ore.node.setScale(1.5).setVisible(true);
        ore.crack.clear(); ore.crack.setVisible(true);
      }
    }
    // Context action icon + skill cooldowns
    const kind = this.contextKind();
    const icon = kind === 'talk' || kind === 'interact' ? ICONS.talk : kind === 'mine' ? ICONS.pickaxe : this.weaponIcon();
    if (this.actionBtn && this.actionBtn.dataset['kind'] !== kind) {
      this.actionBtn.dataset['kind'] = kind;
      this.actionBtn.innerHTML = icon;
    }
    for (const enemy of this.enemies) {
      if (enemy.marks > 0 && time >= enemy.markUntil) this.clearMarks(enemy);
    }
    const anyFullMarks = this.enemies.some((e) => e.alive && this.marksOf(e) >= MARK_MAX);
    this.skillBtns.forEach((button, index) => {
      button.classList.toggle('mark-ready', index === 2 && anyFullMarks
        && skillUnlocked(this.heroKind, 2, this.state.level) && time >= (this.skillAt[2] ?? 0));
      const cd = button.querySelector<HTMLSpanElement>('.sa-skill-cd');
      const remaining = Math.max(0, (this.skillAt[index] ?? 0) - time);
      if (cd) {
        cd.style.height = `${Math.min(100, Math.round(remaining / (this.skillCdTotal[index] ?? 6000) * 100))}%`;
        cd.textContent = remaining > 0 ? String(Math.ceil(remaining / 1000)) : '';
      }
    });
    this.positionWorld();
  }
}
