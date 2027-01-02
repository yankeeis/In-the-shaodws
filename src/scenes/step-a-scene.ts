import Phaser from 'phaser';
import { MANUAL_BOSSES, SMITH_MAX_TIER, TROPHY_ICONS, TROPHY_NAMES, TROPHY_TIERS, addTrophies, emptyTrophies, forgeGear, forgePrice, parseTrophies, trophyDrop, trophyLabel } from '../game/trophies';
import type { TrophyTier, Trophies } from '../game/trophies';
import type { ChargeSource } from '../game/controls';
import { usesKeyboard } from '../ui/controls-guide';
import { imageByKey, sheetByKey } from '../assets/manifest';
import { damageAfterArmor, rawDamageFor, enemyStats, gainStepAXp, heroStats, levelUpGains, parseStepAState } from '../game/step-a';
import { GEAR_SLOTS, GEAR_SLOT_UNLOCK, STASH_CAPACITY, storeGear, storedPieces, takeGear, MOTH_HEART_ID, gearPieceText, grantMothHeart, wearsMothHeart, ownsTier, GEAR_MAX_UPGRADE, GEAR_SLOT_NAMES, RARITY_NAMES, buyGear, equipGear, equippedPiece, gearName, gearPieceName, gearPieceStats, gearPower, gearStatDiffs, gearRarity, gearSellValue, gearStatsText, gearTotals, parseGearState, pieceById, sellGear, shopOffers, unequipGear, upgradeCost, upgradeGear } from '../game/gear';
import type { GearPiece, GearSlotId, GearState } from '../game/gear';
import { unlocksAtLevel } from '../game/levelup';
import type { StepAEnemyKind, StepAState } from '../game/step-a';
import { ARENA_PLATFORM, ARENA_Y, MOTH_HEART_BONUS, MOTH_HEART_SAVE_SHARE, MORVENA_DEATH_MS, MORVENA_GUARD_MULT, MORVENA_LINES, MORVENA_UNLOCK_BOSS, MORVENA_OPEN_MULT, MORVENA_TEST_ENDLESS_HP, SKY_LIMIT_Y, TOWER_PLATFORMS, TOWER_X } from '../game/morvena';
import { MorvenaFight } from './morvena-fight';
import { UmbrakhFight } from './umbrakh-fight';
import { TOWN_HOUSES, houseLit } from '../game/town-lights';
import { Atmosphere } from './atmosphere';
import { Grass } from './grass';
import { NASHVEI_DIVE_MS, NASHVEI_DIVE_SPEED, NASHVEI_DIVE_TELEGRAPH_MS, NASHVEI_HINTS, NASHVEI_RECOVER_MS, NASHVEI_RING_SPEED, NASHVEI_RING_TELEGRAPH_MS, NASHVEI_WAIL_TELEGRAPH_MS, NASHVEI_WISP_COUNT, NASHVEI_WISP_GAP_MS, NASHVEI_WISP_SPEED, nashveiMove, nashveiPace, type NashveiMove } from '../game/nashvei';
import { GRADUL_HINTS, GRADUL_RECOVER_MS, GRADUL_ROLL_MS, GRADUL_ROLL_SPEED, GRADUL_ROLL_TELEGRAPH_MS, GRADUL_SLAM_TELEGRAPH_MS, GRADUL_SPIKES_TELEGRAPH_MS, gradulMove, gradulPace, type GradulMove } from '../game/gradul';
import { Reeds } from './reeds';
import { CaveProps } from './cave-props';
import { HeroDust } from './hero-dust';
import { HeroScarf } from './hero-scarf';
import { ZoneGround, hasPaintedGround } from './zone-ground';
import { HeroEmissive, HouseEmissive } from './hero-emissive';
import { loadSettings } from '../game/settings';
import type { TownHouse } from '../game/town-lights';
import { UMBRAKH_DEATH_MS, UMBRAKH_FRAME, UMBRAKH_LINES, UMBRAKH_SHEETS } from '../game/umbrakh';
import { setMood, sfx, toggleMute } from '../audio/sound';
import { hideLoading, trackSceneLoading } from '../ui/polish';
import { heroOrigin, isPaintedKey, loadHero, makeHeroAnims, paintHero } from './hero-sprite';
import { DaggerGlow } from './dagger-glow';
import { bladeGlowColor } from '../game/dagger-glow';
import type { HeroKind } from './hero-sprite';
import { CAST_ORIGIN, SkillFxLayer, castAnimKey, fxKey, isCastTexture, loadSkillFx, makeSkillFxAnims } from './skill-fx';
import type { FxPoint } from './skill-fx';
import { loadSession, saveSession } from '../game/session';
import { questStageOf, BAG_CAPACITY, QUESTS, QUEST_SAVE_VERSION, claimQuest, deliverItem, migrateQuestSave, parseQuestItems, questBarLabel, questQueue, QUEST_DONE_STAGE, CHAPTER_TWO_STAGE, NAME_STAGE, VEIKAI_STAGE, reconcileQuestInteractProgress, recordQuestEvent, sideQuestHint } from '../data/quests';
import type { QuestEventType } from '../data/quests';
import { OWN_SHADOW, OWN_SHADOW_FAREWELL, ownShadowLines, DIALOGUES, NPCS, QUEST_DIALOGUES, dialogueLinesFor, dialogueLine, npcPresent } from '../data/dialogues';
import type { NpcDef } from '../data/dialogues';
import { ENEMIES } from '../data/enemies';
import { SIDE_QUESTS, acceptReturnQuests, acceptSide, claimGlobal, claimSide, emptyCodex, globalTiers, inferCodex, parseCodex, randomNpcLine, recordCodexKill, recordSeen, recordSideMine, sideStatus } from '../game/codex-quests';
import type { CodexQuestState } from '../game/codex-quests';
import { codexPortrait } from '../game/codex-portrait';
import { RARE_MOBS } from '../data/shadows';
import type { ShadowDef } from '../data/shadows';
import { collectShadow, equipShadow, parseShadows, shadowById, shadowFrom, unreachableShadows } from '../game/shadows';
import type { ShadowState } from '../game/shadows';
import { renderShadows, shadowIconHtml } from '../ui/shadows-panel';
import { DODGE_COOLDOWN_MS, DODGE_MS, DODGE_PACE, DODGE_SAFE_MS, goldLeftBehind, isDoubleTap, lostGoldPlace, parseLostGold } from '../game/own-shadow';
import type { LostGold, TapState } from '../game/own-shadow';
import { HeroDouble, RareOutline, SHADOW_FORM_MS, SHADOW_VIOLET, ShadowFxLayer } from './shadow-fx';
import { ALL_MOB_PLACEMENTS, ORUILK_FUSE_MS, kethilkAction, kethumSplit, dulilkDamage, mobStats, oruilkBlastHits, oruilkShouldFuse, pineconeHits, xpForKill } from '../data/enemies';
import type { EnemyKind, MobBehaviour } from '../data/enemies';
import { COMBO_WAVE_MULTIPLIER, COMBO_WAVE_RADIUS, BACKSTAB_MULTIPLIER, BACKSTAB_RANGE, BACKSTAB_VANISH_MS, HOLD_BREAK_MS, HOLD_MS, ORB_RADIUS, backstabX, orbDamage, ARCHER_CHARGE_MS, ARCHER_RAIN_ARROWS, ARCHER_RAIN_MS, ARCHER_RAIN_SLOW_MS, ASSASSIN_DAGGERS, MARK_MAX, DEATH_DANCE_VANISH_MS, EXPLOSIVE_FUSE_MS, FIRST_SKILLS, FROST_FREEZE_MS, FROST_SLOW_MS, HITSTOP_MS, SKILLS, SKILL_FX, STARFALL_DELAY_MS, addMark, areaHits, arrowRainZones, archerAutoSkill, assassinAutoSkill, assassinComboMultiplier, chargedShotMultiplier, cappedSkillDamage, cooldownTotalAfterSteal, dashPathTargets, detonationMultiplier, explosionHits, flameMultiplier, freezeSpeedFactor, impactDelayMs, isFrozenAt, mageAutoSkill, marksAt, nextComboStep, pierceHits, skillUnlocked, slowFactorAt } from '../game/skills';
import type { SkillDef } from '../game/skills';
import { ANGRY_LINES, BROTHER_HOUSE_X, BROTHER_NAME, FLASK_DAMAGE_MULTIPLIER, FLASK_MAX, FLASK_PRICE, FORGIVE_LINES, BROTHER_FOUND_X, FOUND_BROTHER_LINES, NOTE_LINES, OFFER_LINES, ORE_BUNDLE, ORE_PRICE, SAVED_LINES, SHADE_LINES, brotherPoints, brotherTrades, curesReady, emptyBrother, oreLeft, parseBrother, smithDiscounted } from '../game/brother-quest';
import type { BrotherPoint, BrotherState } from '../game/brother-quest';
import { AIR_JUMPS, COMBO_SWING_ANIMS, FINISHER_BEHIND_PX, FINISHER_DAMAGE, FINISHER_HIT_MS, FINISHER_MS, PARRY_ANIM_MS, PARRY_COOLDOWN_MS, PARRY_CUE_MS, PARRY_STUN_MS, finisherFrame, finisherX, parries } from '../game/combat';
import { CHEST_ORE, MINE_IMPACT_T, MINE_SWING_MS, crackStage, mineImpactAllowed, mobOreDrop, parseOreCount, pickaxeAngle, resolveContextAction } from '../game/mining';
import { cameraXForLocation, enemyNodeVisible, heroCanTargetEnemy } from '../game/targeting';
import { beginCharge, endCharge, idleCharge, resolveMove } from '../game/controls';
import type { ChargeState } from '../game/controls';
import { autoQuestAction, canTalkToNpc, nearestTalkNpc } from '../game/dialogue';
import { GEAR_SETS, SET_HP_BONUS, SET_STUN_CHANCE, SET_STUN_COOLDOWN_MS, SET_STUN_MS, isSetKey, rollSetDrop, setPiecesWorn } from '../game/sets';
import { itemIconFile, itemIconHtml, namedItemIcon } from '../game/item-icons';
import { ELIXIR_BUNDLE, ELIXIR_MAX, ELIXIR_PRICE, buyElixirs } from '../game/ziveth-shop';
import { STATS, STAT_POINTS_PER_LEVEL, addStatPoint, emptyStats, freeStatPoints, loadStats, statEffects, talentGoldRefund } from '../game/stats';
import type { StatState } from '../game/stats';
import type { TalentEffects } from '../game/talents';
import { ARCHER_ICON_FILES, ASSASSIN_ICON_FILES, MAGE_ICON_FILES, availableSkillSprites, skillIconHtml, skillTooltip } from '../game/skill-sprites';
import { BOSS_STATS, KETHTAR_TIRED_DAMAGE_MULT, ORUNASH_CHARGE_MS, ORUNASH_CHARGE_TELEGRAPH_MS, ORUNASH_EMBER_COUNT, ORUNASH_EMBER_GAP_MS, ORUNASH_EMBER_SPEED, ORUNASH_FIRE_TELEGRAPH_MS, ORUNASH_GUARD_DAMAGE_MULT, ORUNASH_HINTS, ORUNASH_LINES, ORUNASH_TIRED_DAMAGE_MULT, ORUNASH_TIRED_MS, ORUNASH_WAVE_SPEED, ORUNASH_WAVE_TELEGRAPH_MS, orunashChargeSpeed, orunashMove, orunashPace, orunashPhase } from '../game/bosses';
import { KETHTAR_AXE_RANGE, KETHTAR_AXE_SPEED, KETHTAR_LONG_STUN_MS, KETHTAR_MOVES, KETHTAR_MOVES_BEFORE_TIRED, KETHTAR_PARRIES_FOR_LONG_STUN, KETHTAR_SLAM_JUMP_PX, KETHTAR_SLAM_REACH, KETHTAR_TEST_ENDLESS_HP, KETHTAR_TIRED_MS, KETHTAR_PHASE2_MOVES_BEFORE_TIRED, KETHTAR_PHASE2_SPEED, kethtarFeint, kethtarFrame, kethtarHold, kethtarMoveAt, kethtarStuckFrame, kethtarStunFrame, type KethtarMove } from '../game/kethtar';
import { SHOKETH_PLATFORMS, buildPlatforms, floorAt, sameLevel, parseOpenedChests, type Platform } from '../game/platforms';
import { AFTER_LINES, CHOICE_LINES, SILENCE_LINES, TRUTH_LINES, VEITAR_APPROACH_MS, VEITAR_GUARD_DAMAGE_MULT, VEITAR_LINES, VEITAR_NAME_HOLD_MS, VEITAR_NAME_WINDUP_MS, VEITAR_NO_POWERS, VEITAR_REST_MS, VEITAR_SPEAR_ID, VEITAR_THRUST_LENGTH, VEITAR_THRUST_MS, VEITAR_THRUST_TELEGRAPH_MS, VEITAR_TIRED_DAMAGE_MULT, VEITAR_WAVE_SPEED, VEITAR_WAVE_TELEGRAPH_MS, fightLetters, thrustHits, veitarMove, veitarPowers, veitarSpear } from '../game/veitar-boss';
import type { OrunashMove } from '../game/bosses';
import { applyRegen, isInCombat, regenPerSecond } from '../game/regen';
import { MAIN_BOSS_KINDS, bossGraveFile, bossGraveKey, bossRespawnReady, grantBossReward, isEncounterBoss, isMainBoss, mainBossGone, parseClaimedBossRewards, repeatBossAmount } from '../game/boss-encounters';
import type { MainBossKind } from '../game/boss-encounters';
import { GATE_CALM_MS, gateEdgeX, gateInReach, gateSide, spotBeforeGate, BOSS_INTRO_TIMING, arenaCameraX, arenaCrossingSide, arenaEntryX, arenaReturnX, bossArenaContent, bossGraveVisible, bossHeroSeparationX, bossLocationAtX, bossTriggerX, clampMobOutOfBossLocations, sameBossSide, bossVisibleInWorld, clampArenaHeroX, insideArena } from '../game/boss-arena';
import { showChapterEnd } from '../ui/chapter-end';
import { loadHeroName } from '../game/hero-name';
import { PATH_BOSS, loadPath } from '../game/hero-path';
import type { HeroPath } from '../game/hero-path';
import { memoryArtPath, memoryScene } from '../game/memories';
import { showUmbrakhChoice } from '../ui/umbrakh-choice';
import { parseUmbrakhFate } from '../game/umbrakh-fate';
import type { UmbrakhFate } from '../game/umbrakh-fate';
import { showPathChoice } from '../ui/path-choice';
import { namedGreeting } from '../data/chapter-one';
import { POWERS, REST_OF_NAME_GOLD, giveRest, keepPower, emptyLetters, letterCost, markedPrice, maskName, parseLetters, powerEffects, restoreLetters, sellPower } from '../game/name-letters';
import type { LetterState, PowerId } from '../game/name-letters';
import { renderVeitar } from '../ui/veitar-panel';
import {
  FIRST_TRADE_LINE, SIGHTING_CALM_MS, SIGHTING_FROM_QUEST, SIGHTING_MS, SIGHTING_NEAR, sightingX, FOUND_LINES, GATE_INSIDE_X, GATE_LINES, GATE_OUTSIDE_X, NIGHT_LINES, TABLET_LINES, TRAIL_END_X, TRAIL_SPEED, TRAIL_START_X,
  TRAIL_LOCATIONS, VEITAR_HINTS, VEITAR_QUEST_TITLE, gateBlocks, parseVeitarStep, startVeitarQuest, trailTarget,
} from '../game/veitar-quest';
import type { VeitarStep } from '../game/veitar-quest';
import { showBossLoading } from '../ui/boss-loading';
import type { BossLoadingOptions } from '../ui/boss-loading';
import type { BossArenaState } from '../game/boss-arena';
import { BOSS_LOCATIONS, LOCATIONS, bossLocationStatus, clampBossArenaX, travelStatuses, walkStatus, deathRespawnLocation, deathRespawnX, hasCampfire, locationAt, locationById, lockedBossMessage, parseDefeatedBosses, parseReachedLocations, setVeitarGate, VEITAR_GATE, ENEMY_RESPAWN_MS, BOSS_RESPAWN_MS, respawnReady } from '../game/locations';
import type { BossLocationDef, LocationDef, ProgressState } from '../game/locations';
import { DOUBLE_JUMP_FLIP_MS, assassinJumpFrame, createAnimMachine, jumpFrame, rollFrame, requestAnim, isStriking, resolveAnim } from '../game/animation-state';
import { writeSaveEntries } from '../game/reset';
import { INTERACTIVE_SPRITES, INTERACT_SPRITES, PROP_HEIGHTS, WORLD_PROPS, interactVisible, interactiveFile, interactiveKey, oreDisplaySize, secretSprite } from '../game/interactives';
import { LOCATION_TRANSITION, crossingArrivalX, locationTransitionContent } from '../game/location-transition';
import type { AnimMachine, HeroAnimState } from '../game/animation-state';
import { SHIELD_ICON, TALK_ICON } from '../ui/action-icons';
import { BOW_PRICE, bowRaw, buyBow, parseBow } from '../game/bow';
import type { BowState } from '../game/bow';

const SAVE_KEY = 'in-the-shadows-step-a-v1';
const FONT = '"Jersey 10", sans-serif';
const WORLD_W = 19500;
const FAR_OFFSETS: Readonly<Record<string, number>> = { 'orutar-far': 320, 'nashum-far': 233, 'veinash-far': 320 };
const STASH_X = 365;
const STASH_REACH = 44;
const STASH_HEIGHT = 56;
const STASH_GLOW_KEY = 'stash-glow';
const farScroll = (key: string, camX: number, factor: number): number => {
  const offset = FAR_OFFSETS[key];
  if (offset === undefined) return camX * factor;
  const start = LOCATIONS.find((location) => key.startsWith(zoneAt(location.fromX).id))?.fromX ?? 0;
  return offset + (camX - start) * factor;
};
const ZONE_KINDS = ['dulilk','shozi','dulzi','umzi','orudul','dultar','dulzigra','gradul','umilk','nashzi','nashilk','umketh','nashoru','umtar','umgra','nashvei','shotar','tarnash','veizi','shonash','veigra','nashgra','oruzi','umrenzi','renilk','saltar','tarren','veitar'] as const;
const ZONE_BOSSES = new Set(['dulzigra','gradul','umgra','nashvei','oruzi','tarren','veitar']);
const VEIKAI_HOUSES = [['a', 15504], ['b', 15715], ['c', 15952], ['a', 16166], ['b', 16377], ['a', 16588]] as const;
const HOUSE_WINDOWS = {
  a: { width: 168, height: 183, windows: [[93, 53, 23, 30]] },
  b: { width: 210, height: 244, windows: [[81, 108, 20, 27], [156, 108, 20, 27], [129, 188, 23, 30]] },
  c: { width: 221, height: 183, windows: [[76, 36, 20, 27], [166, 36, 20, 27], [82, 125, 53, 42]] },
} as const;
const VEIKAI_PEOPLE = ['tarkai', 'neira', 'duloru', 'umilka'] as const;
const mobOrigin = (kind: EnemyKind): readonly [number, number] =>
  kind === 'shovei' ? [UMBRAKH_FRAME.originX, UMBRAKH_FRAME.originY] : kind === 'kethtar' ? [128 / 256, 184 / 200] : kind === 'orunash' || kind === 'gradul' || kind === 'nashvei' ? [150 / 336, 220 / 232] : ZONE_BOSSES.has(kind) ? [96 / 192, 150 / 160] : ZONE_KINDS.includes(kind as typeof ZONE_KINDS[number]) ? [56 / 112, 90 / 96] : [48 / 112, 90 / 96];
const NAMELESS_SLASH_TINT = 0x8a1224;
const CLASS_ECHO_TINT = { assassin: 0xff5a7a, archer: 0x9be85a, mage: 0x7fb4ff } as const;
type Shot = 'orunash-ball' | 'nashvei-ring-shot' | 'nashvei-wisp-shot';

interface SoundWave { x: number; dir: 1 | -1; until: number; damage: number; hit: boolean; fire?: boolean; letters?: boolean }
const BOSS_KINDS: ReadonlySet<string> = new Set([...BOSS_LOCATIONS.map((gate) => gate.kind), VEITAR_GATE.kind]);
const zoneAt = (x: number): { id: string; name: string; subtitle: string; tint: number; ground: number; stone: number; hazeAlpha: number; location: LocationDef } => {
  const location = locationAt(x);
  return { id: location.zone, name: location.name, subtitle: location.subtitle,
    tint: location.tint, ground: location.ground, stone: location.stone,
    hazeAlpha: location.hazeAlpha, location };
};
const BOTTOM_GAP = 90;
const CAMERA_LEAD = 0.36;
const EDGE_MARGIN = 16;
const MOB_STRIKE_MS = 300;
const PROVOKED_MS = 9000;
const PROVOKED_PACE = 1.6;
const MOB_SPACING = 34;
const RENUM_SAFE_X = 16900;
const RENUM_SPACING = 58;
const HOVER_OFFSET = -34;
const HOVERING_KINDS: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['oruilk', 'shozi', 'umzi', 'nashilk', 'veizi']);

const BOW_DRAW_MS = 250;
const COMBO_FINISH_LOCK_MS = 480;
const COMBO_SWING_LOCK_MS: readonly number[] = [375, 300, COMBO_FINISH_LOCK_MS];
const BOW_SHOT_LOCK_MS = 480;
const BOW_TAP_MS = 150;
const BOW_LOOSE_LOCK_MS = 230;
const HOLD_TIPS = {
  archer: 'Palaikyk puolimo mygtuką – iššausi stiprią strėlę',
  assassin: 'Palaikyk puolimo mygtuką – dingsi ir kirsi priešui iš už nugaros',
  mage: 'Palaikyk puolimo mygtuką – paleisi sprogstantį kamuolį',
} as const;

const BOSS_GATE_HEIGHT = PROP_HEIGHTS['boss-gate-open'];

const ICONS = {
  gate: '<img class="item-icon" src="assets/interactives/boss-gate-open.png" alt="" />',
  sword: '<svg viewBox="0 0 24 24"><path d="M21 3l-1 5L10 18l-4-4L16 4z" fill="currentColor"/><path d="M4 12l8 8M7 17l-4 4" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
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
  perch: Platform | null;
  kind: EnemyKind; name: string; level: number; speed: number; height: number;
  attackRange: number; attackCooldownMs: number; drop: string; behaviour: MobBehaviour;
  fuseAt: number; splitChild: boolean; scale: number; slowUntil: number; xp: number;
  bossMode: string; bossModeAt: number; phase2: boolean; chargeDir: number; chargeHit: boolean; lanternAt: number; chopHit: number; chopReady: number;
  homeX: number; x: number; hp: number; maxHp: number;
  damage: number; gold: number; attackAt: number; respawnAt: number; alive: boolean; deathAt: number;
  marks: number; markUntil: number; frozenUntil: number; strikeAt: number; staggerUntil: number; provokedUntil: number; hookAt: number; sunk: number; iceBlock: Phaser.GameObjects.Sprite | null; markPips: Phaser.GameObjects.Image[];
  node: Phaser.GameObjects.Container; sprite: Phaser.GameObjects.Sprite; hpBar: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text | null; rare: RareOutline | null;
}
interface Ore { x: number; hp: number; maxHp: number; respawnAt: number; shakeUntil: number; node: Phaser.GameObjects.Image; crack: Phaser.GameObjects.Graphics; }
interface Npc { x: number; name: string; fromStage: number | undefined; untilStage: number | undefined; line: string; node: Phaser.GameObjects.Container; bang: Phaser.GameObjects.Text; }
interface InteractPoint { x: number; target: string; node: Phaser.GameObjects.Container; bang: Phaser.GameObjects.Text; img: Phaser.GameObjects.Image | null; done: boolean; line: string; respawnAt?: number | undefined; fadeUntil?: number | undefined }

const MORVENA_SHEETS = ['hover', 'dive', 'needles', 'dust', 'slam', 'tired', 'enrage', 'hurt', 'death'] as const;

// Stone tiers: [fromX, toX, topOffset] — negative is higher. Village flat at left.
const TIERS: readonly (readonly [number, number, number])[] = [
  [0, 980, 0], [980, 1220, -38], [1220, 1480, -76], [1480, 1760, -38],
  [1760, 2140, 0], [2140, 2400, -44], [2400, 2680, -88], [2680, 2980, -44], [2980, 4600, 0],
  [4600, 5400, 0], [5400, 5660, -38], [5660, 5920, -76], [5920, 8200, 0],
  [8200, 9000, 0], [9000, 9260, -34], [9260, 9520, -68], [9520, 11800, 0],
  [11800, 12600, 0], [12600, 12860, -38], [12860, 13120, -76], [13120, 17100, 0],
  [17100, 17380, -36], [17380, 17620, -68], [17620, WORLD_W, 0],
];
// Tier changes are ramps, not steps: the top eases over 110px centred on
// each boundary, so the drawn ground, hero, enemies and props all follow
// one continuous slope with no vertical discontinuity on screen.
const RAMP_HALF = 55;
const groundAt = (x: number): number => {
  let top = 0;
  for (const [from, to, tierTop] of TIERS) if (x >= from && x < to) top = tierTop;
  for (let i = 1; i < TIERS.length; i += 1) {
    const boundary = TIERS[i]![0];
    const before = TIERS[i - 1]![2];
    const after = TIERS[i]![2];
    if (before !== after && x > boundary - RAMP_HALF && x < boundary + RAMP_HALF) {
      const t = (x - (boundary - RAMP_HALF)) / (RAMP_HALF * 2);
      return before + (after - before) * (t * t * (3 - 2 * t));
    }
  }
  return top;
};

export class StepAScene extends Phaser.Scene {
  private state: StepAState = parseStepAState(null);
  private oreCount = 0;
  private brother: BrotherState = emptyBrother();
  private brotherNodes: { point: BrotherPoint; node: Phaser.GameObjects.Container }[] = [];
  private brotherHouse: Phaser.GameObjects.Image | null = null;
  private townHouses: { node: Phaser.GameObjects.Image; house: TownHouse; glow: HouseEmissive }[] = [];
  private stoneSkin = false;
  private airJumps = 0;
  private flipUntil = 0;
  private parryAt = -10000;
  private parryReadyAt = 0;
  private parried: Enemy | null = null;
  private platforms: readonly Platform[] = [];
  private platformNodes: { platform: Platform; image: Phaser.GameObjects.Image; chest: Phaser.GameObjects.Image | null }[] = [];
  private openedChests: string[] = [];
  private kethtarParries = 0;
  private kethtarFeintMs = 0;
  private axe: { sprite: Phaser.GameObjects.Sprite; x: number; dir: number; fromX: number; returning: boolean; parried: boolean; hit: boolean } | null = null;
  private parryCued = 0;
  private finisher: { readonly foe: Enemy; readonly startedAt: number; readonly fromX: number; readonly toX: number; readonly facing: number; hit: boolean } | null = null;
  private finisherShade: Phaser.GameObjects.Rectangle | null = null;
  private shieldUntil = 0;
  private hp = 150;
  private heroX = 430;
  private heroY = 0;
  private vy = 0;
  private grounded = true;
  private facing = 1;
  private camX = 0;
  private morvena: MorvenaFight | null = null;
  private morvenaEnemy: Enemy | null = null;
  private umbrakh: UmbrakhFight | null = null;
  private umbrakhFate: UmbrakhFate | null = null;
  private umbrakhKneeling = false;
  private memoryArt: HTMLImageElement | null = null;
  private climbShade: Phaser.GameObjects.Rectangle | null = null;
  private towerBuilt = false;
  private mothSaved = false;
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
  private claimedBossRewards: string[] = [];
  private visitedSecrets: string[] = [];
  private locationId = '';
  private appliedLocationId = '';
  private transitioning = false;
  private transitionNode: HTMLDivElement | null = null;
  private transitionNameNode: HTMLDivElement | null = null;
  private transitionSubNode: HTMLDivElement | null = null;
  private bossIntroUntil = 0;
  private transitionTimers: number[] = [];
  private locBannerNode: HTMLDivElement | null = null;
  private locBannerTimer = 0;
  private tabletNodes: { location: LocationDef; node: Phaser.GameObjects.Container }[] = [];
  private gateNodes: { gate: BossLocationDef; side: 1 | -1; node: Phaser.GameObjects.Container; open: Phaser.GameObjects.Image; locked: Phaser.GameObjects.Image }[] = [];
  private campfireNodes: { location: LocationDef; node: Phaser.GameObjects.Container }[] = [];
  private propNodes: { x: number; node: Phaser.GameObjects.Image }[] = [];
  private secretNodes: { location: LocationDef; node: Phaser.GameObjects.Container }[] = [];
  private graveNodes: { kind: string; x: number; node: Phaser.GameObjects.Container }[] = [];
  private bossArena: BossArenaState | null = null;
  private questStage = 0;
  private questKills = 0;
  private questProgress = 0;
  private questOre = 0;
  private codex: CodexQuestState = emptyCodex();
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
  private bow: BowState = { owned: false, equipped: false };
  private hero!: Phaser.GameObjects.Container;
  private heroSprite!: Phaser.GameObjects.Sprite;
  private daggerGlow!: DaggerGlow;
  private heroEmissive!: HeroEmissive;
  private heroScarf!: HeroScarf;
  private heroDust!: HeroDust;
  private zoneGround!: ZoneGround;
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
  private caveRoof: Phaser.GameObjects.Rectangle | null = null;
  private dialogueDone: (() => void) | null = null;
  private dialogueNext: (() => void) | null = null;
  private skillCastUntil = 0;
  private comboStep = 0;
  private charge: ChargeState = idleCharge();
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
  private bossToastAt = 0;
  private sheet: HTMLDivElement | null = null;
  private sheetBody: HTMLDivElement | null = null;
  private readonly skillBtns: HTMLButtonElement[] = [];
  private readonly floatPool: Phaser.GameObjects.Text[] = [];
  private readonly keys = new Set<string>();
  private panelTab = '';
  private selectedBag = 'pickaxe';
  private stats: StatState = emptyStats();
  private rushUntil = 0;
  private stunReadyAt = 0;
  private setMisses = 0;
  private secondWindAt = 0;
  private splashing = false;
  private weaponEquipped = true;
  private gear: GearState = parseGearState(null, { hasWeapon: false, weaponEquipped: true, hasHood: false });
  private selectedSlot: GearSlotId = 'weapon';
  private doneInteracts: string[] = [];
  private zoneId = '';
  private swallowedUntil = 0;
  private heroName = '';
  private path: HeroPath | null = null;
  private letters: LetterState = emptyLetters();
  private veitarOutline: RareOutline | null = null;
  private veitarStep: VeitarStep = 'none';
  private veitarReturned = 0;
  private waveTexts: Phaser.GameObjects.Text[] = [];
  private trail: { x: number; readonly node: Phaser.GameObjects.Container; readonly sprite: Phaser.GameObjects.Sprite; readonly label: Phaser.GameObjects.Text; readonly outline: RareOutline } | null = null;
  private night: Phaser.GameObjects.Rectangle | null = null;
  private sightingSeen = false;
  private sightingCalmAt = 0;
  private sighting: { readonly x: number; readonly until: number; readonly node: Phaser.GameObjects.Container; readonly dark: Phaser.GameObjects.Rectangle; readonly outline: RareOutline } | null = null;
  private foundHeard = false;
  private shadows: ShadowState = { owned: [], equipped: null };
  private shadowDrop: { readonly def: ShadowDef; readonly x: number } | null = null;
  private shadowAt = 0;
  private shadowGuardUntil = 0;
  private shadowBtn: HTMLButtonElement | null = null;
  private shadowFx!: ShadowFxLayer;
  private guardOutline!: RareOutline;
  private lostGold: LostGold | null = null;
  private ownShadow: { readonly enemy: Enemy; readonly double: HeroDouble } | null = null;
  private shadowHeard = false;
  private shadowFarewell = false;
  private lastTap: TapState = { dir: 0, at: -100000 };
  private dodgeUntil = 0;
  private dodgeReadyAt = 0;
  private dodgeDir = 1;
  private dodgeTrailAt = 0;
  private heroTab: 'gear' | 'shadows' = 'gear';
  private panelInCombat = false;
  private waves: SoundWave[] = [];
  private bossLine!: Phaser.GameObjects.Text;
  private readonly orunashSeen: Record<OrunashMove, number> = { charge: 0, wave: 0, fire: 0 };
  private embers: { shot: Shot; x: number; y: number; dir: 1 | -1; bornAt: number; damage: number; node: Phaser.GameObjects.Image | null }[] = [];
  private autoHeld = false;
  private trophies: Trophies = emptyTrophies();
  private forgeTier: TrophyTier = 4;
  private lastSkill = { index: -1, at: -100000 };
  private chapterGfx!: Phaser.GameObjects.Graphics;
  private stash: { node: Phaser.GameObjects.Container; image: Phaser.GameObjects.Image } | null = null;
  private keeper = { smith: 'Dulkan', elixirs: 'Ziveth' };
  private hazard = { x: 0, until: 0 };
  private heroSlowUntil = 0;
  private lastLevelBanner: { title: string; lines: string[] } | null = null;

  constructor() { super('step-a'); }

  preload(): void {
    trackSceneLoading(this);
    loadHero(this);
    HeroScarf.preload(this);
    Reeds.preload(this);
    CaveProps.preload(this);
    ZoneGround.preload(this);
    for (const key of ['town-bearded-idle', 'town-woman-idle', 'town-hat-man-idle']) {
      if (this.textures.exists(key)) continue;
      const sheet = sheetByKey(key);
      this.load.spritesheet(key, encodeURI(sheet.file), { frameWidth: sheet.frameWidth, frameHeight: sheet.frameHeight });
    }
    if (!this.textures.exists('brolis')) this.load.spritesheet('brolis', 'assets/stage1/brolis.png', { frameWidth: 112, frameHeight: 72 });
    for (const name of ['dulkan', 'ziveth', 'meistras']) if (!this.textures.exists(`${name}-idle`)) this.load.spritesheet(`${name}-idle`, `assets/stage1/${name}_idle.png`, { frameWidth: 112, frameHeight: 72 });
    for (const name of ['taroth', 'orume', 'ilme']) for (const row of ['idle', 'run', 'attack']) {
      const key = `${name}-${row}`;
      if (!this.textures.exists(key)) this.load.spritesheet(key, `assets/stage1/${name}_${row}.png`, { frameWidth: 112, frameHeight: 72 });
    }
    for (const name of VEIKAI_PEOPLE) if (!this.textures.exists(`${name}-idle`)) this.load.spritesheet(`${name}-idle`, `assets/stage1/${name}_idle.png`, { frameWidth: 112, frameHeight: 72 });
    for (const name of ['shoilk', 'kethilk', 'oruilk', 'kethum', 'kethzi', 'kethgra']) for (const row of ['idle', 'run', 'attack']) {
      const key = `${name}-${row}`;
      if (!this.textures.exists(key)) this.load.spritesheet(key, `assets/stage1/${name}_${row}.png`, { frameWidth: 112, frameHeight: 96 });
    }
    for (const row of ['idle', 'run', 'attack', 'stuck', 'double', 'heavy', 'slam', 'throw', 'stun', 'death']) {
      const key = `kethtar-${row}`;
      if (!this.textures.exists(key)) this.load.spritesheet(key, `assets/stage1/kethtar_${row}.png`, { frameWidth: 256, frameHeight: 200 });
    }
    for (const index of [1, 2, 3, 4, 5, 6]) if (!this.textures.exists(`platform-${index}`)) this.load.image(`platform-${index}`, `assets/interactives/platform-${index}.png`);
    for (const state of ['closed', 'open']) if (!this.textures.exists(`stash-${state}`)) this.load.image(`stash-${state}`, `assets/interactives/stash-${state}.png`);
    if (!this.textures.exists('kethtar-axe')) this.load.spritesheet('kethtar-axe', 'assets/stage1/kethtar_axe.png', { frameWidth: 64, frameHeight: 64 });
    for (const row of ['idle', 'run', 'charge', 'stomp', 'fire', 'death']) {
      const key = `orunash-${row}`;
      if (!this.textures.exists(key)) this.load.spritesheet(key, `assets/stage1/orunash_${row}.png`, { frameWidth: 336, frameHeight: 232 });
    }
    if (!this.textures.exists('orunash-ball')) this.load.image('orunash-ball', 'assets/stage1/orunash_ball.png');
    for (const row of ['name', 'wave', 'tired', 'death']) {
      const key = `veitar-${row}`;
      if (!this.textures.exists(key)) this.load.spritesheet(key, `assets/zones/veitar_${row}.png`, { frameWidth: 192, frameHeight: 160 });
    }
    for (const name of ZONE_KINDS) for (const row of ['idle', 'run', 'attack']) {
      const key = `${name}-${row}`;
      const boss = ZONE_BOSSES.has(name);
      if (name !== 'gradul' && name !== 'nashvei' && !this.textures.exists(key)) this.load.spritesheet(key, `assets/zones/${name}_${row}.png`, { frameWidth: boss ? 192 : 112, frameHeight: boss ? 160 : 96 });
    }
    for (const row of ['idle', 'run', 'slam', 'roll', 'spikes', 'death']) {
      const key = `gradul-${row}`;
      if (!this.textures.exists(key)) this.load.spritesheet(key, `assets/stage1/gradul_${row}.png`, { frameWidth: 336, frameHeight: 232 });
    }
    for (const row of ['idle', 'run', 'ring', 'dive', 'wail', 'death']) {
      const key = `nashvei-${row}`;
      if (!this.textures.exists(key)) this.load.spritesheet(key, `assets/stage1/nashvei_${row}.png`, { frameWidth: 336, frameHeight: 232 });
    }
    if (!this.textures.exists('nashvei-ring-shot')) this.load.image('nashvei-ring-shot', 'assets/stage1/nashvei_shot.png');
    if (!this.textures.exists('nashvei-wisp-shot')) this.load.image('nashvei-wisp-shot', 'assets/stage1/nashvei_wisp.png');
    for (const spec of availableSkillSprites()) {
      if (!isPaintedKey(spec.key) && !this.textures.exists(spec.key)) this.load.spritesheet(spec.key, spec.file, { frameWidth: spec.frameWidth, frameHeight: spec.frameHeight });
    }
    loadSkillFx(this);
    for (const name of INTERACTIVE_SPRITES) { const key = interactiveKey(name); if (!this.textures.exists(key)) this.load.image(key, interactiveFile(name)); }
    for (const [key, file] of [['orutar-far', 'far.webp'], ['orutar-mid', 'mid.png'], ['orutar-front', 'front.png'], ['shoketh-far', 'far.webp'], ['shoketh-mid', 'mid.png'], ['shoketh-front', 'front.png'], ['nashum-far', 'far.webp'], ['nashum-mid', 'mid.png'], ['nashum-front', 'front.png'], ['veinash-far', 'far.webp'], ['veinash-mid', 'mid.png'], ['veinash-front', 'front.png']] as const) {
      if (!this.textures.exists(key)) this.load.image(key, `assets/bg-${key.slice(0, key.indexOf('-'))}/${file}`);
    }
    if (!this.textures.exists('orutar-sky')) this.load.image('orutar-sky', 'assets/orutar-sky-faded.webp');
    for (const name of ['back', 'middle', 'near']) if (!this.textures.exists(`renum-${name}`)) this.load.image(`renum-${name}`, `assets/renum/${name}.png`);
    for (const name of ['house-a', 'house-b', 'house-c', 'street-lamp', 'wagon', 'crate-stack', 'barrel', 'brother-house-abandoned', 'brother-house-shade', 'brother-house-home']) if (!this.textures.exists(`veikai-${name}`)) this.load.image(`veikai-${name}`, `assets/town/PNG/environment/props-sliced/${name}.png`);
    if (!this.textures.exists('pickaxe')) this.load.image('pickaxe', 'assets/pickaxe.png');
    for (const kind of MAIN_BOSS_KINDS) { const key = bossGraveKey(kind); if (!this.textures.exists(key)) this.load.image(key, bossGraveFile(kind)); }
    const umbrakhFrame = { frameWidth: UMBRAKH_FRAME.width, frameHeight: UMBRAKH_FRAME.height };
    for (const sheet of Object.keys(UMBRAKH_SHEETS)) this.load.spritesheet(`umbrakh-${sheet}`, `assets/stage1/umbrakh_${sheet}.webp`, umbrakhFrame);
    for (const [row, sheet] of [['idle', 'idle'], ['run', 'walk'], ['attack', 'slash']] as const) this.load.spritesheet(`shovei-${row}`, `assets/stage1/umbrakh_${sheet}.webp`, umbrakhFrame);
    this.load.spritesheet('umbrakh-flame', 'assets/stage1/umbrakh_flame.webp', { frameWidth: 72, frameHeight: 59 });
    for (const sheet of MORVENA_SHEETS) this.load.spritesheet(`morvena-${sheet}`, `assets/stage1/morvena_${sheet}.png`, { frameWidth: 192, frameHeight: 208 });
    this.load.image('morvena-needle', 'assets/stage1/morvena_needle.png');
    for (const [name, file] of [['far', 'far.webp'], ['mid', 'mid.png'], ['front', 'front.png']] as const) this.load.image(`morvena-${name}`, `assets/bg-morvena/${file}`);
    for (const key of ['bg-cave-back', 'bg-cave-mid', 'bg-cave-front', 'town-background', 'town-middleground']) {
      if (!this.textures.exists(key)) this.load.image(key, encodeURI(imageByKey(key).file));
    }
  }

  create(): void {
    hideLoading();
    setMood('zone');
    this.state = parseStepAState(window.localStorage.getItem(SAVE_KEY));
    this.oreCount = parseOreCount(window.localStorage.getItem(`${SAVE_KEY}-ore`));
    this.hp = this.heroMaxHp();
    this.umbrakhFate = parseUmbrakhFate(window.localStorage.getItem(`${SAVE_KEY}-umbrakh`)); this.umbrakhKneeling = false;
    this.heroX = 180; this.heroY = 0; const savedQuest = migrateQuestSave(Number(window.localStorage.getItem(`${SAVE_KEY}-quest`) ?? 0) || 0, Number(window.localStorage.getItem(`${SAVE_KEY}-qkills`) ?? 0) || 0, window.localStorage.getItem(`${SAVE_KEY}-qclaimed`), window.localStorage.getItem(`${SAVE_KEY}-qpending`), Number(window.localStorage.getItem(`${SAVE_KEY}-qv`) ?? 1) || 1, window.localStorage.getItem(`${SAVE_KEY}-qprogress`)); this.questStage = savedQuest.stage; this.questProgress = savedQuest.progress; this.questKills = savedQuest.progress; this.claimedQuests = savedQuest.claimed; this.pendingClaims = savedQuest.pending; this.hasWeapon = window.localStorage.getItem(`${SAVE_KEY}-has-weapon`) === '1' || this.questStage > 2; const items = parseQuestItems(window.localStorage.getItem(`${SAVE_KEY}-qitems`)); this.elixirCount = items.elixirCount; this.sapCount = items.sapCount; this.waitingItems = items.waitingItems; this.inspectedHouses = items.inspectedHouses; this.foundLanterns = items.foundLanterns; this.doneInteracts = [...items.doneInteracts]; this.questItems = items.questItems; for (const x of this.inspectedHouses) if (!this.doneInteracts.includes(`namas:${x}`)) this.doneInteracts.push(`namas:${x}`); for (const x of this.foundLanterns) if (!this.doneInteracts.includes(`žibintas:${x}`)) this.doneInteracts.push(`žibintas:${x}`); const reconciled = reconcileQuestInteractProgress({ stage: this.questStage, kills: this.questProgress, progress: this.questProgress, claimed: this.claimedQuests, pending: this.pendingClaims }, this.doneInteracts); this.questStage = reconciled.stage; this.questProgress = reconciled.progress; this.questKills = reconciled.progress; this.claimedQuests = reconciled.claimed; this.pendingClaims = reconciled.pending; this.vy = 0; this.auto = loadSession(240).player.autoMode === true;
    this.defeatedBosses = parseDefeatedBosses(window.localStorage.getItem(`${SAVE_KEY}-bosses`), this.questStage);
    this.trophies = parseTrophies(window.localStorage.getItem(`${SAVE_KEY}-trophies`), this.defeatedBosses);
    this.claimedBossRewards = parseClaimedBossRewards(window.localStorage.getItem(`${SAVE_KEY}-boss-rewards`));
    this.codex = inferCodex(parseCodex(window.localStorage.getItem(`${SAVE_KEY}-codex`)), this.questStage, this.questProgress, this.defeatedBosses);
    try { const v: unknown = JSON.parse(window.localStorage.getItem(`${SAVE_KEY}-secrets`) ?? '[]'); this.visitedSecrets = Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []; } catch { this.visitedSecrets = []; }
    this.heroName = loadHeroName(window.localStorage.getItem(`${SAVE_KEY}-hero-name`));
    this.letters = parseLetters(window.localStorage.getItem(`${SAVE_KEY}-letters`));
    this.path = loadPath(window.localStorage.getItem(`${SAVE_KEY}-path`), this.defeatedBosses);
    this.veitarOutline = null;
    this.veitarStep = startVeitarQuest(parseVeitarStep(window.localStorage.getItem(`${SAVE_KEY}-veitar`)), letterCost(this.heroName, this.letters).nameless);
    this.trail = null; this.night = null; this.foundHeard = false;
    this.sighting = null; this.sightingCalmAt = 0;
    this.sightingSeen = window.localStorage.getItem(`${SAVE_KEY}-veitar-seen`) === '1';
    if (this.questStage >= VEIKAI_STAGE) this.heroX = locationById('veikai')?.spawnX ?? this.heroX;
    this.shadows = parseShadows(window.localStorage.getItem(`${SAVE_KEY}-shadows`));
    this.lostGold = parseLostGold(window.localStorage.getItem(`${SAVE_KEY}-lost`)); this.ownShadow = null;
    this.shadowHeard = window.localStorage.getItem(`${SAVE_KEY}-shadow-heard`) === '1'; this.shadowFarewell = false;
    this.lastTap = { dir: 0, at: -100000 }; this.dodgeUntil = 0; this.dodgeReadyAt = 0; this.flipUntil = 0;
    this.shadowDrop = null; this.shadowAt = 0; this.shadowGuardUntil = 0; this.heroTab = 'gear';
    const spawn = locationById(window.localStorage.getItem(`${SAVE_KEY}-spawn`) ?? '');
    window.localStorage.removeItem(`${SAVE_KEY}-spawn`);
    const spawnX = Number(window.localStorage.getItem(`${SAVE_KEY}-spawn-x`));
    window.localStorage.removeItem(`${SAVE_KEY}-spawn-x`);
    if (spawn && spawn.id !== 'orutar') { this.heroX = spawnX > 0 ? spawnX : spawn.spawnX; this.heroY = groundAt(this.heroX); }
    this.waves = []; this.embers = []; this.lastSkill = { index: -1, at: -100000 };
    this.reachedLocations = parseReachedLocations(window.localStorage.getItem(`${SAVE_KEY}-reached`));
    this.locationId = ''; this.transitioning = false; this.dialogueDone = null; this.dialogueNext = null; this.skillCastUntil = 0; this.vanishUntil = 0; this.invulnUntil = 0; this.mineUntil = 0; this.attackAt = 0; this.skillAt.fill(0); this.skillCdTotal.fill(1);
    this.charge = idleCharge(); this.comboStep = 0; this.comboAt = -100000; this.veiziStealAt = 0; this.heroSlowUntil = 0; this.lastMoveDir = 0; this.lastCombatAt = -100000;
    this.hitstopUntil = 0; this.setPace(1);
    Object.assign(this.animMachine, createAnimMachine());
    this.held.clear(); this.keys.clear();
    this.enemies.length = 0; this.ores.length = 0; this.npcs.length = 0;
    this.layers.length = 0; this.houses.length = 0; this.interacts.length = 0; this.skillBtns.length = 0; this.floatPool.length = 0; this.tabletNodes = []; this.campfireNodes = []; this.gateNodes = []; this.secretNodes = []; this.propNodes = []; this.graveNodes = []; this.heldPointers.clear(); this.brotherNodes = []; this.stoneSkin = false; this.platformNodes = []; this.umbrakh = null; this.axe = null; this.kethtarParries = 0; this.parried = null; this.finisher = null; this.finisherShade = null; this.parryAt = -10000; this.parryReadyAt = 0; this.shieldUntil = 0;
    loadSession(240).player.heroClass = 'assassin';
    this.bow = parseBow(window.localStorage.getItem(`${SAVE_KEY}-bow`));
    this.heroKind = this.bow.equipped ? 'archer' : 'assassin';
    this.brother = parseBrother(window.localStorage.getItem(`${SAVE_KEY}-brother`));
    const statsRaw = window.localStorage.getItem(`${SAVE_KEY}-stats`);
    this.stats = loadStats(statsRaw);
    this.state.gold += talentGoldRefund(statsRaw, window.localStorage.getItem(`${SAVE_KEY}-talents2-assassin`));
    this.stunReadyAt = 0; this.setMisses = Number(window.localStorage.getItem(`${SAVE_KEY}-set-misses`)) || 0;
    this.rushUntil = 0; this.secondWindAt = 0; this.splashing = false;
    this.weaponEquipped = window.localStorage.getItem(`${SAVE_KEY}-weapon`) !== 'off';
    // Gear save; first run migrates Dulkan's quest weapon + woodcutters' hood.
    const gearRaw = window.localStorage.getItem(`${SAVE_KEY}-gear`);
    this.gear = parseGearState(gearRaw, {
      hasWeapon: this.hasWeapon,
      weaponEquipped: this.weaponEquipped,
      hasHood: (this.questItems['hood'] ?? 0) > 0,
    });
    if (!gearRaw && (this.questItems['hood'] ?? 0) > 0) delete this.questItems['hood']; // now worn as gear
    if (window.localStorage.getItem(`${SAVE_KEY}-moth-heart`) === '1') grantMothHeart(this.gear);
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
      for (const timer of this.transitionTimers) window.clearTimeout(timer);
      this.transitionTimers = [];
      this.overlay?.remove();
      this.overlay = null;
    });
    this.refreshUi();
    this.save(); // persist any repaired claimable rewards at once
  }

  private makeAnims(): void {
    makeHeroAnims(this);
    for (const key of ['town-bearded-idle', 'town-woman-idle', 'town-hat-man-idle']) {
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
    if (!this.anims.exists('morvena-idle')) this.anims.create({ key: 'morvena-idle', frames: this.anims.generateFrameNumbers('morvena-hover', { start: 0, end: 5 }), frameRate: 9, repeat: -1 });
    for (const [key, end, duration] of [['assassin-atk2', 5, 300], ['assassin-atk3', 5, COMBO_FINISH_LOCK_MS], ['assassin-parry', 2, PARRY_ANIM_MS]] as const) if (!this.anims.exists(key)) this.anims.create({ key, frames: this.anims.generateFrameNumbers(key, { start: 0, end }), duration, repeat: 0 });
    if (!this.anims.exists('brolis-stone')) this.anims.create({ key: 'brolis-stone', frames: this.anims.generateFrameNumbers('brolis', { frames: [0, 2, 3, 4, 5] }), frameRate: 5, repeat: -1 });
    if (!this.anims.exists('brolis-healed')) this.anims.create({ key: 'brolis-healed', frames: this.anims.generateFrameNumbers('brolis', { start: 6, end: 11 }), frameRate: 5, repeat: -1 });
    for (const name of ['dulkan', 'ziveth', 'meistras']) if (!this.anims.exists(`${name}-idle`)) this.anims.create({ key: `${name}-idle`, frames: this.anims.generateFrameNumbers(`${name}-idle`, { start: 0, end: 5 }), frameRate: 6, repeat: -1 });
    for (const name of VEIKAI_PEOPLE) if (!this.anims.exists(`${name}-idle`)) this.anims.create({ key: `${name}-idle`, frames: this.anims.generateFrameNumbers(`${name}-idle`, { start: 0, end: 5 }), frameRate: 6, repeat: -1 });
    for (const name of ['shoilk', 'kethilk', 'oruilk', 'kethum', 'kethzi', 'kethgra', 'taroth', 'orume', 'ilme']) for (const row of ['idle', 'run', 'attack']) {
      const key = `${name}-${row}`;
      if (!this.anims.exists(key)) this.anims.create({ key, frames: this.anims.generateFrameNumbers(key, { start: 0, end: 5 }), frameRate: row === 'idle' ? 6 : row === 'run' ? 12 : 16, repeat: row === 'attack' ? 0 : -1 });
    }
    if (!this.anims.exists('umbrakh-death')) this.anims.create({ key: 'umbrakh-death', frames: this.anims.generateFrameNumbers('umbrakh-death3', { start: 0, end: UMBRAKH_SHEETS.death3 - 1 }), frameRate: 2.2, repeat: 0 });
    for (const [row, end, frameRate] of [['idle', 3, 6], ['run', 5, 9], ['attack', 4, 12]] as const) {
      const key = `shovei-${row}`;
      if (!this.anims.exists(key)) this.anims.create({ key, frames: this.anims.generateFrameNumbers(key, { start: 0, end }), frameRate, repeat: row === 'attack' ? 0 : -1 });
    }
    for (const name of ZONE_KINDS) for (const row of ['idle', 'run', 'attack']) {
      const key = `${name}-${row}`;
      if (name !== 'gradul' && name !== 'nashvei' && !this.anims.exists(key)) this.anims.create({ key, frames: this.anims.generateFrameNumbers(key, { start: 0, end: 5 }), frameRate: row === 'idle' ? 6 : row === 'run' ? 11 : 14, repeat: row === 'attack' ? 0 : -1 });
    }
    for (const key of ['kethtar-idle', 'kethtar-run', 'kethtar-attack', 'kethtar-death']) {
      if (this.anims.exists(key)) continue;
      const once = key.endsWith('attack') || key.endsWith('hurt') || key.endsWith('death');
      this.anims.create({ key, frames: this.anims.generateFrameNumbers(key, { start: 0, end: 5 }), frameRate: key === 'kethtar-death' ? 7 : key.endsWith('idle') ? 6 : key.endsWith('death') ? 7 : key.endsWith('run') ? 11 : 13, repeat: once ? 0 : -1 });
    }
    for (const [key, sheet, start, end, frameRate, repeat] of [
      ['gradul-idle', 'gradul-idle', 0, 5, 6, -1], ['gradul-run', 'gradul-run', 0, 5, 9, -1],
      ['gradul-attack', 'gradul-slam', 4, 7, 9, 0], ['gradul-roll', 'gradul-roll', 2, 5, 14, -1],
      ['gradul-death', 'gradul-death', 0, 7, 8, 0],
      ['nashvei-idle', 'nashvei-idle', 0, 5, 7, -1], ['nashvei-run', 'nashvei-run', 0, 5, 9, -1],
      ['nashvei-attack', 'nashvei-ring', 4, 7, 9, 0], ['nashvei-dive', 'nashvei-dive', 3, 5, 12, -1],
      ['nashvei-death', 'nashvei-death', 0, 7, 8, 0],
      ['orunash-idle', 'orunash-idle', 0, 5, 6, -1], ['orunash-run', 'orunash-run', 0, 5, 10, -1],
      ['orunash-charge', 'orunash-charge', 3, 5, 12, -1], ['orunash-slam', 'orunash-stomp', 4, 7, 9, 0],
      ['orunash-fire', 'orunash-fire', 3, 7, 8, 0], ['orunash-hurt', 'orunash-fire', 1, 3, 5, 0],
      ['orunash-death', 'orunash-death', 0, 7, 8, 0],
    ] as const) {
      if (!this.anims.exists(key)) this.anims.create({ key, frames: this.anims.generateFrameNumbers(sheet, { start, end }), frameRate, repeat });
    }
    for (const [key, frameRate, repeat] of [['veitar-name', 11, 0], ['veitar-wave', 7, 0], ['veitar-tired', 5, -1], ['veitar-death', 7, 0]] as const) {
      if (!this.anims.exists(key)) this.anims.create({ key, frames: this.anims.generateFrameNumbers(key, { start: 0, end: 5 }), frameRate, repeat });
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
  private atmosphere: Atmosphere | null = null;
  private grass: Grass | null = null;
  private reeds: Reeds | null = null;
  private caveProps: CaveProps | null = null;

  private buildWorld(): void {
    this.atmosphere = new Atmosphere(this);
    this.grass = new Grass(this, loadSettings().reducedMotion);
    this.reeds = new Reeds(this, loadSettings().reducedMotion, (x) => zoneAt(x).id === 'nashum');
    this.caveProps = new CaveProps(this, loadSettings().reducedMotion, (x) => zoneAt(x).id === 'umdul');
    const sky = this.add.graphics().setDepth(0).setScrollFactor(0);
    sky.fillGradientStyle(0x4a3555, 0x7a4a4a, 0xf0b95e, 0xe08a3c, 1);
    sky.fillRect(0, 0, 4000, 2000);
    this.skyBackdrop = this.add.image(0, 0, 'orutar-sky').setOrigin(0, 0).setDepth(0.5).setAlpha(0.38).setTint(0xc9a37a).setScrollFactor(0);
    this.skyDecor = this.add.graphics().setDepth(0.6).setScrollFactor(0);
    const layerDefs = [
      { key: 'shoketh-far', factor: 0.08, alpha: 1, zone: 'shoketh', sourceHeight: 250, fade: false },
      { key: 'shoketh-mid', factor: 0.4, alpha: 0.9, zone: 'shoketh', sourceHeight: 250, fade: false },
      { key: 'shoketh-front', factor: 0.72, alpha: 1, zone: 'shoketh', sourceHeight: 250, fade: false },
      { key: 'orutar-far', factor: 0.06, alpha: 1, zone: 'orutar', sourceHeight: 250, fade: false },
      { key: 'orutar-mid', factor: 0.35, alpha: 0.9, zone: 'orutar', sourceHeight: 250, fade: false },
      { key: 'orutar-front', factor: 0.7, alpha: 1, zone: 'orutar', sourceHeight: 250, fade: false },
      { key: 'bg-cave-back', factor: 0.1, alpha: 0.95, zone: 'umdul', sourceHeight: 250, fade: false },
      { key: 'bg-cave-mid', factor: 0.4, alpha: 1, zone: 'umdul', sourceHeight: 250, fade: false },
      { key: 'bg-cave-front', factor: 0.68, alpha: 1, zone: 'umdul', sourceHeight: 250, fade: false },
      { key: 'nashum-far', factor: 0.02, alpha: 1, zone: 'nashum', sourceHeight: 250, fade: false },
      { key: 'nashum-mid', factor: 0.4, alpha: 1, zone: 'nashum', sourceHeight: 250, fade: false },
      { key: 'nashum-front', factor: 0.72, alpha: 1, zone: 'nashum', sourceHeight: 250, fade: false },
      { key: 'veinash-far', factor: 0.05, alpha: 1, zone: 'veinash', sourceHeight: 250, fade: false },
      { key: 'veinash-mid', factor: 0.38, alpha: 0.95, zone: 'veinash', sourceHeight: 250, fade: false },
      { key: 'veinash-front', factor: 0.72, alpha: 1, zone: 'veinash', sourceHeight: 250, fade: false },
      { key: 'town-background', factor: 0.06, alpha: 1, zone: 'veikai', sourceHeight: 288, fade: false },
      { key: 'town-middleground', factor: 0.24, alpha: 1, zone: 'veikai', sourceHeight: 288, fade: false },
      { key: 'renum-back', factor: 0.06, alpha: 1, zone: 'renum', sourceHeight: 240, fade: false },
      { key: 'renum-middle', factor: 0.28, alpha: 1, zone: 'renum', sourceHeight: 240, fade: false },
      { key: 'renum-near', factor: 0.55, alpha: 1, zone: 'renum', sourceHeight: 240, fade: false },
    ] as const;
    layerDefs.forEach((def, index) => {
      const order = layerDefs.slice(0, index).filter((entry) => entry.zone === def.zone).length;
      const sprite = this.add.tileSprite(0, 0, 640, def.sourceHeight, def.fade ? this.fadedLayerKey(def.key) : def.key)
        .setOrigin(0, 0).setDepth(1 + order * 0.2).setAlpha(0).setScrollFactor(0);
      this.layers.push({ sprite, factor: def.factor, zone: def.zone, sourceHeight: def.sourceHeight, baseAlpha: def.alpha });
    });
    this.horizonHaze = this.add.graphics().setDepth(2.2).setScrollFactor(0);
    this.caveRoof = this.add.rectangle(0, 0, 4000, 1, 0x03051a).setOrigin(0, 0).setDepth(1.5).setScrollFactor(0).setVisible(false);
    // Village houses (one strip image, placed twice at different crops via scale/flip)
    this.townHouses = [];
    for (const house of TOWN_HOUSES) {
      const { x, flip } = house;
      const node = this.add.image(0, 0, interactiveKey('house-dark')).setOrigin(0.5, 1).setDepth(3)
        .setFlipX(flip);
      node.setDisplaySize(Math.round(PROP_HEIGHTS.house * node.width / node.height), PROP_HEIGHTS.house);
      this.houses.push({ node, x });
      this.townHouses.push({ node, house, glow: new HouseEmissive(this, node) });
    }
    const brotherHouse = this.add.image(0, 0, 'veikai-brother-house-abandoned').setOrigin(0.5, 1).setDepth(3);
    brotherHouse.setDisplaySize(Math.round(146 * brotherHouse.width / brotherHouse.height), 146);
    this.houses.push({ node: brotherHouse, x: 780 });
    this.brotherHouse = brotherHouse;
    this.refreshBrother();
    for (const [name, x] of VEIKAI_HOUSES) {
      this.houses.push({ node: this.add.image(0, 0, `veikai-house-${name}`).setOrigin(0.5, 1).setDepth(3), x });
    }
    for (const [name, x] of [['street-lamp', 15600], ['crate-stack', 16080], ['street-lamp', 16060], ['barrel', 16350], ['street-lamp', 16480], ['wagon', 16610]] as const) {
      this.propNodes.push({ x, node: this.add.image(0, 0, `veikai-${name}`).setOrigin(0.5, 1).setDepth(4) });
    }
    this.worldGfx = this.add.graphics().setDepth(5);
    this.zoneGround = new ZoneGround(this, 5.01, LOCATIONS.map((location) => ({ zone: zoneAt(location.fromX).id, fromX: location.fromX, toX: location.toX })));
    this.chapterGfx = this.add.graphics().setDepth(11);
    for (const npc of NPCS) this.makeNpc(npc, DIALOGUES[npc.name]?.[0] ?? '');
    const houseLines = ['Lova dar šilta. Ant stalo dvi lėkštės — viena neliesta.', 'Ant sienos šeimos paveikslas. Figūros lieka, šešėlių po jomis nėra.', 'Vaiko žaislas prie durų. Namuose nieko nėra jau metus.'];
    [240, 600, 920].forEach((x, i) => this.makeInteract(x, 'namas', houseLines[i] ?? '', this.inspectedHouses.includes(x), false));
    const lanternLines = ['Medkirčio žibintas. Viduje pelenai, šalia — šešėlio pėdsakai.', 'Antras žibintas kabo ant šakos. Kažkas jį pakabino jau be rankų.', 'Trečias žibintas dar šiltas. Medkirčiai čia buvo. Nebėra.'];
    [1520, 2320, 3180].forEach((x, i) => this.makeInteract(x, 'žibintas', lanternLines[i] ?? '', this.foundLanterns.includes(x), true));
    const zoneObjects: readonly (readonly [string, number, string])[] = [
      ...[4950,5450,5950,6450,6950,7350].map((x): readonly [string,number,string] => ['kristalas', x, 'Kristalas pulsuoja kibirkšties ritmu.']),
      ...[5600,6400,7200].map((x): readonly [string,number,string] => ['keltuvas', x, 'Keltuvas girgžda ir kyla. Apačioje kažkas šnabžda.']),
      ...[6000,6600,7200,7390].map((x): readonly [string,number,string] => ['sklende', x, 'Sklendė atsidaro. Vanduo traukiasi į tamsą.']),
      ...[8600,9600,10600].map((x): readonly [string,number,string] => ['tiltas', x, 'Tiltas vėl laiko. Pelkė po juo tyli.']),
      ...[8800,9600,10400,11050].map((x): readonly [string,number,string] => ['giesmės dalis', x, 'Giesmės dalis: lopšinė, kurios niekas nebedainuoja.']),
      ['varpo-liezuvis', 10850, 'Varpo liežuvis sunkus ir šaltas.'],
      ['keliones-plokste', 12960, 'Kelionės plokštė atsiliepia. Veinash atrodo kaip Orutar be žmonių.'],
      ...[12400,13200,14000,14380].map((x): readonly [string,number,string] => ['prisiminimas', x, 'Prisiminimas: Ilme serga, tu stovi prie Lempos, sandoris, tamsa.']),
      ...[12600,13000,13400,13800,14200].map((x): readonly [string,number,string] => ['fakelas', x, 'Fakelas dega. Oruzi negali jo praryti.']),
      ['kriaukle', 16890, '„Grįžk, kol vakarienė šilta.“'],
      ['kriaukle', 17240, '„Jūra neišdžiūvo. Ji išėjo.“'],
      ['kriaukle', 17600, '„Aš pirmas čia gyvenau su tavo vardu.“'],
      ['kriaukle', 17800, 'Girdi savo vardą. Balsas ne tavo.'],
      ...[12800,13600,14400].map((x): readonly [string,number,string] => ['sargo-zenklas', x, 'Sargo ženklas tinka tavo delnui.']),
    ];
    for (const [target, x, line] of zoneObjects) this.makeInteract(x, target, line, this.doneInteracts.includes(`${target}:${x}`), false);
    // Sap trees for 'Gyvi sakai': visible only while that quest is active,
    // each gives 1 sap and regrows after 45 s (Kethum drops also count).
    for (const x of [1750, 2050, 2450, 2850, 3200]) {
      this.makeInteract(x, 'sakai', 'Gyvi sakai varva į indą. Lempai reikia kuro.', false, false);
    }
    for (const [kind, x] of ALL_MOB_PLACEMENTS) this.makeEnemy(kind, x);
    this.buildRareMobs();
    this.buildPerches();
    this.buildMorvena();
    // End of Shoketh: mini-boss Kethtar, then boss Orunash in his clearing
    this.makeEnemy('kethtar', BOSS_STATS.kethtar.homeX);
    this.makeEnemy('orunash', BOSS_STATS.orunash.homeX);
    setVeitarGate(true);
    this.makeEnemy('veitar', (VEITAR_GATE.arenaFromX + VEITAR_GATE.arenaToX) / 2);
    this.waveTexts = [0, 1].map(() => this.add.text(0, 0, '', { fontFamily: FONT, fontSize: '22px', color: '#d9b8ff' })
      .setOrigin(0.5, 1).setStroke('#2a0f45', 6).setDepth(26).setVisible(false));
    this.darkRect = this.add.rectangle(0, 0, 4000, 2000, 0x020208, 1).setAlpha(0).setOrigin(0, 0).setDepth(24).setScrollFactor(0);
    this.eyesGfx = this.add.graphics().setDepth(25).setScrollFactor(0);
    this.bossLine = this.add.text(0, 0, '', { fontFamily: FONT, fontSize: '20px', color: '#F3E6C8', align: 'center' })
      .setOrigin(0.5, 1).setStroke('#17100c', 5).setDepth(26).setVisible(false).setScrollFactor(0);
    this.autoHeld = false;
    this.buildLocationProps();
    this.buildStash();
    this.fx = new SkillFxLayer(this);
    this.shadowFx = new ShadowFxLayer(this, mobOrigin, FONT);
    this.time.delayedCall(1500, () => this.grantUnreachableShadows());
    const beaten = this.enemies.find((enemy) => enemy.kind === this.guardAlreadyBeaten());
    if (beaten) { beaten.alive = false; beaten.node.setVisible(false); }
    this.spawnOwnShadow();
    if (window.localStorage.getItem(`${SAVE_KEY}-hold-tip`) === null) {
      this.time.delayedCall(14000, () => {
        this.toast(HOLD_TIPS[this.heroKind]);
        writeSaveEntries(window.localStorage, [[`${SAVE_KEY}-hold-tip`, '1']]);
      });
    }
    if (window.localStorage.getItem(`${SAVE_KEY}-dodge-tip`) === null) {
      this.time.delayedCall(6000, () => {
        this.toast('Du kartus greitai bakstelėk rodyklę – išsisuksi');
        writeSaveEntries(window.localStorage, [[`${SAVE_KEY}-dodge-tip`, '1']]);
      });
    }
    this.floatLayer = this.add.container(0, 0).setDepth(30);
    this.syncVeitar();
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

  /** Generated sprites for travel tablets, town campfires,
   *  secret markers and world props. */
  private buildLocationProps(): void {
    LOCATIONS.forEach((location, index) => {
      const tablet = this.add.container(0, 0).setDepth(7);
      const stone = this.add.image(0, 0, interactiveKey('travel-tablet')).setOrigin(0.5, 1);
      stone.setDisplaySize(Math.round(PROP_HEIGHTS['travel-tablet'] * stone.width / stone.height), PROP_HEIGHTS['travel-tablet']);
      const label = this.add.text(0, -76, 'Kelionės plokštė', { fontFamily: FONT, fontSize: '14px', color: '#F2BF4C' })
        .setOrigin(0.5, 1).setStroke('#17100c', 4);
      tablet.add([stone, label]);
      this.tweens.add({ targets: stone, alpha: 0.82, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.tabletNodes.push({ location, node: tablet });
      if (hasCampfire(location)) {
        const fire = this.add.container(0, 0).setDepth(7);
        const img = this.add.image(0, 0, interactiveKey('campfire')).setOrigin(0.5, 1);
        img.setDisplaySize(Math.round(PROP_HEIGHTS.campfire * img.width / img.height), PROP_HEIGHTS.campfire);
        const name = this.add.text(0, -PROP_HEIGHTS.campfire - 8, 'Laužas', { fontFamily: FONT, fontSize: '14px', color: '#F2BF4C' })
          .setOrigin(0.5, 1).setStroke('#17100c', 4);
        fire.add([img, name]);
        this.tweens.add({ targets: img, scaleY: img.scaleY * 1.06, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        this.campfireNodes.push({ location, node: fire });
      }
      const secret = this.add.container(0, 0).setDepth(6);
      const marker = this.add.image(0, 0, interactiveKey(secretSprite(index))).setOrigin(0.5, 1);
      const markerH = PROP_HEIGHTS[secretSprite(index)]; marker.setDisplaySize(Math.round(markerH * marker.width / Math.max(1, marker.height)), markerH);
      secret.add(marker);
      this.secretNodes.push({ location, node: secret });
    });
    for (const gate of BOSS_LOCATIONS) for (const side of [1, -1] as const) {
      const node = this.add.container(0, 0).setDepth(7);
      const picture = (key: 'boss-gate-open' | 'boss-gate-locked'): Phaser.GameObjects.Image => {
        const image = this.add.image(0, 4, interactiveKey(key)).setOrigin(0.5, 1);
        return image.setDisplaySize(Math.round(BOSS_GATE_HEIGHT * image.width / image.height), BOSS_GATE_HEIGHT);
      };
      const open = picture('boss-gate-open');
      const locked = picture('boss-gate-locked');
      const label = this.add.text(0, -BOSS_GATE_HEIGHT - 4, gate.name, { fontFamily: FONT, fontSize: '16px', color: '#F2BF4C' })
        .setOrigin(0.5, 1).setStroke('#17100c', 4);
      node.add([open, locked, label]);
      this.gateNodes.push({ gate, side, node, open, locked });
    }
    for (const [name, x, height] of WORLD_PROPS) {
      const node = this.add.image(0, 0, interactiveKey(name)).setOrigin(0.5, 1).setDepth(6);
      node.setDisplaySize(Math.round(height * node.width / Math.max(1, node.height)), height);
      this.propNodes.push({ x, node });
    }
    // Boss graves/bones: after a kill ONLY the grave remains in that boss
    // location — main bosses forever (distinct generated skeleton/grave),
    // mini-bosses until they return (generic grave sprite). Shown only to
    // a hero inside the location; never from outside, never while alive.
    for (const gate of BOSS_LOCATIONS) {
      const boss = this.enemies.find((enemy) => enemy.kind === gate.kind);
      const x = boss?.homeX ?? (gate.arenaFromX + gate.arenaToX) / 2;
      const main = isMainBoss(gate.kind);
      const node = this.add.container(0, 0).setDepth(6);
      const img = main
        ? this.add.image(0, 0, bossGraveKey(gate.kind as MainBossKind)).setOrigin(0.5, 1)
        : this.add.image(0, 0, interactiveKey('grave')).setOrigin(0.5, 1);
      const graveH = main ? 74 : 54;
      img.setDisplaySize(Math.round(graveH * img.width / Math.max(1, img.height)), graveH);
      const label = this.add.text(0, -(graveH + 6), main ? `${gate.name} kapas` : `${gate.name} griaučiai`,
        { fontFamily: FONT, fontSize: '14px', color: '#cbb8d8' })
        .setOrigin(0.5, 1).setStroke('#17100c', 4);
      node.add([img, label]);
      node.setVisible(false);
      this.graveNodes.push({ kind: gate.kind, x, node });
      if (gate.kind === 'shovei') node.removeAll(true);
      if (boss && mainBossGone(gate.kind, this.defeatedBosses)) {
        boss.alive = false; boss.hp = 0; boss.bossMode = 'dead'; boss.node.setVisible(false);
      }
    }
  }

  /** Grave with an unclaimed unique weapon (bag was full at the kill, or
   *  an old save defeated the main boss before rewards existed). */
  private nearestGraveReward(): MainBossKind | null {
    return MAIN_BOSS_KINDS.find((kind) => mainBossGone(kind, this.defeatedBosses)
      && !this.claimedBossRewards.includes(kind)
      && Math.abs((this.graveNodes.find((g) => g.kind === kind)?.x ?? -9999) - this.heroX) < 90
      && sameBossSide(this.heroX, this.graveNodes.find((g) => g.kind === kind)?.x ?? -9999)) ?? null;
  }

  private nearestGate(): { gate: BossLocationDef; side: 1 | -1 } | null {
    if (this.bossArena || this.time.now - this.lastCombatAt < GATE_CALM_MS) return null;
    for (const gate of BOSS_LOCATIONS) {
      const side = gateInReach(gate, this.heroX);
      const open = this.enemies.find((enemy) => enemy.kind === gate.kind)?.alive || (gate.kind === 'shovei' && this.umbrakhFate === null && this.defeatedBosses.includes(gate.kind));
      if (side === null || !open) continue;
      if (bossLocationStatus(gate, this.progress()).unlocked) return { gate, side };
    }
    return null;
  }

  private restAtCampfire(campfire: LocationDef): void {
    const cost = letterCost(this.heroName, this.letters);
    if (cost.nameless) { this.toast('Laužas tavęs nebepažįsta'); return; }
    this.hp = cost.halfCampfire ? Math.max(this.hp, Math.round(this.heroMaxHp() / 2)) : this.heroMaxHp();
    for (const enemy of [...this.enemies]) {
      if (enemy.behaviour === 'boss' || enemy === this.ownShadow?.enemy) continue;
      if (enemy.splitChild) {
        if (!enemy.alive) continue;
        this.enemies.splice(this.enemies.indexOf(enemy), 1);
        enemy.node.destroy();
      } else if (enemy.alive) {
        enemy.hp = enemy.maxHp;
        enemy.x = enemy.homeX;
        enemy.provokedUntil = 0;
      } else enemy.respawnAt = 0;
    }
    this.fx.gather(this.heroX, groundAt(this.heroX) - 20, [0xf2bf4c, 0xff8a4a], 420);
    this.showRewardBanner('Laužas', [campfire.name, cost.halfCampfire ? 'Atstatyta tik pusė gyvybių' : 'Gyvybės atstatytos', 'Mobai atgijo']);
    sfx('levelup');
    this.save(); this.refreshUi();
  }

  private nearestCampfire(): LocationDef | null {
    return LOCATIONS.find((location) => hasCampfire(location)
      && location.campfireX !== null && Math.abs(location.campfireX - this.heroX) < 70 && sameBossSide(this.heroX, location.campfireX)) ?? null;
  }
  private nearestSecret(): LocationDef | null {
    return LOCATIONS.find((location) => !this.visitedSecrets.includes(location.id) && Math.abs(location.secretX - this.heroX) < 70 && sameBossSide(this.heroX, location.secretX)) ?? null;
  }

  /** Location select (travel tablet + map share it). Locked rows are dark,
   *  show a lock and the concrete missing requirements; no bypass. */
  private renderLocationSelect(title: string): void {
    if (!this.sheetBody) return;
    const current = locationAt(this.heroX);
    const chapterTwo = this.questStage >= CHAPTER_TWO_STAGE;
    const rows = travelStatuses(this.progress(), this.reachedLocations)
      .filter((status) => chapterTwo || status.location.chapter !== 2)
      .sort((a, b) => (chapterTwo ? (b.location.chapter ?? 1) - (a.location.chapter ?? 1) : 0)).map((status) => {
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

  /** Fresh encounter next time: a boss the hero died to / travelled away
   *  from resets to full HP at home, never left damaged at an edge. */
  private resetBossEncounter(kind: string | undefined): void {
    if (!kind) return;
    const boss = this.enemies.find((enemy) => enemy.kind === kind);
    if (!boss || !boss.alive || mainBossGone(kind, this.defeatedBosses)) return; // a killed boss stays dead (grave)
    boss.alive = true; boss.hp = boss.maxHp; boss.x = boss.homeX;
    boss.bossMode = 'idle'; boss.bossModeAt = this.time.now; boss.chopHit = 0; boss.chopReady = 0;
    boss.sprite.anims.resume();
    if (boss.kind === 'kethtar') this.dropAxe();
    if (boss.kind === 'shovei') this.umbrakh?.reset(boss);
    this.bossLine.setVisible(false);
    boss.phase2 = false; boss.strikeAt = 0; boss.fuseAt = 0;
    this.clearMarks(boss);
    boss.sprite.clearTint(); boss.sprite.setAlpha(1).setAngle(0).setScale(boss.scale).setPosition(0, 6);
    boss.sprite.play(`${boss.kind}-idle`, true);
    boss.node.setVisible(false); // never standing in the open world
    this.bossIntroUntil = 0;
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
    this.clearControls();
    this.resetBossEncounter(this.bossArena?.kind);
    this.bossArena = null;
    sfx('door');
    this.beginLocationTransition(location, () => {
      this.heroX = location.spawnX;
      this.heroY = groundAt(this.heroX);
      this.vy = 0; this.grounded = true; this.facing = 1;
      this.locationId = '';
      this.positionWorld();
      this.save(); this.refreshUi();
    });
  }

  private sailToVeikai(): void {
    const veikai = locationById('veikai');
    if (!veikai || this.transitioning) return;
    this.auto = false;
    this.clearControls();
    if (!this.reachedLocations.includes(veikai.id)) this.reachedLocations.push(veikai.id);
    sfx('door');
    this.beginTransition('Veikai', 'laivu ant ratų per išdžiūvusią jūrą', () => {
      this.heroX = veikai.spawnX; this.heroY = groundAt(this.heroX);
      this.vy = 0; this.grounded = true; this.facing = 1; this.locationId = '';
      this.positionWorld(); this.save(); this.refreshUi();
    });
  }

  private crossEdge(from: LocationDef, direction: 1 | -1): void {
    const target = LOCATIONS[LOCATIONS.indexOf(from) + direction];
    if (!target || this.transitioning) return;
    // Never edge-cross out of a live boss arena into the next zone.
    if (this.bossArena) return;
    if (direction < 0 && from.walk?.stage === Infinity) {
      if (this.time.now >= this.bossToastAt) { this.bossToastAt = this.time.now + 3000; this.toast('Į Orutar grįžk per Žemėlapį'); }
      return;
    }
    // Walking back into a sub-location whose far end is a boss location:
    // the boss flow decides — locked: stay out with the reason; live and
    // unlocked: its intro/arena; dead: walk in past the grave.
    if (direction < 0) {
      const gate = BOSS_LOCATIONS.find((entry) => entry.arenaToX === target.toX);
      const boss = gate ? this.enemies.find((enemy) => enemy.kind === gate.kind) : undefined;
      if (gate && boss?.alive) {
        const status = bossLocationStatus(gate, this.progress());
        if (!status.unlocked) {
          if (this.time.now >= this.bossToastAt) {
            this.bossToastAt = this.time.now + 3000;
            this.toast(lockedBossMessage(status));
          }
          return;
        }
        if (this.auto) this.enterBossArena(gate, -1);
        else this.askToEnter(gate);
        return;
      }
    }
    if (direction > 0) {
      const status = walkStatus(target, this.progress());
      if (!status.open) {
        if (this.time.now >= this.bossToastAt) {
          this.bossToastAt = this.time.now + 3000;
          this.toast(`${target.name}: ${status.reason}`);
        }
        return;
      }
    }
    const firstTime = !this.reachedLocations.includes(target.id);
    if (firstTime) this.reachedLocations.push(target.id);
    // Walking crossing: held direction is kept, so the hero walks on once
    // the loading fade lifts; arrival is just inside the crossed edge.
    this.charge = idleCharge();
    sfx('door');
    this.beginLocationTransition(target, () => {
      this.heroX = crossingArrivalX(target, direction);
      this.heroY = groundAt(this.heroX);
      this.vy = 0; this.grounded = true; this.facing = direction;
      this.locationId = target.id;
      this.positionWorld();
      this.save(); this.refreshUi();
    });
  }

  /** Dark-fade loading screen: destination name + small Lamp indicator.
   *  `onSwap` runs while fully dark; movement resumes at totalMs. */
  private beginLocationTransition(location: LocationDef, onSwap: () => void): void {
    const content = locationTransitionContent(location);
    this.beginTransition(content.title, content.subtitle, onSwap);
  }

  private beginTransition(title: string, subtitle: string, onSwap: () => void, boss?: BossLoadingOptions): void {
    this.transitioning = true;
    const timing = boss ? BOSS_INTRO_TIMING : LOCATION_TRANSITION;
    let close = (): void => {
      this.transitionNode?.classList.remove('on');
      this.transitionNode?.setAttribute('aria-hidden', 'true');
    };
    if (boss && this.overlay) close = showBossLoading(this, this.overlay, boss);
    else {
      if (this.transitionNameNode) this.transitionNameNode.textContent = title;
      if (this.transitionSubNode) this.transitionSubNode.textContent = subtitle;
      this.transitionNode?.setAttribute('aria-hidden', 'false');
      this.transitionNode?.classList.add('on');
    }
    const later = (ms: number, fn: () => void): void => {
      this.transitionTimers.push(window.setTimeout(fn, ms));
    };
    later(timing.swapMs, onSwap);
    later(timing.fadeOutAtMs, close);
    later(timing.totalMs, () => { this.transitioning = false; });
  }

  private askToEnter(gate: BossLocationDef): void {
    if (this.time.now < this.bossToastAt) return;
    this.bossToastAt = this.time.now + 6000;
    this.toast(`${gate.name} laukia už vartų. Spausk veiksmą, kai būsi pasiruošęs`);
  }

  /** Separate arena per boss: entering its gate plays that boss's intro into
   *  its own arena; victory returns to the spot before the gate. */
  private enterBossArena(gate: BossLocationDef, side: 1 | -1): void {
    if (this.transitioning || this.bossArena) return;
    const boss = this.enemies.find((enemy) => enemy.kind === gate.kind);
    if (boss && !boss.alive && gate.kind === 'shovei' && this.umbrakhFate === null) { this.visitKneeling(gate, side, boss); return; }
    if (!boss?.alive) return;
    this.clearControls();
    this.charge = idleCharge();
    sfx('bossHit');
    // Boss always starts the fight at its home spot, never standing on top
    // of the hero at the arena edge (the Orunash-overlap screenshot).
    boss.x = side > 0 ? gate.arenaToX - 84 : gate.arenaFromX + 84; boss.hp = boss.maxHp; boss.phase2 = false;
    this.clearMarks(boss);
    this.tweens.killTweensOf(boss.sprite);
    boss.sprite.setAlpha(1).setAngle(0).setScale(boss.scale).setPosition(0, 6);
    boss.bossMode = 'idle'; boss.bossModeAt = this.time.now; boss.chopHit = 0; boss.chopReady = 0;
    boss.sprite.anims.resume();
    if (MANUAL_BOSSES.has(gate.kind)) { this.autoHeld = this.auto; this.auto = false; }
    this.veitarReturned = 0;
    this.kethtarParries = 0; this.dropAxe();
    this.umbrakhFight().reset(boss);
    boss.attackAt = this.time.now + BOSS_INTRO_TIMING.totalMs + 500;
    boss.lanternAt = boss.attackAt;
    boss.sprite.clearTint();
    boss.sprite.setFlipX(side > 0);
    boss.sprite.play(`${boss.kind}-idle`, true);
    this.bossIntroUntil = this.time.now + BOSS_INTRO_TIMING.totalMs + 350;
    const content = bossArenaContent(gate, locationAt(bossTriggerX(gate)).name);
    this.beginTransition(content.title, content.subtitle, () => {
      this.bossArena = { kind: gate.kind, returnX: arenaReturnX(gate, side), returnFacing: side };
      this.stoneSkin = this.brother.flasks > 0;
      if (this.stoneSkin) {
        this.brother = { ...this.brother, flasks: this.brother.flasks - 1 };
        this.toast('Akmens oda: gauni 30 % mažiau žalos');
        this.save();
      }
      this.heroX = arenaEntryX(gate, side);
      this.heroY = groundAt(this.heroX);
      this.vy = 0; this.grounded = true; this.facing = side;
      this.positionWorld();
      this.save(); this.refreshUi();
      if (gate.kind === 'shovei') {
        this.bossSay(`Umbrakh: „${UMBRAKH_LINES.intro}“`, 3400);
        this.time.delayedCall(3900, () => { if (this.bossArena?.kind === 'shovei' && boss.alive) this.bossSay(`Tu: „${UMBRAKH_LINES.refusal}“`, 2600); });
      }
    }, {
      kind: gate.kind, name: gate.name, epithet: content.intro.epithet, level: boss.level, mini: gate.mini,
      place: locationAt(bossTriggerX(gate)).name, intro: content.intro,
    });
  }

  private visitKneeling(gate: BossLocationDef, side: 1 | -1, boss: Enemy): void {
    this.clearControls();
    this.charge = idleCharge();
    boss.x = side > 0 ? gate.arenaToX - 120 : gate.arenaFromX + 120;
    const content = bossArenaContent(gate, locationAt(bossTriggerX(gate)).name);
    this.beginTransition(content.title, 'Umbrakh vis dar klūpo.', () => {
      this.bossArena = { kind: gate.kind, returnX: arenaReturnX(gate, side), returnFacing: side };
      this.heroX = boss.x - side * 90;
      this.heroY = groundAt(this.heroX);
      this.vy = 0; this.grounded = true; this.facing = side;
      this.umbrakhKneeling = true;
      boss.node.setAlpha(1); boss.sprite.setPosition(0, 6).setAngle(0).setScale(boss.scale).setFlipX(side > 0);
      this.umbrakhFight().kneel(boss);
      boss.hpBar.clear();
      this.positionWorld();
      this.refreshUi();
      this.time.delayedCall(500, () => this.askUmbrakhFate(boss));
    });
  }

  private askUmbrakhFate(boss: Enemy): void {
    if (!this.overlay) return;
    this.auto = false;
    this.clearControls();
    this.transitioning = true;
    showUmbrakhChoice(this.overlay, (fate, reply) => {
      this.umbrakhFate = fate;
      window.localStorage.setItem(`${SAVE_KEY}-umbrakh`, fate);
      this.transitioning = false;
      this.bossSay(reply, UMBRAKH_DEATH_MS);
      if (fate === 'gone') { this.umbrakhKneeling = false; boss.deathAt = this.time.now; boss.sprite.play('umbrakh-death', true); }
      this.time.delayedCall(UMBRAKH_DEATH_MS, () => { this.umbrakhKneeling = false; boss.node.setVisible(false); });
      this.save(); this.refreshUi();
      this.leaveBossArenaAfterVictory('shovei');
    });
  }

  private leaveBossArenaAfterVictory(kind: string): void {
    if (kind === 'shovei' && this.umbrakhFate === null) return;
    const arena = this.bossArena;
    if (!arena || arena.kind !== kind) return;
    const gate = BOSS_LOCATIONS.find((entry) => entry.kind === kind);
    const waitUntil = this.time.now + 9700;
    const leave = (): void => {
      if (!this.bossArena || this.bossArena.kind !== kind || this.transitioning) return;
      if (this.shadowDrop && this.time.now < waitUntil) { this.time.delayedCall(300, leave); return; }
      this.clearControls();
      sfx('door');
      const home = kind === 'shovei' ? LOCATIONS[0] : kind === 'tarren' ? locationById('veikai') : undefined;
      const place = home ?? locationAt(arena.returnX);
      this.beginTransition(place.name, home ? (kind === 'tarren' ? 'Tarren nugalėtas · Bendravardis laukia miesto aikštėje' : 'Umbrakh nugalėtas · Taroth laukia prie vartų') : kind === 'orunash' ? ORUNASH_LINES.end : `${gate?.name ?? ''} nugalėtas · grįžti į lokaciją`, () => {
        this.bossArena = null;
        if (this.autoHeld) { this.auto = true; this.autoHeld = false; }
        if (home) this.auto = false;
        this.heroX = home ? (kind === 'tarren' ? 15910 : 262) : arena.returnX;
        this.heroY = groundAt(this.heroX);
        this.vy = 0; this.grounded = true; this.facing = home ? 1 : arena.returnFacing;
        this.locationId = '';
        this.positionWorld();
        this.save(); this.refreshUi();
        if (kind === PATH_BOSS && this.path === null) this.openPathChoice();
      });
    };
    this.time.delayedCall(kind === 'shovei' ? UMBRAKH_DEATH_MS : 1700, leave);
  }

  private showLocationBanner(location: LocationDef): void {
    if (!this.locBannerNode) return;
    this.locBannerNode.innerHTML = `${location.name}<small>${location.zoneName} · ${location.subtitle}</small>`;
    this.locBannerNode.classList.add('visible');
    window.clearTimeout(this.locBannerTimer);
    this.locBannerTimer = window.setTimeout(() => this.locBannerNode?.classList.remove('visible'), 2400);
  }

  private makeNpc(def: NpcDef, line: string): void {
    const { x, name, sheet } = def;
    const shadow = this.add.ellipse(0, 2, 34, 8, 0x000000, 0.4);
    const stage1 = !sheet.startsWith('town-');
    const sprite = this.add.sprite(0, 0, stage1 ? `${sheet}-idle` : sheet).setOrigin(stage1 ? 48 / 112 : 0.5, stage1 ? 66 / 72 : 1).setScale((stage1 ? 1 : 1.35) * (def.scale ?? 1));

    sprite.play(stage1 ? `${sheet}-idle` : `${sheet}-idle`, true);
    const label = this.add.text(0, -72, name, { fontFamily: FONT, fontSize: '15px', color: '#F3E6C8' })
      .setOrigin(0.5, 1).setStroke('#17100c', 4);
    const bang = this.add.text(0, -92, '!', { fontFamily: FONT, fontSize: '22px', color: '#F2BF4C' })
      .setOrigin(0.5, 1).setStroke('#17100c', 4);
    const node = this.add.container(0, 0).setDepth(8);
    node.add([shadow, sprite, label, bang]);
    if (name === 'Veitar') {
      sprite.setTint(0x0b0512).setTintMode(Phaser.TintModes.FILL);
      label.setColor('#d9b8ff');
      this.veitarOutline = new RareOutline(this, node, sprite);
    }
    this.tweens.add({ targets: bang, y: -98, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.npcs.push({ x, name, fromStage: def.fromStage, untilStage: def.untilStage, line, node, bang });
  }

  private makeInteract(x: number, target: string, line: string, done: boolean, _lantern: boolean): void {
    const node = this.add.container(0, 0).setDepth(7);
    const def = INTERACT_SPRITES[target];
    let img: Phaser.GameObjects.Image | null = null;
    const spriteName = done ? def?.after : def?.before;
    if (def && def.before) {
      img = this.add.image(0, 0, interactiveKey(spriteName ?? def.before)).setOrigin(0.5, 1);
      const ratio = img.width / Math.max(1, img.height);
      img.setDisplaySize(Math.round(def.height * ratio), def.height);
      if (target === 'giesmės dalis' || target === 'prisiminimas') {
        img.setY(-26);
        this.tweens.add({ targets: img, y: -33, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
      node.add(img);
      if (target === 'keltuvas') {
        const lever = this.add.image(52, 0, interactiveKey('lift-lever')).setOrigin(0.5, 1);
        lever.setDisplaySize(Math.round(PROP_HEIGHTS['lift-lever'] * lever.width / lever.height), PROP_HEIGHTS['lift-lever']); node.add(lever);
      }
      if (target === 'sklende' && x % 1200 === 0 && !done) img.setTexture(interactiveKey('sluice-wheel'));
      img.setVisible(!(done && !def.after));
    }
    const bang = this.add.text(0, -(def?.height ? def.height + 26 : 118), '!', { fontFamily: FONT, fontSize: '24px', color: '#F2BF4C' })
      .setOrigin(0.5, 1).setStroke('#17100c', 4);
    node.add(bang);
    this.tweens.add({ targets: bang, y: bang.y - 6, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.interacts.push({ x, target, node, bang, img, done, line });
  }
  private makeEnemy(kind: EnemyKind, x: number, opts?: { hp?: number; scale?: number; splitChild?: boolean; level?: number }): Enemy {
    const stats = mobStats(kind, x);
    const scale = opts?.scale ?? 1;
    const height = Math.round(stats.height * scale);
    const shadow = this.add.ellipse(0, 2, Math.max(20, height * 0.7), 9, 0x000000, 0.45);
    // Normal mobs 112x96 (feet 90, centre 48); Kethtar 144x112 (104/64);
    // Orunash 224x168 (156/104). Scale 1 = hero pixel size.
    const origin = mobOrigin(kind);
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
      bossMode: 'idle', bossModeAt: 0, phase2: false, chargeDir: 1, chargeHit: false, lanternAt: 0, chopHit: 0, chopReady: 0,
      homeX: x, x, hp: maxHp, maxHp, damage: stats.damage,
      gold: opts?.splitChild ? Math.ceil(stats.gold / 2) : stats.gold,
      marks: 0, markUntil: 0, frozenUntil: 0, strikeAt: 0, staggerUntil: 0, provokedUntil: 0, hookAt: 0, sunk: 0, iceBlock: null, markPips,
      attackAt: 0, respawnAt: 0, alive: true, deathAt: 0, node, sprite, hpBar, label, rare: null, perch: null,
    };
    this.enemies.push(enemy);
    return enemy;
  }

  private floorOf(enemy: Enemy): number { return enemy.perch ? enemy.perch.y : groundAt(enemy.x); }

  private standAt(x: number): number { return floorAt(this.platforms, x, this.heroY, groundAt(x)); }

  private buildPerches(): void {
    this.platforms = buildPlatforms(SHOKETH_PLATFORMS, groundAt);
    const opened = parseOpenedChests(window.localStorage.getItem(`${SAVE_KEY}-perch-chests`));
    this.openedChests = opened;
    for (const platform of this.platforms) {
      const key = `platform-${platform.image}`;
      const image = this.add.image(0, 0, key).setOrigin(0.5, 0).setDepth(5);
      const chest = platform.chestGold !== null && !opened.includes(platform.id)
        ? this.add.image(0, 0, interactiveKey('chest')).setOrigin(0.5, 1).setDisplaySize(34, 30).setDepth(6) : null;
      this.platformNodes.push({ platform, image, chest });
      if (platform.mob) {
        const enemy = this.makeEnemy(platform.mob, platform.x);
        enemy.perch = platform;
      }
    }
  }

  private hasMothHeart(): boolean { return wearsMothHeart(this.gear); }

  private inSky(): boolean { return this.heroY < SKY_LIMIT_Y; }

  private bossFight(): boolean { return this.bossArena !== null || this.inSky(); }

  private umbrakhFight(): UmbrakhFight {
    if (this.umbrakh) return this.umbrakh;
    const gate = BOSS_LOCATIONS.find((entry) => entry.kind === 'shovei');
    const boss = (): Enemy | undefined => this.enemies.find((enemy) => enemy.kind === 'shovei');
    this.umbrakh = new UmbrakhFight(this, {
      hero: () => ({ x: this.heroX, y: this.heroY }),
      ground: groundAt,
      clampX: (x) => (gate ? clampBossArenaX(gate, x) : x),
      screen: (x) => ({ x: x - this.camX, y: this.groundScreenY + groundAt(x) }),
      hurt: (damage, parryable) => this.hurtHero(damage, parryable ? boss() : undefined),
      cue: (msLeft) => { const foe = boss(); if (foe) this.parryCue(foe, msLeft); },
      speak: (text) => this.bossSay(text),
      toast: (text) => this.toast(text),
      shake: (ms, strength) => this.cameras.main.shake(ms, strength),
      mark: (x, width, ms) => this.fx.groundMark(x, groundAt(x), width, 0x9b5cff, ms),
      burst: (x) => this.fx.shards(x, groundAt(x) - 10, [0xb06cff, 0x6a2fc0, 0x24103a], 14, 60, 420),
      clearParry: () => { if (this.parried === boss()) this.parried = null; },
      finishing: () => this.finisher !== null,
      awaitsFate: () => this.umbrakhFate === null,
    });
    return this.umbrakh;
  }

  private buildMorvena(): void {
    this.towerBuilt = false;
    this.mothSaved = false;
    this.climbShade = this.add.rectangle(0, 0, 4000, 2000, 0x130a08, 1).setOrigin(0, 0).setDepth(2.3).setScrollFactor(0).setVisible(false);
    const arena: Platform = { ...ARENA_PLATFORM };
    this.platforms = [...this.platforms, arena];
    const enemy = this.makeEnemy('morvena', TOWER_X + 150);
    enemy.perch = arena;
    enemy.node.setVisible(false);
    this.morvenaEnemy = enemy;
    this.morvena = new MorvenaFight(this, {
      hero: () => ({ x: this.heroX, y: this.heroY, grounded: this.grounded, down: this.hp <= 0 }),
      teleport: (x, y) => {
        this.heroX = x; this.heroY = y; this.vy = 0; this.grounded = true; this.facing = 1;
        this.auto = false; this.autoHeld = false; this.clearControls();
        this.cameras.main.fadeIn(420, 12, 6, 20);
        this.positionWorld();
      },
      hurt: (damage) => this.hurtHero(damage),
      parried: (threatX) => {
        if (!parries(this.time.now, this.parryAt, this.facing, this.heroX, threatX)) return false;
        this.parryReadyAt = 0;
        this.invulnUntil = Math.max(this.invulnUntil, this.time.now + 500);
        this.fx.play('spark', this.heroX + this.facing * 22, this.heroY - 34, { tint: 0xffe9a8, scale: 1.6 });
        this.cameras.main.shake(120, 0.006);
        return true;
      },
      cue: (msLeft) => { this.parryCue(enemy, msLeft); },
      say: (x, y, text, color) => this.floating(x, y, text, color, 20, 900),
      toast: (text) => this.toast(text),
      speak: (text, ms) => this.bossSay(text, ms),
      hush: () => { this.tweens.killTweensOf(this.bossLine); this.bossLine.setVisible(false); },
      shake: (ms, strength) => this.cameras.main.shake(ms, strength),
      heroDamage: () => this.heroDamage(),
      heroMaxHp: () => this.heroMaxHp(),
      unlocked: () => this.defeatedBosses.includes(MORVENA_UNLOCK_BOSS),
      beaten: () => false,
    }, enemy, arena);
    this.morvena.reset();
  }

  private deliverMothLetter(): void {
    const key = `${SAVE_KEY}-moth-letter`;
    if (!this.defeatedBosses.includes(MORVENA_UNLOCK_BOSS) || this.bossFight() || this.transitioning || this.hp <= 0) return;
    if (window.localStorage.getItem(key) === '1') return;
    window.localStorage.setItem(key, '1');
    this.bossSay(MORVENA_LINES.letter, 9000);
  }

  private updateMorvena(time: number, dt: number): void {
    this.deliverMothLetter();
    if (!this.towerBuilt && this.defeatedBosses.includes(MORVENA_UNLOCK_BOSS)) {
      this.towerBuilt = true;
      for (const platform of TOWER_PLATFORMS) {
        const image = this.add.image(0, 0, `platform-${platform.image}`).setOrigin(0.5, 0).setDepth(5);
        this.platforms = [...this.platforms, platform];
        this.platformNodes.push({ platform, image, chest: null });
      }
    }
    if (this.inSky()) {
      this.heroX = this.morvena?.clampX(this.heroX) ?? this.heroX;
      this.auto = false;
    }
    if (!this.bossFight()) this.mothSaved = false;
    this.morvena?.update(time, dt, this.camX, this.groundScreenY);
    const climbing = this.towerBuilt && Math.abs(this.heroX - TOWER_X) < 280;
    const wanted = this.inSky() ? ARENA_Y : climbing ? Math.min(0, this.heroY + 190) : 0;
    const camera = this.cameras.main;
    this.climbShade?.setY(this.groundScreenY - 2).setVisible(!this.inSky() && camera.scrollY < -1);
    camera.scrollY = this.inSky() || camera.scrollY < SKY_LIMIT_Y ? wanted : camera.scrollY + (wanted - camera.scrollY) * Math.min(1, dt * 7);
  }

  private drawEnemyBar(enemy: Enemy): void {
    enemy.hpBar.clear();
    if (!enemy.alive) return;
    const barW = 110;
    enemy.hpBar.fillStyle(0x17100c, 0.85);
    enemy.hpBar.fillRect(-barW / 2, -enemy.height - 10, barW, 6);
    enemy.hpBar.fillStyle(0xf2bf4c, 1);
    enemy.hpBar.fillRect(-barW / 2 + 1, -enemy.height - 9, (barW - 2) * Phaser.Math.Clamp(enemy.hp / enemy.maxHp, 0, 1), 4);
  }

  private updatePerches(): void {
    const width = this.scale.width;
    for (const node of this.platformNodes) {
      const { platform, image, chest } = node;
      const visible = !this.bossArena && Math.abs(platform.x - this.heroX) < width + platform.width;
      const x = platform.x - this.camX;
      const y = this.groundScreenY + platform.y;
      image.setPosition(x, y - platform.surface).setVisible(visible);
      chest?.setPosition(x, y + 2).setVisible(visible);
      if (!chest || !this.grounded || this.heroDown || Math.abs(this.heroY - platform.y) > 2 || Math.abs(this.heroX - platform.x) > 28) continue;
      const gold = platform.chestGold ?? 0;
      chest.destroy();
      node.chest = null;
      this.openedChests.push(platform.id);
      window.localStorage.setItem(`${SAVE_KEY}-perch-chests`, this.openedChests.join(','));
      this.state.gold += gold;
      this.gainOre(CHEST_ORE);
      this.floating(platform.x, platform.y - 60, `+${gold} auksas`, '#F2BF4C', 30, 1200);
      this.floating(platform.x, platform.y - 84, `+${CHEST_ORE} rūdos`, '#d8c8a8', 30, 1200);
      this.fx.play('spark', platform.x, platform.y - 18, { tint: 0xf2bf4c, scale: 1.4 });
      sfx('levelup');
      this.save(); this.refreshUi();
    }
  }

  private hurtHero(rawAmount: number, striker?: Enemy): void {
    if (this.hp <= 0 || this.transitioning || this.time.now < this.invulnUntil) return; // dead heroes take no further hits: one death, one gold loss, one respawn
    this.lastCombatAt = this.time.now;
    if (striker && this.bossArena && parries(this.time.now, this.parryAt, this.facing, this.heroX, striker.x)) { this.parrySuccess(striker); return; }
    if (this.time.now < this.shadowGuardUntil) { this.absorbHit(); return; }
    const fx = this.effects();
    if (Math.random() < fx.dodgeChance) { this.floating(this.heroX, this.heroY - 84, 'Išvengta', '#bfe6ff'); return; }
    const amount = damageAfterArmor(this.stoneSkin && this.bossArena ? rawAmount * FLASK_DAMAGE_MULTIPLIER : rawAmount, this.heroArmor());
    if (!(KETHTAR_TEST_ENDLESS_HP && this.bossArena?.kind === 'kethtar') && !(MORVENA_TEST_ENDLESS_HP && this.inSky())) this.hp -= amount;
    if (this.hp <= 0 && this.bossFight() && !this.mothSaved && this.hasMothHeart()) {
      this.mothSaved = true;
      this.hp = Math.round(this.heroMaxHp() * MOTH_HEART_SAVE_SHARE); this.invulnUntil = this.time.now + 1500;
      this.floating(this.heroX, this.heroY - 120, 'Kandies širdis!', '#d8a8ff');
    }
    if (fx.thornsPct > 0) {
      const foe = this.nearestEnemy(150);
      if (foe) this.splashFoe(foe, this.heroDamage() * fx.thornsPct);
    }
    if (this.hp <= 0 && fx.secondWindMs > 0 && this.time.now >= this.secondWindAt) {
      this.secondWindAt = this.time.now + fx.secondWindMs;
      this.hp = 1; this.invulnUntil = this.time.now + 1500;
      this.floating(this.heroX, this.heroY - 120, 'Išgyvenai!', '#ffe9a8');
    }
    this.floating(this.heroX, this.heroY - 84, `-${amount}`, '#ff8a7a');
    sfx('hurt');
    if (this.charge.source !== null && performance.now() - this.charge.startedAt > HOLD_BREAK_MS) {
      this.charge = idleCharge();
      this.floating(this.heroX, this.heroY - 112, 'Nutraukta', '#c9b18a');
    }
    if (this.hp > 0) {
      if (!isStriking(this.animMachine, this.time.now)) requestAnim(this.animMachine, { state: 'hurt', until: this.time.now + 260 }, this.time.now);
      this.heroSprite.setTint(0xff8a7a);
      this.time.delayedCall(140, () => this.heroSprite.clearTint());
    }
    this.refreshUi();
    if (this.hp <= 0) {
      this.charge = idleCharge(); // a charge held through death must not fire at respawn
      this.shadowFx.cancel(); this.shadowGuardUntil = 0;
      requestAnim(this.animMachine, { state: 'death' }, this.time.now);
      this.heroSprite.setAngle(-72);
      const respawnLocation = deathRespawnLocation(this.heroX);
      const respawnX = deathRespawnX(this.heroX);
      const spared = this.bossArena?.kind === 'veitar' || this.path === null;
      const lost = spared ? 0 : goldLeftBehind(this.state.gold);
      const forgotten = spared ? 0 : this.lostGold?.gold ?? 0;
      this.state.gold -= lost;
      const nameless = letterCost(this.heroName, this.letters).nameless;
      if (!spared) this.lostGold = !nameless && (lost > 0 || !this.shadowHeard) ? { x: lostGoldPlace(this.bossArena ? spotBeforeGate(this.bossArena.returnX, this.bossArena.returnFacing) : this.heroX, respawnX), gold: lost } : null;
      this.dodgeUntil = 0;
      for (const enemy of this.enemies) enemy.provokedUntil = 0;
      this.auto = false; this.autoHeld = false; this.clearControls(); this.resetBossEncounter(this.bossArena?.kind); this.bossArena = null; // Auto must not run back / skip bosses after death
      this.time.delayedCall(900, () => {
        this.heroSprite.setAngle(0);
        requestAnim(this.animMachine, { state: 'idle' }, this.time.now);
        this.hp = this.heroMaxHp();
        this.heroX = respawnX; this.heroY = groundAt(this.heroX); this.vy = 0; this.grounded = true;
        this.locationId = '';
        this.spawnOwnShadow();
        const gone = forgotten > 0 ? ` Ankstesni ${forgotten} aukso dingo.` : '';
        if (spared) this.toast('Auksas liko su tavimi. Vartai laukia.');
        else if (nameless) this.toast(lost > 0 ? `Be vardo aukso niekas nesaugo. Dingo ${lost}.` : `Atsigavai lokacijos pradžioje (${respawnLocation.name}).`);
        else if (!this.shadowHeard) this.toast(lost > 0 ? `Ten, kur kritai, kažkas liko stovėti. Jis turi ${lost} tavo aukso.` : 'Ten, kur kritai, kažkas liko stovėti.');
        else this.toast(lost > 0 ? `Tavo šešėlis saugo ${lost} aukso. Nugalėk jį ir atsiimk.${gone}` : `Atsigavai lokacijos pradžioje (${respawnLocation.name}).${gone}`);
        this.save();
        this.refreshUi();
        this.positionWorld();
      });
    }
  }

  // Kethtar: chase, then 3 telegraphed axe chops, then tired 2 s.
  // Orunash: charge, fire wave, horn swing, then tired; phase 2 dark.
  private updateBoss(enemy: Enemy, time: number, dt: number): void {
    const gate = BOSS_LOCATIONS.find((entry) => entry.kind === enemy.kind);
    if (gate && !bossLocationStatus(gate, this.progress()).unlocked) {
      const idleKey = `${enemy.kind}-idle`;
      if (enemy.sprite.anims.currentAnim?.key !== idleKey) enemy.sprite.play(idleKey, true);
      return; // arena locked: boss waits, cannot be fought early
    }
    // During the intro/loading animation the boss holds its pose at home;
    // it must not chase or hit the hero behind the loading screen.
    if (this.transitioning || this.time.now < this.bossIntroUntil) {
      if (enemy.kind === 'shovei') { this.umbrakhFight().hold(enemy, time); enemy.attackAt = Math.max(enemy.attackAt, time + 1200); return; }
      const idleKey = `${enemy.kind}-idle`;
      if (enemy.sprite.anims.currentAnim?.key !== idleKey) enemy.sprite.play(idleKey, true);
      return;
    }
    if (gate && enemy.bossMode !== 'charge' && enemy.bossMode !== 'retreat') {
      enemy.x = bossHeroSeparationX(enemy.x, this.heroX, gate);
    }
    if (enemy.kind === 'shovei') {
      if (this.bossArena?.kind === 'shovei') this.umbrakhFight().update(enemy, time, dt);
      else this.umbrakhFight().hold(enemy, time);
      return;
    }
    if (enemy.bossMode === 'parried') {
      const long = enemy.kind === 'kethtar' && this.kethtarParries % KETHTAR_PARRIES_FOR_LONG_STUN === 0;
      if (enemy.kind === 'kethtar') enemy.sprite.setTexture('kethtar-stun', kethtarStunFrame(time - enemy.bossModeAt));
      if (time - enemy.bossModeAt < (long ? KETHTAR_LONG_STUN_MS : PARRY_STUN_MS) || this.finisher) return;
      enemy.bossMode = 'idle'; enemy.attackAt = time + 500;
      if (enemy.kind === 'kethtar') enemy.chopReady += 1;
      enemy.sprite.clearTint(); enemy.sprite.anims.resume();
      if (this.parried === enemy) this.parried = null;
      this.bossRestPose(enemy);
    }
    const dist = this.heroX - enemy.x;
    const near = this.isFoe(enemy) && Math.abs(dist) < 340 && Math.abs(this.heroY - this.floorOf(enemy)) < 110;
    const arena = enemy.kind === 'kethtar' ? 240 : 320;
    const clampArena = (): void => { enemy.x = gate ? clampBossArenaX(gate, enemy.x) : Phaser.Math.Clamp(enemy.x, enemy.homeX - arena, enemy.homeX + arena); };
    if (enemy.kind === 'tarren') { this.updateTarren(enemy, time, dt, dist, clampArena); return; }
    if (enemy.kind === 'veitar') { this.updateVeitar(enemy, time, dt, dist, clampArena); return; }
    if (enemy.kind === 'gradul') { this.updateGradul(enemy, time, dt, dist, near, clampArena); return; }
    if (enemy.kind === 'nashvei') { this.updateNashvei(enemy, time, dt, dist, near, clampArena); return; }
    if (enemy.kind !== 'kethtar' && enemy.kind !== 'orunash') {
      // Generic zone boss: chase, telegraphed slam/charge, phase 2 faster.
      const phase2 = enemy.hp < enemy.maxHp / 2;
      if (phase2 && !enemy.phase2) { enemy.phase2 = true; this.toast(`${enemy.name}: antra fazė!`); sfx('bossHit'); }
      if (enemy.bossMode === 'tele') {
        enemy.sprite.setFlipX(dist < 0); enemy.sprite.setTint(Math.floor(time / 110) % 2 === 0 ? 0xffb0a0 : 0xffffff);
        this.parryCue(enemy, 650 - (time - enemy.bossModeAt));
        if (time - enemy.bossModeAt >= 650) {
          enemy.bossMode = 'idle'; enemy.attackAt = time + (phase2 ? 850 : 1250); enemy.sprite.clearTint();
          enemy.sprite.play(`${enemy.kind}-attack`, true); sfx('hit'); this.cameras.main.shake(130, 0.005);
          this.bossStrikePose(enemy, Math.sign(dist) || 1);
          this.bossStrikeFx(enemy, enemy.x + (Math.sign(dist) || 1) * (enemy.attackRange + 14));
          if (Math.abs(dist) <= enemy.attackRange + 46 && Math.abs(this.heroY - this.floorOf(enemy)) < 70) this.hurtHero(enemy.damage, enemy);
          if (enemy.bossMode !== 'parried' && enemy.kind === 'umgra' && Math.abs(dist) < 90) {
            this.heroSlowUntil = time + 1600;
            this.swallowedUntil = time + 1600;
            this.toast('Umgra tave prarijo — spausk veiksmą!');
          }
        }
        return;
      }
      if (!near) { this.bossLeash(enemy, dt); return; }
      enemy.sprite.setFlipX(dist < 0);
      if (Math.abs(dist) > enemy.attackRange) {
        enemy.x += Math.sign(dist) * enemy.speed * (phase2 ? 1.3 : 1) * freezeSpeedFactor(enemy.frozenUntil, enemy.slowUntil, time, true) * dt; clampArena();
        if (enemy.sprite.anims.currentAnim?.key !== `${enemy.kind}-run`) enemy.sprite.play(`${enemy.kind}-run`, true);
      } else if (time >= enemy.attackAt) { enemy.bossMode = 'tele'; enemy.bossModeAt = time; this.bossWindupPose(enemy, Math.sign(dist) || 1); }
      else if (enemy.sprite.anims.currentAnim?.key !== `${enemy.kind}-idle`) enemy.sprite.play(`${enemy.kind}-idle`, true);
      return;
    }
    const dir = Math.sign(dist) || 1;
    const pace = freezeSpeedFactor(enemy.frozenUntil, enemy.slowUntil, time, true);
    if (enemy.kind === 'kethtar') this.updateKethtar(enemy, time, dt, dist, dir, pace, near, clampArena);
    else this.updateOrunash(enemy, time, dt, dist, dir, pace, clampArena);
  }

  private parryCue(enemy: Enemy, msLeft: number): void {
    if (msLeft > PARRY_CUE_MS || msLeft <= 0 || this.time.now < this.parryCued) return;
    this.parryCued = this.time.now + PARRY_CUE_MS + 120;
    this.shieldUntil = this.time.now + msLeft + 60;
    this.floating(enemy.x, this.floorOf(enemy) - enemy.height - 40, 'DABAR!', '#ffd76a', 10, PARRY_CUE_MS);
  }

  private parry(): void {
    const now = this.time.now;
    if (!this.bossFight() || this.finisher || this.transitioning || this.animMachine.state === 'death' || now < this.parryReadyAt) return;
    if (this.sheet && !this.sheet.classList.contains('hidden')) return;
    const boss = this.enemies.find((enemy) => enemy.alive && enemy.kind === this.bossArena?.kind);
    const threatX = this.inSky() ? this.morvenaEnemy?.x : this.axe && !this.axe.parried ? this.axe.x : boss?.x;
    if (threatX !== undefined) this.facing = threatX >= this.heroX ? 1 : -1;
    this.parryAt = now;
    this.shieldUntil = 0;
    this.parryReadyAt = now + PARRY_COOLDOWN_MS;
    this.animMachine.until = 0;
    requestAnim(this.animMachine, { state: 'attack', until: now + PARRY_ANIM_MS }, now);
    this.heroSprite.play(`${this.heroKind}-parry`, false);
    this.heroSprite.setFlipX(this.facing < 0);
    sfx('swing');
  }

  private parrySuccess(foe: Enemy): void {
    this.parried = foe;
    this.parryReadyAt = 0;
    this.invulnUntil = Math.max(this.invulnUntil, this.time.now + 500);
    foe.bossMode = 'parried'; foe.bossModeAt = this.time.now;
    this.tweens.killTweensOf(foe.sprite);
    foe.sprite.setPosition(0, 6).setScale(foe.scale).setTint(0x9db3ff);
    foe.sprite.anims.pause();
    if (foe.kind === 'kethtar') {
      this.kethtarParries += 1;
      foe.sprite.anims.stop();
      foe.sprite.setTexture('kethtar-stun', 0);
      if (this.kethtarParries % KETHTAR_PARRIES_FOR_LONG_STUN === 0) this.floating(foe.x, groundAt(foe.x) - 130, 'Apsvaigo!', '#cfe3a8', 20, 1400);
    }
    this.fx.play('spark', this.heroX + this.facing * 22, this.heroY - 34, { tint: this.nameless() ? NAMELESS_SLASH_TINT : 0xffe9a8, scale: 1.6 });
    this.animMachine.until = 0;
    requestAnim(this.animMachine, { state: 'attack', until: this.time.now + PARRY_ANIM_MS / 2 }, this.time.now);
    this.heroSprite.play(`${this.heroKind}-parry-hit`, false);
    this.hitstop(true);
    sfx('bossHit');
    this.floating(this.heroX, this.heroY - 100, 'Atmušta! SMŪGIS', '#ffe9a8', 30, 1100);
  }

  private startFinisher(foe: Enemy): void {
    const facing = foe.x >= this.heroX ? 1 : -1;
    const toX = this.safeLandingX(this.heroX, foe.x + facing * FINISHER_BEHIND_PX);
    const now = this.time.now;
    this.parried = null;
    this.finisher = { foe, startedAt: now, fromX: this.heroX, toX, facing, hit: false };
    this.facing = facing;
    this.vy = 0; this.heroY = groundAt(this.heroX); this.grounded = true;
    this.charge = idleCharge();
    this.invulnUntil = Math.max(this.invulnUntil, now + FINISHER_MS + 300);
    foe.bossModeAt = now;
    this.finisherShade = this.add.rectangle(0, 0, 4000, 4000, 0x040008, 0.6).setOrigin(0, 0).setScrollFactor(0).setDepth(7);
    this.animMachine.until = 0;
    requestAnim(this.animMachine, { state: 'attack', until: now + FINISHER_MS }, now);
    this.heroSprite.anims.stop();
    this.heroSprite.setTexture(`${this.heroKind}-fin`, 0).setFlipX(facing < 0);
    sfx('dodge');
  }

  private updateFinisher(time: number): void {
    const move = this.finisher;
    if (!move) return;
    const elapsed = time - move.startedAt;
    if (elapsed >= FINISHER_MS || this.animMachine.state === 'death' || !this.bossArena) {
      this.finisher = null;
      this.finisherShade?.destroy(); this.finisherShade = null;
      this.facing = move.foe.x >= this.heroX ? 1 : -1;
      return;
    }
    const before = this.heroX;
    this.heroX = finisherX(move.fromX, move.toX, elapsed);
    this.heroY = groundAt(this.heroX);
    this.heroSprite.setTexture(`${this.heroKind}-fin`, finisherFrame(elapsed)).setFlipX(move.facing < 0);
    if (this.heroX !== before) this.fx.play('smoke', this.heroX, this.heroY - 20, { scale: 0.6, tint: 0xd0203a, behind: true });
    if (!move.hit && elapsed >= FINISHER_HIT_MS) {
      move.hit = true;
      if (!move.foe.alive) return;
      const at = this.bodyOf(move.foe);
      for (const side of [1, -1] as const) this.fx.play('slash', at.x, at.y, { facing: side, scale: 1.2, tint: 0xff2a3a });
      this.fx.shards(at.x, at.y, [0xff2a3a, 0x8a0f1f], 18, 60, 420);
      this.cameras.main.shake(180, 0.008);
      sfx('bossHit');
      this.damageEnemy(move.foe, Math.round(this.heroDamage() * FINISHER_DAMAGE), true);
    }
  }

  private bossPlay(enemy: Enemy, key: string): void {
    if (enemy.sprite.anims.currentAnim?.key !== key || !enemy.sprite.anims.isPlaying) enemy.sprite.play(key, true);
  }

  private updateKethtar(enemy: Enemy, time: number, dt: number, dist: number, dir: number, pace: number, near: boolean, clampArena: () => void): void {
    if (enemy.bossMode === 'tired') {
      const elapsed = time - enemy.bossModeAt;
      if (elapsed < KETHTAR_TIRED_MS) {
        enemy.sprite.setTexture('kethtar-stuck', kethtarStuckFrame(elapsed)).setTint(0x9db38a);
        return;
      }
      enemy.bossMode = 'idle'; enemy.attackAt = time + 350;
      enemy.sprite.clearTint();
      return;
    }
    if (enemy.bossMode === 'move') { this.runKethtarMove(enemy, time, dt, dist, pace, clampArena); return; }
    enemy.sprite.clearTint();
    if (!enemy.phase2 && enemy.hp <= enemy.maxHp / 2) {
      enemy.phase2 = true;
      this.toast('Kethtar įniršo!');
      this.cameras.main.shake(300, 0.01);
      sfx('bossHit');
    }
    if (!near) { this.bossLeash(enemy, dt); return; }
    enemy.sprite.setFlipX(dist < 0);
    const move = kethtarMoveAt(enemy.chopReady);
    const reach = move === 'throw' ? KETHTAR_AXE_RANGE - 60 : enemy.attackRange;
    if (Math.abs(dist) > reach) {
      enemy.x += dir * enemy.speed * 1.7 * pace * dt; clampArena();
      this.bossPlay(enemy, 'kethtar-run');
    } else if (time >= enemy.attackAt) {
      enemy.bossMode = 'move'; enemy.bossModeAt = time; enemy.chopHit = 0; enemy.chargeDir = dir;
      this.kethtarFeintMs = kethtarFeint(move, Math.random());
      enemy.sprite.anims.stop();
      enemy.sprite.setTexture(`kethtar-${move}`, 0);
      if (move === 'slam') this.floating(enemy.x, this.floorOf(enemy) - 120, 'ŠOK!', '#ff4a4a', 12, 900);
    } else this.bossPlay(enemy, 'kethtar-idle');
  }

  private runKethtarMove(enemy: Enemy, time: number, dt: number, dist: number, pace: number, clampArena: () => void): void {
    const move = kethtarMoveAt(enemy.chopReady);
    const def = KETHTAR_MOVES[move];
    const speed = enemy.phase2 ? KETHTAR_PHASE2_SPEED : 1;
    const { at: elapsed, wait } = kethtarHold(move, (time - enemy.bossModeAt) * speed, this.kethtarFeintMs);
    const nextHit = def.hits[enemy.chopHit];
    if (nextHit !== undefined && (enemy.chopHit === 0 || elapsed > nextHit - 300)) enemy.chargeDir = Math.sign(dist) || 1;
    const dir = enemy.chargeDir;
    const frame = kethtarFrame(move, elapsed);
    const caught = move === 'throw' && enemy.chopHit > 0 && !this.axe;
    if (frame === null || caught) { this.endKethtarMove(enemy, time); return; }
    enemy.sprite.setTexture(`kethtar-${move}`, move === 'throw' && enemy.chopHit > 0 && !this.axe ? 5 : frame).setFlipX(dir < 0);
    if (nextHit !== undefined) {
      if (def.parryable) this.parryCue(enemy, move === 'throw' ? Number.POSITIVE_INFINITY : (nextHit - elapsed + wait) / speed);
      if ((move === 'double' || move === 'heavy') && enemy.chopHit === 0 && Math.abs(dist) > 70) { enemy.x += dir * enemy.speed * 1.4 * pace * dt; clampArena(); }
      if (elapsed >= nextHit) {
        enemy.chopHit += 1;
        this.strikeKethtar(enemy, move, dir);
      }
    }
    if (move === 'throw' && this.axe) this.updateAxe(enemy, time, dt);
  }

  private strikeKethtar(enemy: Enemy, move: KethtarMove, dir: number): void {
    const damage = Math.round(enemy.damage * KETHTAR_MOVES[move].damage);
    const dist = this.heroX - enemy.x;
    sfx('hit');
    if (move === 'throw') {
      const x = enemy.x + dir * 46;
      const sprite = this.add.sprite(x - this.camX, this.groundScreenY + groundAt(x) - 40, 'kethtar-axe', 0).setDepth(9).setFlipX(dir < 0);
      this.axe = { sprite, x, dir, fromX: x, returning: false, parried: false, hit: false };
      return;
    }
    const hitX = enemy.x + dir * 62;
    this.fx.play('smoke', hitX, groundAt(hitX) + 4, { tint: move === 'slam' ? 0xff5a4a : 0xb7a27c });
    if (move === 'slam') {
      this.fx.shards(hitX, groundAt(hitX) - 6, [0xff4a4a, 0x8a1f1f, 0x5a5a66], 26, 80, 520);
      this.cameras.main.shake(220, 0.01);
      if (Math.abs(dist) <= KETHTAR_SLAM_REACH && this.heroY > groundAt(this.heroX) - KETHTAR_SLAM_JUMP_PX) this.hurtHero(damage);
      return;
    }
    this.fx.shards(hitX, groundAt(hitX) - 6, [0x8fa33c, 0x6d5a45, 0xd08a35], move === 'heavy' ? 22 : 10, 58, 420);
    this.cameras.main.shake(130, move === 'heavy' ? 0.008 : 0.004);
    if (dist * dir >= -20 && Math.abs(dist) <= 100 && Math.abs(this.heroY - this.floorOf(enemy)) < 46) this.hurtHero(damage, enemy);
  }

  private updateAxe(enemy: Enemy, time: number, dt: number): void {
    const axe = this.axe;
    if (!axe) return;
    const heading = axe.returning ? Math.sign(enemy.x - axe.x) || -axe.dir : axe.dir;
    axe.x += heading * KETHTAR_AXE_SPEED * (axe.parried ? 1.6 : 1) * dt;
    if (!axe.returning && Math.abs(axe.x - axe.fromX) >= KETHTAR_AXE_RANGE) { axe.returning = true; axe.hit = false; }
    axe.sprite.setPosition(axe.x - this.camX, this.groundScreenY + groundAt(axe.x) - 40).setFrame(Math.floor(time / 60) % 6);
    const gap = axe.x - this.heroX;
    if (!axe.hit && !axe.parried) {
      if (Math.sign(gap) === -heading) this.parryCue(enemy, (Math.abs(gap) / KETHTAR_AXE_SPEED) * 1000);
      if (Math.abs(gap) < 30 && this.heroY > groundAt(this.heroX) - 44) {
        if (parries(this.time.now, this.parryAt, this.facing, this.heroX, axe.x)) {
          axe.parried = true; axe.returning = true;
          this.parryReadyAt = 0;
          this.fx.play('spark', axe.x, groundAt(axe.x) - 40, { tint: 0xffe9a8, scale: 1.4 });
          this.floating(this.heroX, this.heroY - 100, 'Atmušta!', '#ffe9a8', 20, 700);
          sfx('bossHit');
        } else {
          axe.hit = true;
          this.hurtHero(Math.round(enemy.damage * KETHTAR_MOVES.throw.damage));
        }
      }
    }
    if (axe.returning && Math.abs(axe.x - enemy.x) < 28) {
      const parried = axe.parried;
      this.dropAxe();
      if (parried) {
        this.parrySuccess(enemy);
        this.damageEnemy(enemy, Math.round(this.heroDamage() * 2), true);
      }
    }
  }

  private endKethtarMove(enemy: Enemy, time: number): void {
    this.dropAxe();
    enemy.chopReady += 1;
    enemy.sprite.clearTint();
    if (enemy.chopReady % (enemy.phase2 ? KETHTAR_PHASE2_MOVES_BEFORE_TIRED : KETHTAR_MOVES_BEFORE_TIRED) === 0) {
      enemy.bossMode = 'tired'; enemy.bossModeAt = time;
      this.floating(enemy.x, this.floorOf(enemy) - 110, 'Kirvis įstrigo!', '#cfe3a8');
    } else {
      enemy.bossMode = 'idle'; enemy.attackAt = time + (enemy.phase2 ? (enemy.chopReady % 2 === 1 ? 0 : 500) : 650);
    }
  }

  private dropAxe(): void {
    this.axe?.sprite.destroy();
    this.axe = null;
  }

  private guardAlreadyBeaten(): string | null {
    const target = QUESTS[this.questStage]?.target;
    const guard = BOSS_LOCATIONS.find((gate) => gate.kind === target)?.requiresDefeated ?? null;
    return guard !== null && this.defeatedBosses.includes(guard) ? guard : null;
  }

  private bossSay(text: string, ms = 3600): void {
    this.tweens.killTweensOf(this.bossLine);
    this.bossLine.setText(text).setWordWrapWidth(Math.min(340, this.scale.width - 40))
      .setPosition(this.scale.width / 2, this.groundScreenY + groundAt(this.heroX) - 176).setAlpha(0).setVisible(true);
    this.tweens.add({
      targets: this.bossLine, alpha: 1, duration: 260, hold: ms, yoyo: true,
      onComplete: () => this.bossLine.setVisible(false),
    });
  }

  private startOrunashMove(enemy: Enemy, move: OrunashMove, time: number, dir: number): void {
    enemy.bossMode = `${move}-tele`;
    enemy.bossModeAt = time;
    enemy.chargeDir = dir;
    this.bossWindupPose(enemy, dir); this.orunashHint(enemy, move); sfx('bossHit');
  }

  private orunashHint(enemy: Enemy, move: OrunashMove): void {
    if (this.orunashSeen[move] >= 3) return;
    this.orunashSeen[move] += 1;
    this.floating(this.heroX, this.heroY - 96, ORUNASH_HINTS[move], '#F2BF4C', 14, 850);
  }

  private updateVeitar(enemy: Enemy, time: number, dt: number, dist: number, clampArena: () => void): void {
    if (this.bossArena?.kind !== 'veitar' || this.hp <= 0) return;
    const powers = enemy.phase2 ? veitarPowers(this.letters) : VEITAR_NO_POWERS;
    const elapsed = time - enemy.bossModeAt;
    const dir = dist < 0 ? -1 : 1;
    const enter = (mode: string): void => { enemy.bossMode = mode; enemy.bossModeAt = time; };
    const finish = (): void => { enter('idle'); enemy.chopReady += 1; enemy.attackAt = time + VEITAR_REST_MS * powers.tempo; enemy.sprite.clearTint(); };
    const pose = (key: string): void => { if (enemy.sprite.anims.currentAnim?.key !== key) enemy.sprite.play(key, true); };
    const walk = (speed: number): void => {
      enemy.sprite.setFlipX(dir < 0);
      enemy.x += dir * speed * freezeSpeedFactor(enemy.frozenUntil, enemy.slowUntil, time, true) / powers.tempo * dt; clampArena();
      pose('veitar-run');
    };
    if (enemy.chopHit === 0) {
      enemy.chopHit = 1; enemy.chopReady = 0;
      this.bossSay(VEITAR_LINES.start, 2200);
    }
    if (enemy.bossMode === 'approach') {
      if (Math.abs(dist) > VEITAR_THRUST_LENGTH - 60 && elapsed < VEITAR_APPROACH_MS) { walk(enemy.speed * 1.6); return; }
      enter('thrust-tele');
      enemy.chargeDir = dir;
      enemy.sprite.setFlipX(dir < 0);
      enemy.sprite.anims.stop();
      enemy.sprite.setTexture('veitar-attack', 1);
      sfx('bossHit');
    } else if (enemy.bossMode === 'thrust-tele') {
      enemy.sprite.setTint(Math.floor(time / 90) % 2 === 0 ? 0xd9a8ff : 0xffffff);
      this.parryCue(enemy, VEITAR_THRUST_TELEGRAPH_MS * powers.tempo - elapsed);
      if (elapsed < VEITAR_THRUST_TELEGRAPH_MS * powers.tempo) return;
      enter('charge');
      enemy.sprite.clearTint();
      enemy.sprite.play('veitar-attack', true);
      sfx('hit'); this.cameras.main.shake(120, 0.004);
      if (thrustHits(enemy.x, enemy.chargeDir, this.heroX) && Math.abs(this.heroY - this.floorOf(enemy)) < 46) {
        this.hurtHero(Math.round(enemy.damage * powers.damageMult), enemy);
      }
    } else if (enemy.bossMode === 'charge') {
      if (elapsed < VEITAR_THRUST_MS) { enemy.x += enemy.chargeDir * ((VEITAR_THRUST_LENGTH - 80) / VEITAR_THRUST_MS) * 1000 * dt; clampArena(); }
      else if (elapsed > 520) finish();
    } else if (enemy.bossMode === 'name') {
      if (elapsed > VEITAR_NAME_WINDUP_MS + VEITAR_NAME_HOLD_MS) finish();
    } else if (enemy.bossMode === 'wave-tele') {
      enemy.sprite.setTint(Math.floor(time / 90) % 2 === 0 ? 0xd9a8ff : 0xffffff);
      if (elapsed < VEITAR_WAVE_TELEGRAPH_MS * powers.tempo) return;
      finish();
      enemy.attackAt = time + 1300 * powers.tempo;
      this.cameras.main.shake(150, 0.005); sfx('fire');
      for (const side of [1, -1] as const) {
        this.waves.push({ x: enemy.x + side * 40, dir: side, until: time + 1900, damage: Math.round(enemy.damage * 0.75 * powers.damageMult), hit: false, letters: true });
      }
    } else if (enemy.bossMode === 'tired') {
      pose('veitar-tired');
      if (elapsed > powers.tiredMs) finish();
    } else {
      enemy.sprite.setFlipX(dir < 0);
      if (time < enemy.attackAt) {
        if (Math.abs(dist) > 150) walk(enemy.speed);
        else if (!enemy.sprite.anims.isPlaying || enemy.sprite.anims.currentAnim?.key === 'veitar-run') pose('veitar-idle');
        return;
      }
      const move = veitarMove(enemy.phase2 ? 2 : 1, enemy.chopReady);
      enemy.chargeDir = dir;
      if (move === 'thrust') enter('approach');
      else if (move === 'name') {
        enter('name');
        enemy.sprite.play('veitar-name', true);
        this.bossSay(VEITAR_LINES.name, VEITAR_NAME_HOLD_MS);
      } else if (move === 'wave') {
        enter('wave-tele');
        enemy.sprite.play('veitar-wave', true);
      } else {
        enter('tired');
        this.veitarReturned += 1;
        this.toast(`Jis pavargo! Raidė grįžo: ${this.shownName()}`);
        if (this.veitarReturned === 1) this.bossSay(VEITAR_LINES.why, 2400);
      }
    }
  }

  private drawVeitar(gfx: Phaser.GameObjects.Graphics): void {
    const boss = this.bossArena?.kind === 'veitar' ? this.enemies.find((enemy) => enemy.kind === 'veitar' && enemy.alive) : undefined;
    if (boss?.bossMode === 'thrust-tele') {
      const from = boss.x - this.camX + (boss.chargeDir > 0 ? 0 : -VEITAR_THRUST_LENGTH);
      gfx.fillStyle(0xc77dff, Math.floor(this.time.now / 90) % 2 === 0 ? 0.95 : 0.5);
      gfx.fillRect(from, this.groundScreenY + groundAt(boss.x) - 3, VEITAR_THRUST_LENGTH, 5);
    }
    const running = this.waves.filter((wave) => wave.letters);
    this.waveTexts.forEach((text, index) => {
      const wave = running[index];
      text.setVisible(wave !== undefined);
      if (!wave) return;
      if (text.text !== this.heroName) text.setText(this.heroName);
      text.setPosition(wave.x - this.camX, this.groundScreenY + groundAt(wave.x) + 2);
    });
  }

  private clearEmbers(): void {
    for (const ember of this.embers) ember.node?.destroy();
    this.embers = [];
  }

  private updateEmbers(time: number, dt: number): void {
    const kind = this.bossArena?.kind;
    const boss = this.enemies.find((enemy) => enemy.kind === kind);
    if (!boss?.alive || (kind !== 'orunash' && kind !== 'nashvei') || this.hp <= 0) { this.clearEmbers(); return; }
    this.embers = this.embers.filter((ember) => {
      if (time < ember.bornAt) return true;
      if (!ember.node) {
        ember.node = this.add.image(0, 0, ember.shot).setDepth(25.5).setFlipX(ember.dir < 0);
        if (ember.shot === 'orunash-ball') this.fx.play('firepop', ember.x, ember.y, { scale: 0.6 });
        sfx(ember.shot === 'nashvei-ring-shot' ? 'bossHit' : 'fire');
      }
      const speed = ember.shot === 'nashvei-ring-shot' ? NASHVEI_RING_SPEED : ember.shot === 'nashvei-wisp-shot' ? NASHVEI_WISP_SPEED : ORUNASH_EMBER_SPEED;
      ember.x += ember.dir * speed * dt;
      ember.node.setPosition(ember.x - this.camX, this.groundScreenY + ember.y).setScale(1 + Math.sin(time / 60) * 0.1);
      const gap = (this.heroX - ember.x) * ember.dir;
      if (gap > 0 && ember.shot !== 'nashvei-ring-shot') this.parryCue(boss, ((gap - 22) / speed) * 1000);
      if (Math.abs(this.heroX - ember.x) < 22 && this.heroY > ember.y && this.heroY - 70 < ember.y) {
        if (ember.shot !== 'nashvei-ring-shot' && parries(time, this.parryAt, this.facing, this.heroX, ember.x)) {
          this.parryReadyAt = 0;
          this.floating(this.heroX, this.heroY - 96, 'Atmušta!', '#ffd76a');
          this.fx.shards(ember.x, ember.y, ember.shot === 'orunash-ball' ? [0xffd06a, 0xff6a2a] : [0xd6e0ff, 0x8fd8e8], 14, 56, 360);
        } else {
          this.hurtHero(ember.damage);
        }
      } else if (time - ember.bornAt < 2600) {
        return true;
      }
      ember.node.destroy();
      return false;
    });
  }

  private updateNashvei(enemy: Enemy, time: number, dt: number, dist: number, near: boolean, clampArena: () => void): void {
    const phase2 = enemy.hp < enemy.maxHp / 2;
    if (phase2 && !enemy.phase2) { enemy.phase2 = true; this.toast(`${enemy.name}: antra fazė!`); sfx('bossHit'); }
    const pace = nashveiPace(enemy.phase2);
    const elapsed = time - enemy.bossModeAt;
    const dir: 1 | -1 = dist < 0 ? -1 : 1;
    const side: 1 | -1 = enemy.chargeDir < 0 ? -1 : 1;
    const enter = (mode: string): void => { enemy.bossMode = mode; enemy.bossModeAt = time; };
    const pose = (sheet: string, from: number, count: number, span: number): void => {
      enemy.sprite.anims.stop();
      enemy.sprite.setTexture(sheet, from + Math.min(count - 1, Math.floor((time - enemy.bossModeAt) / (span / count))));
    };
    const blink = (): void => { enemy.sprite.setTint(Math.floor(time / 110) % 2 === 0 ? 0xffb0a0 : 0xffffff); };
    const rest = (): void => { enter('recover'); enemy.attackAt = time + NASHVEI_RECOVER_MS * pace; enemy.chopReady += 1; };

    if (enemy.bossMode === 'ring-tele') {
      const span = NASHVEI_RING_TELEGRAPH_MS * pace;
      pose('nashvei-ring', 0, 4, span); blink();
      if (elapsed < span) return;
      enemy.sprite.clearTint();
      enemy.sprite.play('nashvei-attack', true);
      this.cameras.main.shake(160, 0.006);
      for (let index = 0; index < (enemy.phase2 ? 2 : 1); index += 1) {
        this.embers.push({ shot: 'nashvei-ring-shot', x: enemy.x + side * 70, y: this.floorOf(enemy) - 24, dir: side, bornAt: time + 120 + index * 620, damage: enemy.damage, node: null });
      }
      rest();
      return;
    }
    if (enemy.bossMode === 'wail-tele') {
      const span = NASHVEI_WAIL_TELEGRAPH_MS * pace;
      pose('nashvei-wail', 0, 4, span); blink();
      if (elapsed < span) return;
      enemy.sprite.clearTint();
      for (let index = 0; index < NASHVEI_WISP_COUNT; index += 1) {
        this.embers.push({ shot: 'nashvei-wisp-shot', x: enemy.x + side * 50, y: this.floorOf(enemy) - 44, dir: side, bornAt: time + index * NASHVEI_WISP_GAP_MS * pace, damage: Math.round(enemy.damage * 0.5), node: null });
      }
      enter('wail');
      return;
    }
    if (enemy.bossMode === 'wail') {
      enemy.sprite.setTexture('nashvei-wail', elapsed % 300 < 150 ? 4 : 5);
      if (elapsed >= NASHVEI_WISP_COUNT * NASHVEI_WISP_GAP_MS * pace) rest();
      return;
    }
    if (enemy.bossMode === 'dive-tele') {
      const span = NASHVEI_DIVE_TELEGRAPH_MS * pace;
      pose('nashvei-dive', 0, 3, span); blink();
      if (elapsed < span) return;
      enemy.sprite.clearTint();
      enemy.chargeHit = false;
      this.bossRestPose(enemy);
      enter('charge');
      sfx('swing');
      return;
    }
    if (enemy.bossMode === 'charge') {
      const before = enemy.x;
      enemy.x += side * NASHVEI_DIVE_SPEED * (enemy.phase2 ? 1.15 : 1) * dt;
      clampArena();
      this.bossPlay(enemy, 'nashvei-dive');
      const gap = (this.heroX - enemy.x) * side;
      if (!enemy.chargeHit && gap > 0) this.parryCue(enemy, ((gap - 56) / NASHVEI_DIVE_SPEED) * 1000);
      if (!enemy.chargeHit && Math.abs(this.heroX - enemy.x) < 56 && this.heroY > this.floorOf(enemy) - 80) {
        enemy.chargeHit = true;
        if (time >= this.invulnUntil) this.cameras.main.shake(140, 0.006);
        this.hurtHero(enemy.damage, enemy);
        if (this.parried === enemy) return;
      }
      if (enemy.x === before || elapsed >= NASHVEI_DIVE_MS) enter('surface');
      return;
    }
    if (enemy.bossMode === 'surface') {
      pose('nashvei-dive', 6, 2, 450);
      if (elapsed >= 450) rest();
      return;
    }
    if (enemy.bossMode === 'recover') {
      if (elapsed < 450) return;
      enter('idle');
    }
    enemy.sprite.clearTint();
    if (!near) { this.bossLeash(enemy, dt); return; }
    enemy.sprite.setFlipX(dist < 0);
    const move: NashveiMove = nashveiMove(enemy.chopReady);
    if (time >= enemy.attackAt) {
      enemy.chargeDir = dir;
      enter(`${move}-tele`);
      if (enemy.chopHit < 8) { enemy.chopHit += 1; this.floating(this.heroX, this.heroY - 96, NASHVEI_HINTS[move], '#F2BF4C', 14, 850); }
      return;
    }
    if (Math.abs(dist) > 180) {
      enemy.x += dir * enemy.speed * (enemy.phase2 ? 1.3 : 1) * freezeSpeedFactor(enemy.frozenUntil, enemy.slowUntil, time, true) * dt; clampArena();
      this.bossPlay(enemy, 'nashvei-run');
    } else this.bossPlay(enemy, 'nashvei-idle');
  }

  private updateGradul(enemy: Enemy, time: number, dt: number, dist: number, near: boolean, clampArena: () => void): void {
    const phase2 = enemy.hp < enemy.maxHp / 2;
    if (phase2 && !enemy.phase2) { enemy.phase2 = true; this.toast(`${enemy.name}: antra fazė!`); sfx('bossHit'); }
    const pace = gradulPace(enemy.phase2);
    const elapsed = time - enemy.bossModeAt;
    const dir = dist < 0 ? -1 : 1;
    const enter = (mode: string): void => { enemy.bossMode = mode; enemy.bossModeAt = time; };
    const pose = (sheet: string, from: number, count: number, span: number): void => {
      enemy.sprite.anims.stop();
      enemy.sprite.setTexture(sheet, from + Math.min(count - 1, Math.floor((time - enemy.bossModeAt) / (span / count))));
    };
    const blink = (): void => { enemy.sprite.setTint(Math.floor(time / 110) % 2 === 0 ? 0xffb0a0 : 0xffffff); };
    const rest = (ms: number): void => { enter('recover'); enemy.attackAt = time + ms * pace; enemy.chopReady += 1; };

    if (enemy.bossMode === 'slam-tele') {
      const span = GRADUL_SLAM_TELEGRAPH_MS * pace;
      pose('gradul-slam', 0, 4, span); blink();
      this.parryCue(enemy, span - elapsed);
      if (elapsed < span) return;
      const side = enemy.chargeDir;
      rest(GRADUL_RECOVER_MS);
      enemy.sprite.clearTint();
      enemy.sprite.play('gradul-attack', true);
      this.cameras.main.shake(200, 0.009); sfx('hit');
      this.bossStrikePose(enemy, side);
      this.bossStrikeFx(enemy, enemy.x + side * (enemy.attackRange + 14));
      const reach = (this.heroX - enemy.x) * side;
      if (reach > -20 && reach <= enemy.attackRange + 46 && Math.abs(this.heroY - this.floorOf(enemy)) < 70) this.hurtHero(enemy.damage, enemy);
      return;
    }
    if (enemy.bossMode === 'spikes-tele') {
      const span = GRADUL_SPIKES_TELEGRAPH_MS * pace;
      pose('gradul-spikes', 0, 4, span); blink();
      if (elapsed < span) return;
      enemy.sprite.clearTint();
      enter('spikes');
      const tx = this.heroX;
      this.hazard = { x: tx, until: time + 640 };
      this.fx.groundMark(tx, groundAt(tx), 70, 0x5ac8ff, 620);
      this.time.delayedCall(620, () => {
        if (!enemy.alive || this.bossArena?.kind !== enemy.kind) return;
        this.bossStrikeFx(enemy, tx);
        this.fx.play('ice-b', tx, groundAt(tx) + 3, { scale: 1.4 });
        this.cameras.main.shake(140, 0.006);
        sfx('hit');
        if (Math.abs(this.heroX - tx) < 70 && this.grounded) this.hurtHero(enemy.damage);
      });
      return;
    }
    if (enemy.bossMode === 'spikes') {
      enemy.sprite.setTexture('gradul-spikes', elapsed < 700 ? 4 : elapsed < 1100 ? 5 : 6);
      if (elapsed >= 1300) rest(GRADUL_RECOVER_MS);
      return;
    }
    if (enemy.bossMode === 'roll-tele') {
      const span = GRADUL_ROLL_TELEGRAPH_MS * pace;
      pose('gradul-roll', 0, 2, span); blink();
      if (elapsed < span) return;
      enemy.sprite.clearTint();
      enemy.chargeHit = false;
      this.bossRestPose(enemy);
      enter('charge');
      sfx('bossHit');
      return;
    }
    if (enemy.bossMode === 'charge') {
      const before = enemy.x;
      enemy.x += enemy.chargeDir * GRADUL_ROLL_SPEED * (enemy.phase2 ? 1.2 : 1) * dt;
      clampArena();
      this.bossPlay(enemy, 'gradul-roll');
      if (!enemy.chargeHit && Math.abs(this.heroX - enemy.x) < 58 && this.heroY > this.floorOf(enemy) - 80) {
        enemy.chargeHit = true;
        if (time >= this.invulnUntil) this.cameras.main.shake(150, 0.007);
        this.hurtHero(enemy.damage);
      }
      if (enemy.x === before || elapsed >= GRADUL_ROLL_MS) { this.cameras.main.shake(130, 0.006); enter('unroll'); }
      return;
    }
    if (enemy.bossMode === 'unroll') {
      pose('gradul-roll', 6, 2, 500);
      if (elapsed >= 500) rest(GRADUL_RECOVER_MS);
      return;
    }
    if (enemy.bossMode === 'recover') {
      if (elapsed < 450) return;
      enter('idle');
    }
    enemy.sprite.clearTint();
    if (!near) { this.bossLeash(enemy, dt); return; }
    enemy.sprite.setFlipX(dist < 0);
    const move: GradulMove = gradulMove(enemy.chopReady);
    const ready = time >= enemy.attackAt;
    if (ready && (move !== 'slam' || Math.abs(dist) <= enemy.attackRange)) {
      enemy.chargeDir = dir;
      enter(`${move}-tele`);
      this.bossWindupPose(enemy, dir);
      if (enemy.chopHit < 8) { enemy.chopHit += 1; this.floating(this.heroX, this.heroY - 96, GRADUL_HINTS[move], '#F2BF4C', 14, 850); }
      return;
    }
    if (Math.abs(dist) > enemy.attackRange) {
      enemy.x += dir * enemy.speed * (enemy.phase2 ? 1.3 : 1) * freezeSpeedFactor(enemy.frozenUntil, enemy.slowUntil, time, true) * dt; clampArena();
      this.bossPlay(enemy, 'gradul-run');
    } else this.bossPlay(enemy, 'gradul-idle');
  }

  private updateOrunash(enemy: Enemy, time: number, dt: number, dist: number, dir: number, pace: number, clampArena: () => void): void {
    if (this.bossArena?.kind !== 'orunash') { this.bossLeash(enemy, dt); return; }
    const phase = enemy.phase2 ? 2 : 1;
    const tempo = orunashPace(phase);
    const restKey = 'orunash-idle';
    const pose = (sheet: string, count: number, span: number): void => {
      enemy.sprite.anims.stop();
      enemy.sprite.setTexture(sheet, Math.min(count - 1, Math.floor((time - enemy.bossModeAt) / (span / count))));
    };
    const elapsed = time - enemy.bossModeAt;
    const enter = (mode: string): void => { enemy.bossMode = mode; enemy.bossModeAt = time; };
    const finish = (rest: number): void => { enter('idle'); enemy.chopReady += 1; enemy.attackAt = time + rest * tempo; };
    const blink = (): void => { enemy.sprite.setTint(Math.floor(time / 80) % 2 === 0 ? 0xff9a7a : 0xffffff); };
    if (enemy.chopHit === 0) {
      enemy.chopHit = 1; enemy.chopReady = 0;
      this.bossSay(ORUNASH_LINES.start, 2200);
    }
    if (enemy.chopHit === 2 && enemy.hp < enemy.maxHp * 0.22) {
      enemy.chopHit = 3;
      this.bossSay(ORUNASH_LINES.low);
    }
    if (enemy.bossMode === 'hurt') {
      if (elapsed > 1500) { enter('idle'); this.bossRestPose(enemy); enemy.attackAt = time + 300; }
      return;
    }
    if (enemy.bossMode === 'charge-tele') {
      enemy.sprite.setFlipX(enemy.chargeDir < 0);
      pose('orunash-charge', 3, ORUNASH_CHARGE_TELEGRAPH_MS * tempo);
      blink();
      if (elapsed < ORUNASH_CHARGE_TELEGRAPH_MS * tempo) return;
      enter('charge'); enemy.chargeHit = false;
      enemy.sprite.clearTint();
      this.bossRestPose(enemy);
      sfx('bossHit');
      return;
    }
    if (enemy.bossMode === 'charge') {
      const before = enemy.x;
      enemy.x += enemy.chargeDir * orunashChargeSpeed(phase) * dt;
      clampArena();
      this.bossPlay(enemy, 'orunash-charge');
      if (!enemy.chargeHit && Math.abs(this.heroX - enemy.x) < 54 && this.heroY > this.floorOf(enemy) - 126) {
        enemy.chargeHit = true;
        if (time >= this.invulnUntil) this.cameras.main.shake(150, 0.006);
        this.hurtHero(enemy.damage);
      }
      if (enemy.x === before || elapsed >= ORUNASH_CHARGE_MS) {
        this.cameras.main.shake(110, 0.004);
        finish(520);
        enter('skid');
      }
      return;
    }
    if (enemy.bossMode === 'wave-tele') {
      enemy.sprite.setFlipX(enemy.chargeDir < 0);
      pose('orunash-stomp', 4, ORUNASH_WAVE_TELEGRAPH_MS * tempo);
      blink();
      if (elapsed < ORUNASH_WAVE_TELEGRAPH_MS * tempo) return;
      enemy.sprite.clearTint();
      enemy.sprite.play('orunash-slam', true);
      this.bossStrikePose(enemy, dir);
      const y = this.floorOf(enemy);
      this.fx.play('firepop', enemy.x, y - 26, { scale: 1.2 });
      this.fx.shards(enemy.x, y - 12, [0xffd06a, 0xff6a2a], 18, 70, 460);
      this.cameras.main.shake(140, 0.005);
      sfx('fire');
      for (const side of [1, -1] as const) {
        this.waves.push({ x: enemy.x + side * 30, dir: side, until: time + 1900, damage: Math.round(enemy.damage * 0.75), hit: false, fire: true });
      }
      finish(enemy.phase2 ? 380 : 1150);
      enter('slam');
      return;
    }
    if (enemy.bossMode === 'skid') {
      pose('orunash-charge', 8, 360 * 8 / 2);
      enemy.sprite.setFrame(elapsed < 180 ? 6 : 7);
      if (elapsed >= 360) enter('idle');
      return;
    }
    if (enemy.bossMode === 'slam') {
      if (elapsed >= 450) enter('idle');
      return;
    }
    if (enemy.bossMode === 'fire-tele') {
      enemy.sprite.setFlipX(enemy.chargeDir < 0);
      pose('orunash-fire', 3, ORUNASH_FIRE_TELEGRAPH_MS * tempo);
      blink();
      if (elapsed < ORUNASH_FIRE_TELEGRAPH_MS * tempo) return;
      enter('tired');
      enemy.chopReady += 1;
      enemy.sprite.clearTint();
      enemy.sprite.play('orunash-fire', true);
      this.bossStrikePose(enemy, enemy.chargeDir);
      const side = enemy.chargeDir < 0 ? -1 : 1;
      for (let index = 0; index < ORUNASH_EMBER_COUNT; index += 1) {
        this.embers.push({ shot: 'orunash-ball', x: enemy.x + side * 60, y: this.floorOf(enemy) - 40, dir: side, bornAt: time + index * ORUNASH_EMBER_GAP_MS * tempo, damage: Math.round(enemy.damage * 0.6), node: null });
      }
      this.floating(Phaser.Math.Clamp(enemy.x, this.camX + 60, this.camX + this.scale.width - 60), this.floorOf(enemy) - 176, 'Pavargęs! Pulk!', '#cfe3a8', 20, 1300);
      return;
    }
    if (enemy.bossMode === 'tired') {
      if (elapsed > 700) {
        this.bossPlay(enemy, restKey);
        enemy.sprite.anims.pause();
        enemy.sprite.setTint(0x8f9ab8);
        enemy.sprite.setScale(enemy.scale, enemy.scale * (0.93 + Math.sin(time / 190) * 0.025));
      }
      if (elapsed < ORUNASH_TIRED_MS) return;
      enemy.sprite.anims.resume();
      enemy.sprite.clearTint();
      this.bossRestPose(enemy);
      enter('idle'); enemy.attackAt = time + 260;
      return;
    }
    enemy.sprite.clearTint();
    enemy.sprite.setFlipX(dist < 0);
    this.bossPlay(enemy, restKey);
    if (time >= enemy.attackAt) this.startOrunashMove(enemy, orunashMove(phase, enemy.chopReady), time, dir);
  }

  private updateTarren(enemy: Enemy, time: number, dt: number, dist: number, clampArena: () => void): void {
    if (this.bossArena?.kind !== 'tarren') return;
    const dir = Math.sign(dist) || 1;
    const elapsed = time - enemy.bossModeAt;
    const enter = (mode: string): void => { enemy.bossMode = mode; enemy.bossModeAt = time; };
    const live = (): boolean => enemy.alive && this.bossArena?.kind === 'tarren' && this.hp > 0;
    if (!enemy.phase2 && enemy.hp < enemy.maxHp / 2) {
      enemy.phase2 = true;
      this.toast('Tarren: aidas grįžta du kartus!');
      sfx('bossHit');
    }
    if (enemy.bossMode === 'winded') {
      this.bossPlay(enemy, 'tarren-idle');
      enemy.sprite.setTint(0x8aa8a0);
      if (elapsed >= 2000) { enter('idle'); enemy.sprite.clearTint(); this.bossRestPose(enemy); enemy.attackAt = time + 350; }
      return;
    }
    if (enemy.bossMode === 'signal') {
      enemy.sprite.setTint(Math.floor(time / 90) % 2 === 0 ? 0xffe08a : 0xffffff);
      if (elapsed < 700) return;
      enter('recover');
      enemy.sprite.clearTint();
      enemy.sprite.play('tarren-attack', true);
      this.bossStrikePose(enemy, dir);
      const blow = (): void => {
        if (!live()) return;
        sfx('bossHit');
        this.cameras.main.shake(120, 0.004);
        for (const side of [1, -1] as const) this.waves.push({ x: enemy.x + side * 44, dir: side, until: this.time.now + 1300, damage: enemy.damage, hit: false });
      };
      blow();
      if (enemy.phase2) this.time.delayedCall(620, blow);
      return;
    }
    if (enemy.bossMode === 'echo') {
      const tint = CLASS_ECHO_TINT[this.heroKind];
      enemy.sprite.setTint(Math.floor(time / 90) % 2 === 0 ? tint : 0xffffff);
      if (elapsed < (enemy.phase2 ? 2500 : 1600)) return;
      enter('winded');
      this.floating(enemy.x, this.floorOf(enemy) - 124, 'Uždusęs!', '#cfe3a8');
      return;
    }
    if (enemy.bossMode === 'planks') {
      if (elapsed >= 1900) { enter('idle'); enemy.sprite.clearTint(); enemy.attackAt = time + 500; }
      return;
    }
    if (enemy.bossMode === 'recover') {
      if (elapsed >= (enemy.phase2 ? 1300 : 700)) { enter('idle'); enemy.attackAt = time + 500; }
      return;
    }
    enemy.sprite.setFlipX(dist < 0);
    if (time >= enemy.attackAt && Math.abs(dist) <= 330) {
      const step = enemy.chopHit % 3;
      enemy.chopHit += 1;
      this.bossWindupPose(enemy, dir);
      if (step === 2) this.bossPlay(enemy, 'tarren-idle');
      else { enemy.sprite.anims.stop(); enemy.sprite.setTexture('tarren-attack', 1); }
      if (step === 0) { enter('signal'); this.floating(enemy.x, this.floorOf(enemy) - 124, 'Signalas – pašok!', '#F2BF4C'); return; }
      if (step === 1) {
        enter('echo');
        const recent = this.lastSkill.index >= 0 && time - this.lastSkill.at < 12000 ? SKILLS[this.heroKind][this.lastSkill.index]?.name : undefined;
        this.floating(enemy.x, this.floorOf(enemy) - 124, `Aidas: ${recent ?? 'tavo smūgis'}`, '#cfe3ff');
        this.tarrenEcho(enemy, live);
        if (enemy.phase2) this.time.delayedCall(950, () => { if (live()) this.tarrenEcho(enemy, live); });
        return;
      }
      enter('planks');
      this.tarrenPlanks(enemy, live);
      return;
    }
    if (Math.abs(dist) > enemy.attackRange) {
      enemy.x += dir * enemy.speed * (enemy.phase2 ? 1.5 : 1.2) * freezeSpeedFactor(enemy.frozenUntil, enemy.slowUntil, time, true) * dt;
      clampArena();
      this.bossPlay(enemy, 'tarren-run');
    } else this.bossPlay(enemy, 'tarren-idle');
  }

  private tarrenEcho(enemy: Enemy, live: () => boolean): void {
    const x = this.heroX;
    const tint = CLASS_ECHO_TINT[this.heroKind];
    this.hazard = { x, until: this.time.now + 1150 };
    this.fx.groundMark(x, groundAt(x), 62, tint, 1100);
    this.time.delayedCall(1100, () => {
      if (!live()) return;
      this.fx.play('cross', x, groundAt(x) - 30, { scale: 1.3 });
      this.fx.shards(x, groundAt(x) - 20, [tint, 0xffffff], 16, 60, 420);
      sfx('fire');
      if (Math.abs(this.heroX - x) < 62) this.hurtHero(enemy.damage);
    });
  }

  private tarrenPlanks(enemy: Enemy, live: () => boolean): void {
    const gate = BOSS_LOCATIONS.find((entry) => entry.kind === 'tarren');
    if (!gate) return;
    const count = 5;
    const width = (gate.arenaToX - gate.arenaFromX) / count;
    this.floating(enemy.x, this.floorOf(enemy) - 124, 'Denis kyla!', '#F2BF4C');
    for (let i = 0; i < count; i += 1) {
      const x = gate.arenaFromX + width * (i + 0.5);
      this.time.delayedCall(i * 170, () => { if (live()) this.fx.groundMark(x, groundAt(x), width / 2, 0xd8a860, 800); });
      this.time.delayedCall(800 + i * 170, () => {
        if (!live()) return;
        this.fx.play('smoke', x, groundAt(x) + 4, { tint: 0xb79a6c });
        this.fx.shards(x, groundAt(x) - 6, [0x8a6a42, 0x5d452c, 0xc9a56b], 14, 70, 420);
        sfx('hit');
        if (Math.abs(this.heroX - x) <= width / 2 && this.heroY > groundAt(this.heroX) - 22) this.hurtHero(Math.round(enemy.damage * 0.7));
      });
    }
  }

  private updateWaves(time: number, dt: number): void {
    this.updateEmbers(time, dt);
    if (!this.bossArena || this.hp <= 0) this.waves = [];
    for (const wave of this.waves) {
      wave.x += wave.dir * (wave.fire ? ORUNASH_WAVE_SPEED : wave.letters ? VEITAR_WAVE_SPEED : 330) * dt;
      if (!wave.hit && Math.abs(wave.x - this.heroX) < 20 && this.heroY > groundAt(this.heroX) - 26) {
        wave.hit = true;
        this.hurtHero(wave.damage);
      }
    }
    this.waves = this.waves.filter((wave) => time < wave.until);
  }

  private updateRenumMob(enemy: Enemy, time: number, dist: number, canFight: boolean): boolean {
    if (enemy.kind === 'umrenzi') {
      const surfaced = !canFight || enemy.strikeAt > 0 || Math.abs(dist) <= enemy.attackRange || time < enemy.staggerUntil + 500;
      this.setSunk(enemy, surfaced ? 0 : 27);
      if (!surfaced && time >= enemy.lanternAt) {
        enemy.lanternAt = time + 260;
        this.fx.play('smoke', enemy.x, this.floorOf(enemy) + 4, { scale: 0.5, tint: 0xd8c89a });
      }
      return false;
    }
    if (enemy.kind === 'renilk') {
      if (!canFight || Math.abs(dist) > 210 || time < enemy.lanternAt) return false;
      enemy.lanternAt = time + 7000;
      enemy.sprite.play('renilk-attack', true);
      enemy.staggerUntil = time + 650;
      this.floating(enemy.x, this.floorOf(enemy) - 70, 'Ooo...', '#ffd0c0');
      this.time.delayedCall(600, () => {
        if (!enemy.alive || !this.isFoe(enemy)) return;
        this.fx.play('boltpop', enemy.x, this.floorOf(enemy) - 26, { scale: 1.6 });
        this.floating(enemy.x, this.floorOf(enemy) - 84, 'ŠAUKIA!', '#ff9a7a');
        sfx('bossHit');
        for (const other of this.enemies) {
          if (other !== enemy && other.alive && other.behaviour !== 'boss' && Math.abs(other.x - enemy.x) < 260) other.provokedUntil = Math.max(other.provokedUntil, this.time.now + 6000);
        }
      });
      return true;
    }
    if (enemy.kind !== 'saltar') return false;
    if (enemy.hookAt > 0) {
      enemy.sprite.setTint(Math.floor(time / 90) % 2 === 0 ? 0xffb0a0 : 0xffffff);
      if (time < enemy.hookAt) return true;
      enemy.hookAt = 0;
      enemy.sprite.clearTint();
      enemy.sprite.play('saltar-attack', true);
      sfx('hit');
      if (canFight && Math.abs(dist) < 250 && this.heroY > groundAt(this.heroX) - 24 && time >= this.invulnUntil) {
        this.heroX = enemy.x + Math.sign(dist) * 46;
        this.heroY = groundAt(this.heroX);
        this.fx.play('smoke', this.heroX, groundAt(this.heroX) + 4, { scale: 0.8, tint: 0xd8c89a });
        this.hurtHero(Math.round(enemy.damage * 0.6));
        enemy.attackAt = time + 650;
      }
      return true;
    }
    if (canFight && Math.abs(dist) > 95 && Math.abs(dist) < 230 && time >= enemy.lanternAt) {
      enemy.lanternAt = time + 5000;
      enemy.hookAt = time + 700;
      enemy.sprite.setFlipX(dist < 0);
      return true;
    }
    return false;
  }

  private setSunk(enemy: Enemy, depth: number): void {
    if (enemy.sunk === depth) return;
    enemy.sunk = depth;
    if (depth === 0) enemy.sprite.setCrop().setY(6);
    else enemy.sprite.setCrop(0, 0, 112, 96 - 6 - depth).setY(6 + depth);
  }

  private drawFireWaves(gfx: Phaser.GameObjects.Graphics): void {
    const tick = Math.floor(this.time.now / 70);
    for (const wave of this.waves) {
      if (!wave.fire) continue;
      const x = Math.round(wave.x - this.camX);
      const y = this.groundScreenY + groundAt(wave.x) + 2;
      for (let column = -3; column <= 3; column += 1) {
        const height = 26 - Math.abs(column) * 6 + ((tick + column * 3) & 3) * 3;
        const left = x + column * 5 - wave.dir * 4;
        gfx.fillStyle(0xb8321a, 1); gfx.fillRect(left, y - height, 5, height);
        gfx.fillStyle(0xff7a2a, 1); gfx.fillRect(left, y - Math.round(height * 0.72), 5, Math.round(height * 0.72));
        gfx.fillStyle(0xffe08a, 1); gfx.fillRect(left, y - Math.round(height * 0.36), 5, Math.round(height * 0.36));
      }
    }
  }

  private drawChapterEffects(): void {
    const gfx = this.chapterGfx;
    gfx.clear();
    for (const wave of this.waves) {
      if (wave.fire) continue;
      const x = wave.x - this.camX;
      const y = this.groundScreenY + groundAt(wave.x);
      for (let ring = 0; ring < 3; ring += 1) {
        gfx.fillStyle(ring === 0 ? 0xfff0b8 : 0xe0b050, 0.95 - ring * 0.28);
        const rx = Math.round(x - wave.dir * ring * 9);
        for (let step = 0; step < 6; step += 1) gfx.fillRect(rx - wave.dir * Math.round((step - 2.5) ** 2 * 0.9), y - 6 - step * 6, 4, 6);
      }
    }
    for (const enemy of this.enemies) {
      if (enemy.hookAt <= 0 || !enemy.alive || !enemy.node.visible) continue;
      const share = Phaser.Math.Clamp(1 - (enemy.hookAt - this.time.now) / 700, 0, 1);
      const fromX = enemy.x - this.camX;
      const y = this.groundScreenY + this.floorOf(enemy) - 26;
      const toX = fromX + (this.heroX - enemy.x) * share;
      gfx.fillStyle(0xb8c4bc, 1);
      for (let x = Math.min(fromX, toX); x < Math.max(fromX, toX); x += 9) gfx.fillRect(Math.round(x), Math.round(y + Math.sin(x / 7) * 2), 6, 3);
      gfx.fillStyle(0xe8efe2, 1);
      gfx.fillRect(toX - 2, y - 10, 4, 20); gfx.fillRect(toX - 9, y + 5, 18, 4); gfx.fillRect(toX - 9, y, 3, 8); gfx.fillRect(toX + 6, y, 3, 8);
    }
  }

  private bossRestPose(enemy: Enemy): void {
    this.tweens.killTweensOf(enemy.sprite);
    enemy.sprite.setPosition(0, 6).setScale(enemy.scale);
  }

  private bossWindupPose(enemy: Enemy, dir: number): void {
    this.tweens.killTweensOf(enemy.sprite);
    enemy.sprite.setPosition(0, 6).setScale(enemy.scale);
    this.tweens.add({ targets: enemy.sprite, x: -dir * 12, scaleY: enemy.scale * 0.9, scaleX: enemy.scale * 1.06, duration: 560, ease: 'Quad.easeOut' });
  }

  private bossStrikePose(enemy: Enemy, dir: number): void {
    this.tweens.killTweensOf(enemy.sprite);
    enemy.sprite.setPosition(dir * 24, 6).setScale(enemy.scale * 0.96, enemy.scale * 1.08);
    this.tweens.add({ targets: enemy.sprite, x: 0, scaleX: enemy.scale, scaleY: enemy.scale, delay: 90, duration: 260, ease: 'Quad.easeOut' });
  }

  private bossStrikeFx(enemy: Enemy, x: number): void {
    const y = groundAt(x);
    if (enemy.kind === 'gradul') {
      this.fx.play('boltpop', x, y - 24, { scale: 2 });
      this.fx.shards(x, y - 8, [0x7fdcff, 0x3a5a86, 0x24344f], 16, 62, 420);
    } else if (enemy.kind === 'nashvei') {
      this.fx.play('ice-b', x, y + 3);
      this.fx.shards(x, y - 20, [0xeef2ff, 0xa7b0dc], 12, 50, 420);
    } else if (enemy.kind === 'oruzi') {
      this.fx.play('firepop', x, y - 30, { scale: 0.9 });
      this.fx.shards(x, y - 24, [0xffd06a, 0xff6a2a], 14, 56, 420);
    } else if (enemy.kind === 'shovei') {
      this.fx.play('cross', x, y - 30, { scale: 1.3 });
      this.fx.shards(x, y - 24, [0x8c5ad8, 0xd2365a], 14, 56, 420);
    } else if (enemy.kind === 'umgra') {
      this.fx.play('smoke', x, y + 4, { tint: 0xa8d65a });
      this.fx.shards(x, y - 14, [0xa8d65a, 0x5d8f3f], 16, 58, 420);
    } else {
      this.fx.play('smoke', x, y + 4, { tint: 0xc9a88a });
      this.fx.shards(x, y - 8, [0xa08470, 0x6d5a55, 0x3d3434], 18, 62, 420);
    }
  }

  private bossLeash(enemy: Enemy, dt: number): void {
    if (Math.abs(enemy.x - enemy.homeX) > 6) {
      enemy.x += Math.sign(enemy.homeX - enemy.x) * enemy.speed * 0.8 * freezeSpeedFactor(enemy.frozenUntil, enemy.slowUntil, this.time.now, enemy.behaviour === 'boss') * dt;
      enemy.hp = Math.min(enemy.maxHp, enemy.hp + 20 * dt);
      const runKey = `${enemy.kind}-run`;
      if (enemy.sprite.anims.currentAnim?.key !== runKey) enemy.sprite.play(runKey, true);
    } else {
      const idleKey = `${enemy.kind}-idle`;
      if (enemy.sprite.anims.currentAnim?.key !== idleKey) enemy.sprite.play(idleKey, true);
    }
  }

  private throwPinecone(enemy: Enemy): void {
    const fromX = enemy.x;
    const fromY = this.floorOf(enemy) - enemy.height;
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
    if (oruilkBlastHits(this.heroX - enemy.x) && Math.abs(this.heroY - this.floorOf(enemy)) < 90) this.hurtHero(enemy.damage);
    this.time.delayedCall(650, () => enemy.node.setVisible(false));
  }

  private daggerColor(): number {
    const weapon = equippedPiece(this.gear, 'weapon');
    return bladeGlowColor(weapon ? gearRarity(weapon.tier) : null);
  }

  private buildHero(): void {
    const shadow = this.add.ellipse(0, 2, 36, 9, 0x000000, 0.45);
    this.heroSprite = this.add.sprite(0, 0, `${this.heroKind}-idle`).setOrigin(...heroOrigin(this.heroKind)).setScale(1);
    this.heroSprite.play(`${this.heroKind}-idle`);
    this.pickaxe = this.add.image(13, -30, 'pickaxe').setOrigin(0.5, 0.92).setVisible(false);
    this.hero = this.add.container(0, 0).setDepth(10);
    this.hero.add([shadow, this.heroSprite, this.pickaxe]);
    this.daggerGlow = new DaggerGlow(this, this.hero, this.heroSprite);
    this.heroEmissive = new HeroEmissive(this, this.hero, this.heroSprite);
    this.heroScarf = new HeroScarf(this, this.hero, this.heroSprite);
    this.heroDust = new HeroDust(this, this.hero.depth + 0.01, loadSettings().reducedMotion);
    this.guardOutline = new RareOutline(this, this.hero, this.heroSprite);
    this.guardOutline.setVisible(false);
  }

  private buildSkillButtons(): void {
    const skills = this.shadowBtn?.parentElement;
    if (!skills) return;
    for (const button of this.skillBtns) button.remove();
    this.skillBtns.length = 0;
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
      skills.append(button);
      this.skillBtns.push(button);
    });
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
      <div class="sa-notices"><div class="sa-reward hidden"></div><div class="sa-toast"></div></div><div class="sa-loc-banner"></div><div class="sa-transition" aria-hidden="true" role="status"><div class="sa-transition-card"><svg class="sa-transition-lamp" viewBox="0 0 48 64" aria-hidden="true"><path d="M24 2v8" stroke="#a98547" stroke-width="3" stroke-linecap="round"/><path d="M14 18l10-8 10 8z" fill="#3d2c1c" stroke="#a98547" stroke-width="2" stroke-linejoin="round"/><path d="M16 18h16l-2 22H18z" fill="rgba(242,191,76,.16)" stroke="#a98547" stroke-width="2" stroke-linejoin="round"/><path class="sa-transition-flame" d="M24 24c3.5 4.5 5 7.5 5 10.5a5 5 0 1 1-10 0C19 31.5 20.5 28.5 24 24z" fill="#F2BF4C"/><path d="M15 44h18" stroke="#a98547" stroke-width="3" stroke-linecap="round"/><path d="M24 44v10M17 58h14" stroke="#a98547" stroke-width="3" stroke-linecap="round"/></svg><div class="sa-transition-name"></div><div class="sa-transition-sub"></div><div class="sa-transition-loading"><span>Kraunama…</span><span class="sa-transition-bar"><span class="sa-transition-bar-fill"></span></span></div></div></div>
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
        <button type="button" data-tab="talents">${ICONS.star}<span>Savybės</span></button>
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
    this.transitionNameNode = overlay.querySelector('.sa-transition-name');
    this.transitionSubNode = overlay.querySelector('.sa-transition-sub');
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
    this.shadowBtn = document.createElement('button');
    this.shadowBtn.type = 'button';
    this.shadowBtn.className = 'sa-skill sa-shadow hidden';
    this.shadowBtn.addEventListener('pointerdown', (event) => { event.preventDefault(); this.useShadow(); });
    skills?.append(this.shadowBtn);
    this.refreshShadow();
    this.buildSkillButtons();
    overlay.querySelectorAll<HTMLButtonElement>('[data-hold]').forEach((button) => {
      const dir = button.dataset['hold'] ?? '';
      const on = (event: PointerEvent): void => {
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        this.heldPointers.set(event.pointerId, dir);
        this.lastMoveDir = dir === 'left' ? -1 : 1;
        this.tapDirection(dir === 'left' ? -1 : 1);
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
      if (!this.pressAttack(event.pointerId)) return;
      // Capture so sliding off the button still delivers the release;
      // without it the charge stuck and every later tap was ignored.
      try { this.actionBtn?.setPointerCapture(event.pointerId); } catch { /* inactive pointer */ }
    });
    const releaseCharge = (event: PointerEvent): void => {
      const ended = endCharge(this.charge, event.pointerId, performance.now());
      this.charge = ended.state;
      if (ended.heldMs !== null) this.releaseAttack(ended.heldMs);
    };
    // A cancelled pointer (system gesture, capture loss) must not shoot.
    const cancelCharge = (event: PointerEvent): void => {
      this.charge = endCharge(this.charge, event.pointerId, performance.now(), true).state;
    };
    this.actionBtn?.addEventListener('pointerup', releaseCharge);
    this.actionBtn?.addEventListener('pointercancel', cancelCharge);
    this.actionBtn?.addEventListener('lostpointercapture', cancelCharge);
    const { canvas } = this.game;
    const mouseDown = (event: PointerEvent): void => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      this.pressAttack(event.pointerId);
    };
    canvas.addEventListener('pointerdown', mouseDown);
    window.addEventListener('pointerup', releaseCharge);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      canvas.removeEventListener('pointerdown', mouseDown);
      window.removeEventListener('pointerup', releaseCharge);
    });
    this.autoBtn?.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      if (this.bossArena && MANUAL_BOSSES.has(this.bossArena.kind)) { this.toast('Su šiuo bosu teks kautis pačiam'); return; }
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
      if (event.target instanceof HTMLInputElement) return;
      const key = event.key.toLowerCase();
      if (key === 'escape' && this.sheet && !this.sheet.classList.contains('hidden')) { event.preventDefault(); this.closePanel(); return; }
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const attackKey = key === ' ' || key === 'j';
      if (this.dialogueNext && (attackKey || key === 'enter')) {
        event.preventDefault();
        if (!event.repeat) this.dialogueNext();
        return;
      }
      if (!event.repeat && (key === 'a' || key === 'arrowleft')) this.tapDirection(-1);
      if (!event.repeat && (key === 'd' || key === 'arrowright')) this.tapDirection(1);
      if (key === 'a' || key === 'arrowleft') { this.keys.add('left'); this.lastMoveDir = -1; if (key === 'arrowleft') event.preventDefault(); }
      if (key === 'd' || key === 'arrowright') { this.keys.add('right'); this.lastMoveDir = 1; if (key === 'arrowright') event.preventDefault(); }
      if (key === 'arrowdown') event.preventDefault();
      if (key === 'w' || key === 'arrowup') { event.preventDefault(); if (!event.repeat) this.jump(); }
      if (attackKey) { event.preventDefault(); if (!event.repeat) this.pressAttack('key'); }
      if (key === 'q' && !event.repeat) this.useElixir();
      if (key === 'e' && !event.repeat) this.useShadow();
      if (key === 'f' && !event.repeat) this.parry();
      if (!event.repeat && key === '1') this.useSkill(0);
      if (!event.repeat && key === '2') this.useSkill(1);
      if (!event.repeat && key === '3') this.useSkill(2);
    };
    const keyup = (event: KeyboardEvent): void => {
      if (event.target instanceof HTMLInputElement) return;
      const key = event.key.toLowerCase();
      // Space/arrows must not activate whichever button still has focus.
      if (key === ' ' || key.startsWith('arrow')) event.preventDefault();
      if (key === ' ' || key === 'j') {
        const ended = endCharge(this.charge, 'key', performance.now());
        this.charge = ended.state;
        if (ended.heldMs !== null) this.releaseAttack(ended.heldMs);
      }
      if (key === 'a' || key === 'arrowleft') this.keys.delete('left');
      if (key === 'd' || key === 'arrowright') this.keys.delete('right');
    };
    // App switch / notification / hidden tab can swallow pointerup and
    // keyup; drop every held input instead of walking or charging forever.
    const clearOnBlur = (): void => this.clearControls();
    const clearOnHidden = (): void => { if (document.visibilityState === 'hidden') this.clearControls(); };
    window.addEventListener('keydown', keydown);
    window.addEventListener('keyup', keyup);
    window.addEventListener('blur', clearOnBlur);
    document.addEventListener('visibilitychange', clearOnHidden);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      window.removeEventListener('keydown', keydown);
      window.removeEventListener('keyup', keyup);
      window.removeEventListener('blur', clearOnBlur);
      document.removeEventListener('visibilitychange', clearOnHidden);
    });
  }

  /** Drop all held movement/charge input and its pressed styling. */
  private clearControls(): void {
    this.held.clear(); this.heldPointers.clear(); this.keys.clear();
    this.charge = idleCharge();
    this.overlay?.querySelectorAll('.sa-move-btn.pressed')
      .forEach((button) => button.classList.remove('pressed'));
  }

  private effects(): TalentEffects {
    const talents = statEffects(this.stats, this.heroKind === 'archer');
    const powers = powerEffects(this.letters);
    return {
      ...talents,
      damagePct: talents.damagePct + powers.damagePct,
      moveSpeedPct: talents.moveSpeedPct + powers.moveSpeedPct,
      skillCooldownPct: talents.skillCooldownPct + powers.skillCooldownPct,
    };
  }
  private heroDamage(): number {
    const fx = this.effects();
    return Math.round((heroStats(this.state.level, this.heroKind).damage + gearTotals(this.gear).damage
      + fx.damageFlat) * (1 + fx.damagePct) * (this.hasMothHeart() ? 1 + MOTH_HEART_BONUS : 1));
  }
  private heroMaxHp(): number {
    const base = heroStats(this.state.level, this.heroKind).maxHp + gearTotals(this.gear).maxHp + this.effects().maxHp
      + (setPiecesWorn(this.gear, 'kethtar') >= 2 ? SET_HP_BONUS : 0);
    return Math.round(base * (1 + powerEffects(this.letters).maxHpPct) * (this.hasMothHeart() ? 1 + MOTH_HEART_BONUS : 1));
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
        `+${levels * STAT_POINTS_PER_LEVEL} savybių taškai · gyvybės atstatytos`,
        ...unlocks,
      ],
    };
    this.showRewardBanner(this.lastLevelBanner.title, this.lastLevelBanner.lines);
    return levels;
  }
  private closePanel(): void {
    this.hideMemoryArt();
    this.overlay?.classList.remove('panel-open');
    // Closing a dialogue early (X / tab switch) must not complete it: the
    // talk-quest callback fires only from the final dialogue line.
    this.dialogueDone = null;
    this.dialogueNext = null;
    this.panelTab = '';
    this.sheet?.classList.add('hidden');
    this.overlay?.querySelectorAll('[data-tab]').forEach((b) => b.classList.remove('active'));
  }
  private showPanel(tab: string): void {
    this.overlay?.classList.add('panel-open');
    const reopened = this.panelTab !== tab || this.sheet?.classList.contains('hidden') === true;
    this.panelTab = tab;
    const compact = tab === '';
    if (!compact) { this.dialogueNext = null; this.hideMemoryArt(); }
    this.clearControls();
    this.sheet?.classList.toggle('compact', compact);
    this.sheet?.classList.toggle('tall', tab === 'talents');
    if (this.sheet) {
      this.sheet.style.height = compact ? 'auto' : '';
      this.sheet.style.maxHeight = compact ? '260px' : '';
      this.sheet.style.top = compact ? 'auto' : '';
    }
    this.sheet?.classList.remove('hidden');
    if (reopened) this.sheet?.querySelector('.sa-sheet-card')?.scrollTo(0, 0);
    this.overlay?.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((b) =>
      b.classList.toggle('active', b.dataset['tab'] === tab));
  }
  private awaitingName(): boolean {
    return this.questStage === NAME_STAGE || (this.questStage > NAME_STAGE && !this.heroName);
  }

  private openPathChoice(): void {
    if (!this.overlay) return;
    this.auto = false;
    this.clearControls();
    this.transitioning = true;
    showPathChoice(this.overlay, (path) => {
      this.path = path;
      this.transitioning = false;
      this.save(); this.refreshUi();
    });
  }

  private openChapterEnd(replayName?: string): void {
    if (!this.overlay) return;
    this.auto = false;
    this.clearControls();
    this.transitioning = true;
    showChapterEnd(this.overlay, {
      heroClass: this.heroKind,
      stats: [
        { label: 'Lygis', value: String(this.state.level) },
        { label: 'Nugalėta priešų', value: String(this.state.kills) },
        { label: 'Bosai', value: `${this.defeatedBosses.filter((kind) => kind !== 'tarren').length} / ${BOSS_LOCATIONS.filter((gate) => gate.kind !== 'tarren' && gate !== VEITAR_GATE).length}` },
        { label: 'Rastos paslaptys', value: `${LOCATIONS.filter((entry) => entry.chapter !== 2 && this.visitedSecrets.includes(entry.id)).length} / ${LOCATIONS.filter((entry) => entry.chapter !== 2).length}` },
      ],
      onNamed: (name) => {
        this.heroName = name;
        if (QUESTS[this.questStage]?.id === 'tavo-vardas') this.applyQuestEvent('talk', 'Taroth');
        this.save(); this.refreshUi();
      },
      onClose: () => { this.transitioning = false; this.refreshUi(); },
      ...(replayName === undefined ? {} : { replayName }),
      umbrakhStayed: this.umbrakhFate === 'stayed',
    });
  }

  private showDialogue(name: string, onDone?: () => void): void {
    if (!this.sheet || !this.sheetBody) return;
    // Hard guard: dialogue only opens standing right next to the person,
    // no matter which code path asks for it.
    const npc = this.npcNamed(name);
    if (!npc || !canTalkToNpc(npc, this.heroX)) return;
    if (name === 'Veitar') { this.talkToVeitar(); return; }
    if (name === 'Taroth' && this.veitarStep === 'beaten' && !this.awaitingName()) { this.askVeitarTruth(); return; }
    if (name === 'Taroth' && this.veitarStep === 'silent' && this.letters.kept === null) { this.showKeptPower(); return; }
    if (name === 'Orume' && this.veitarStep === 'tablet') { this.readTablet(); return; }
    if (name === 'Dulkan' && !QUEST_DIALOGUES[`${this.questStage}:${name}`] && this.dulkanBrotherTalk(onDone)) return;
    const mainQuest = QUESTS[this.questStage];
    const mainRelevant = Boolean(QUEST_DIALOGUES[`${this.questStage}:${name}`])
      || mainQuest?.giver === name || mainQuest?.target === name;
    const npcSide = SIDE_QUESTS.filter((q) => q.giver === name)
      .map((q) => ({ q, status: sideStatus(this.codex, q, this.questStage, this.state.level) }))
      .filter((entry) => entry.status === 'claimable' || entry.status === 'available' || entry.status === 'active')
      .sort((a, b) => ({ claimable: 0, available: 1, active: 2 }[a.status as 'claimable'|'available'|'active']
        - { claimable: 0, available: 1, active: 2 }[b.status as 'claimable'|'available'|'active']))[0];
    let lines: readonly string[];
    let sideAction: (() => void) | null = null;
    if (!mainRelevant && npcSide?.status === 'claimable') {
      const q = npcSide.q;
      lines = [`„${q.title}“ įvykdyta. Štai atlygis: ${q.gold} aukso, ${q.xp} patirties${q.elixirs ? `, ${q.elixirs} eliksyrai` : ''}.`];
      sideAction = () => {
        if (!claimSide(this.codex, q.id)) return;
        this.grantCodexReward(q.gold, q.xp, q.elixirs, q.title);
        this.hearName(q.giver);
      };
    } else if (!mainRelevant && npcSide?.status === 'available') {
      const q = npcSide.q;
      const targetName = q.target === 'ore' ? 'rūdos' : ENEMIES[q.target].name;
      lines = [q.line, `Šalutinė užduotis „${q.title}“: ${q.total} × ${targetName}. Atlygis: ${q.gold} aukso, ${q.xp} patirties${q.elixirs ? `, ${q.elixirs} eliksyrai` : ''}.`];
      sideAction = () => { if (acceptSide(this.codex, q.id)) this.toast(`Nauja šalutinė užduotis: ${q.title}`); };
    } else if (!mainRelevant && npcSide?.status === 'active') {
      const q = npcSide.q;
      lines = [`„${q.title}“: ${this.codex.sideProgress[q.id] ?? 0}/${q.total}. ${q.line}`];
    } else if (name === 'Taroth' && this.awaitingName()) {
      lines = dialogueLinesFor(NAME_STAGE, name);
    } else if (!mainRelevant && name === 'Taroth' && (this.veitarStep === 'truth' || this.veitarStep === 'silent')) {
      const after = AFTER_LINES[this.veitarStep];
      lines = [after[Math.floor(Math.random() * after.length)] ?? ''];
    } else if (!mainRelevant && this.codex.talked.includes(name)) {
      const greets = this.heroName && !letterCost(this.heroName, this.letters).halfCampfire && Math.random() < 0.6;
      const greeting = greets ? namedGreeting(name, this.shownName()) : null;
      lines = [greeting ?? randomNpcLine(name)];
    } else {
      lines = dialogueLinesFor(this.questStage, name);
    }
    this.dialogueDone = () => {
      if (!this.codex.talked.includes(name)) this.codex.talked.push(name);
      sideAction?.();
      this.save();
      onDone?.();
    };
    this.playLines(lines, name);
  }

  private shownName(): string {
    const returned = this.bossArena?.kind === 'veitar' ? this.veitarReturned : 0;
    return maskName(this.heroName, fightLetters(this.heroName, this.letters, returned));
  }

  private askVeitarTruth(): void {
    this.dialogueDone = () => this.showVeitarChoice();
    this.playLines(CHOICE_LINES, 'Taroth');
  }

  private showVeitarChoice(): void {
    if (!this.sheetBody) return;
    this.sheetBody.innerHTML = `<div class="pn-title-row"><h2>Taroth</h2></div>
      <p class="pn-shop-note">Ką matei Pelenų take? Pasirinksi vieną kartą.</p>
      <div class="pn-selected pn-shop-row"><span class="pn-sel-text"><b>Pasakyti tiesą</b><small>Jis paliks vartus ir atiduos tau ietį</small></span><button type="button" class="pn-btn" data-choice="truth">Sakyti</button></div>
      <div class="pn-selected pn-shop-row"><span class="pn-sel-text"><b>Nutylėti</b><small>Jis liks prie vartų, o pusė vienos Veitar galios liks tau visam laikui</small></span><button type="button" class="pn-btn" data-choice="silent">Tylėti</button></div>`;
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach((button) =>
      button.addEventListener('click', () => {
        if (button.dataset['armed'] !== '1') {
          button.dataset['armed'] = '1';
          button.textContent = 'Tikrai?';
          return;
        }
        this.chooseVeitarEnding(button.dataset['choice'] === 'truth' ? 'truth' : 'silent');
      }));
    this.showPanel('veitar');
  }

  private showKeptPower(): void {
    if (!this.sheetBody) return;
    this.sheetBody.innerHTML = `<div class="pn-title-row"><h2>Kas liko tavyje</h2></div>
      <p class="pn-shop-note">Veitar nebėra, bet viena jo galia neišėjo. Pasirinksi vieną kartą.</p>
      ${POWERS.map((power) => `<div class="pn-selected pn-shop-row"><span class="pn-sel-text"><b>${power.name}</b><small>${power.half}</small></span><button type="button" class="pn-btn" data-keep="${power.id}">Pasilikti</button></div>`).join('')}`;
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-keep]').forEach((button) =>
      button.addEventListener('click', () => {
        const power = POWERS.find((entry) => entry.id === button.dataset['keep']);
        if (!power || this.letters.kept !== null) return;
        if (button.dataset['armed'] !== '1') {
          button.dataset['armed'] = '1';
          button.textContent = 'Tikrai?';
          return;
        }
        this.letters = keepPower(this.letters, power.id);
        this.closePanel();
        this.showRewardBanner('Kas liko tavyje', [power.name, power.half]);
        sfx('levelup');
        this.save(); this.refreshUi();
      }));
    this.showPanel('veitar');
  }

  private giveRestOfName(): void {
    const next = giveRest(this.heroName, this.letters);
    if (!next) return;
    this.letters = next;
    this.state.gold += REST_OF_NAME_GOLD;
    sfx('levelup');
    this.toast('Vardo nebeliko');
    this.beginVeitarQuest();
    this.save(); this.renderVeitarPanel(); this.refreshUi();
  }

  private beginVeitarQuest(): void {
    const step = startVeitarQuest(this.veitarStep, letterCost(this.heroName, this.letters).nameless);
    if (step === this.veitarStep) return;
    this.veitarStep = step;
    this.showRewardBanner(VEITAR_QUEST_TITLE, [VEITAR_HINTS.gate]);
  }

  private chooseVeitarEnding(choice: 'truth' | 'silent'): void {
    if (this.veitarStep !== 'beaten') return;
    if (choice === 'truth' && !this.gear.owned.some((piece) => piece.id === VEITAR_SPEAR_ID)) {
      if (this.bagItems().length >= BAG_CAPACITY) { this.toast('Krepšys pilnas. Atlaisvink vietą ietiai'); return; }
      this.gear.owned.push(veitarSpear(this.heroKind));
    }
    this.closePanel();
    this.dialogueDone = () => {
      if (choice === 'truth') this.showRewardBanner('Taroto ietis', [veitarSpear(this.heroKind).name ?? '', 'Krepšyje. Užsidėk herojaus lange']);
      this.syncVeitar();
      this.save(); this.refreshUi(); this.positionWorld();
      if (choice === 'silent') { this.dialogueDone = null; this.showKeptPower(); }
    };
    this.veitarStep = choice;
    this.save();
    this.playLines(choice === 'truth' ? TRUTH_LINES : SILENCE_LINES, 'Taroth');
  }

  private syncVeitar(): void {
    setVeitarGate(this.veitarStep === 'found' || this.bossArena?.kind === 'veitar');
    const boss = this.enemies.find((enemy) => enemy.kind === 'veitar');
    if (boss && this.veitarStep === 'found' && !boss.alive) {
      boss.alive = true; boss.hp = boss.maxHp;
      this.resetBossEncounter('veitar');
    } else if (boss && this.veitarStep !== 'found' && boss.alive) {
      boss.alive = false; boss.deathAt = -100000; boss.node.setVisible(false);
    }
    if (this.veitarStep === 'found') this.clearGateMobs();
    const taroth = this.npcs.find((npc) => npc.name === 'Taroth');
    if (taroth) taroth.x = this.veitarStep === 'truth' ? 830 : 300;
  }

  private talkToVeitar(): void {
    const trades = this.heroName !== '' && this.questStage > NAME_STAGE;
    this.dialogueDone = trades ? () => { this.renderVeitarPanel(); this.showPanel('veitar'); } : null;
    this.playLines(trades ? [...(this.sightingSeen && this.letters.sold.length === 0 ? [FIRST_TRADE_LINE] : []), '{VARDAS}... Geras vardas. Aš perku.'] : ['Tu dar neturi ko parduoti.'], 'Veitar');
  }

  private renderVeitarPanel(): void {
    if (!this.sheetBody) return;
    renderVeitar(this.sheetBody, { name: this.heroName, state: this.letters, onSell: (power) => this.sellToVeitar(power), onGiveRest: () => this.giveRestOfName() });
  }

  private sellToVeitar(power: PowerId): void {
    const next = sellPower(this.heroName, this.letters, power);
    if (!next) return;
    const beforeMax = this.heroMaxHp();
    this.letters = next;
    this.hp = Math.min(this.heroMaxHp(), this.hp + Math.max(0, this.heroMaxHp() - beforeMax));
    sfx('levelup');
    this.toast(`Pardavei. Dabar tu ${this.shownName()}`);
    this.beginVeitarQuest();
    this.save(); this.renderVeitarPanel(); this.refreshUi();
  }

  private hearName(speaker: string): void {
    const next = restoreLetters(this.heroName, this.letters, speaker);
    if (!next) return;
    this.letters = next;
    this.save();
    const heard = this.shownName();
    this.time.delayedCall(3400, () => this.showRewardBanner(speaker, [`„${heard}.“`, 'Raidės grįžo']));
  }

  private setVeitarStep(step: VeitarStep): void {
    this.veitarStep = step;
    this.save(); this.refreshUi();
  }

  private readTablet(): void {
    this.dialogueDone = () => {
      this.setVeitarStep('follow');
      this.showRewardBanner('Orume lentelė', ['Vardai išbraukti ietimi, ne peiliu.']);
      this.dialogueDone = null;
      this.playLines(NIGHT_LINES, 'Naktis');
    };
    this.playLines(TABLET_LINES, 'Orume');
  }

  private clearGateMobs(): void {
    for (const enemy of this.enemies) {
      if (enemy.behaviour === 'boss' || enemy === this.ownShadow?.enemy) continue;
      if (enemy.homeX < VEITAR_GATE.arenaFromX - 320 || enemy.homeX > VEITAR_GATE.arenaToX + 120) continue;
      enemy.alive = false; enemy.deathAt = -100000; enemy.respawnAt = this.time.now + ENEMY_RESPAWN_MS;
      enemy.provokedUntil = 0; enemy.strikeAt = 0; enemy.fuseAt = 0;
      enemy.node.setVisible(false);
    }
  }

  private updateVeitarQuest(time: number, dt: number): void {
    this.syncVeitar();
    const busy = this.transitioning || this.animMachine.state === 'death'
      || (this.sheet !== null && !this.sheet.classList.contains('hidden'));
    if (!busy && gateBlocks(this.veitarStep, this.heroX)) this.meetClosedGate();
    this.updateTrail(time, dt, busy);
  }

  private meetClosedGate(): void {
    this.auto = false;
    this.clearControls();
    this.heroX = GATE_OUTSIDE_X; this.heroY = groundAt(this.heroX); this.vy = 0; this.grounded = true; this.facing = -1;
    this.locationId = '';
    this.positionWorld();
    this.dialogueDone = () => {
      this.heroX = GATE_INSIDE_X; this.heroY = groundAt(this.heroX);
      this.locationId = '';
      this.setVeitarStep('tablet');
      this.positionWorld();
      this.showRewardBanner(VEITAR_QUEST_TITLE, [VEITAR_HINTS.tablet]);
    };
    this.playLines(GATE_LINES, 'Taroth');
  }

  private updateTrail(time: number, dt: number, busy: boolean): void {
    const following = this.veitarStep === 'follow';
    if (!following) {
      this.trail?.node.setVisible(false);
      this.night?.setVisible(false);
      return;
    }
    const trail = this.trail ?? this.makeTrail(TRAIL_START_X);
    this.night ??= this.add.rectangle(0, 0, 4000, 4000, 0x070512, 0.45).setOrigin(0, 0).setScrollFactor(0).setDepth(15);
    const onTrail = TRAIL_LOCATIONS.includes(locationAt(this.heroX).id);
    this.night.setVisible(onTrail);
    let moving = false;
    if (onTrail && !busy) {
      const next = Math.min(trailTarget(trail.x, this.heroX), trail.x + TRAIL_SPEED * dt);
      moving = next > trail.x;
      trail.x = next;
    }
    const row = moving ? 'taroth-run' : 'taroth-idle';
    if (trail.sprite.anims.currentAnim?.key !== row) trail.sprite.play(row, true);
    trail.sprite.setFlipX(!moving && this.heroX < trail.x);
    trail.label.setText('???');
    trail.node.setPosition(trail.x - this.camX, this.groundScreenY + groundAt(trail.x));
    trail.node.setVisible(!this.bossArena);
    trail.outline.sync(time);
    const near = Math.abs(this.heroX - trail.x) < 90;
    if (!near) this.foundHeard = false;
    if (busy || this.foundHeard || trail.x < TRAIL_END_X || !near) return;
    this.foundHeard = true;
    this.auto = false;
    this.clearControls();
    this.invulnUntil = Math.max(this.invulnUntil, time + 15000);
    this.dialogueDone = () => {
      this.invulnUntil = this.time.now + 1500;
      this.setVeitarStep('found');
      this.showRewardBanner(VEITAR_QUEST_TITLE, ['Priešais išaugo vartai.']);
    };
    this.playLines(FOUND_LINES, 'Veitar');
  }

  private makeTrail(x: number): NonNullable<StepAScene['trail']> {
    const shade = this.add.ellipse(0, 2, 34, 8, 0x000000, 0.4);
    const sprite = this.add.sprite(0, 0, 'taroth-idle').setOrigin(48 / 112, 66 / 72)
      .setTint(0x0b0512).setTintMode(Phaser.TintModes.FILL);
    const label = this.add.text(0, -72, '', { fontFamily: FONT, fontSize: '15px', color: '#d9b8ff' })
      .setOrigin(0.5, 1).setStroke('#17100c', 4);
    const node = this.add.container(0, 0, [shade, sprite, label]).setDepth(16);
    this.trail = { x, node, sprite, label, outline: new RareOutline(this, node, sprite) };
    return this.trail;
  }

  private showMemoryArt(src: string): void {
    this.hideMemoryArt();
    if (!this.overlay) return;
    const art = document.createElement('img');
    art.className = 'memory-art';
    art.alt = 'Prisiminimas';
    art.src = src;
    this.overlay.append(art);
    this.memoryArt = art;
  }

  private hideMemoryArt(): void {
    this.memoryArt?.remove();
    this.memoryArt = null;
  }

  private playLines(lines: readonly string[], name: string): void {
    this.hideMemoryArt();
    let index = 0;
    let shownAt = performance.now();
    const next = (): void => {
      if (performance.now() - shownAt < (index === 0 ? 420 : 180)) return;
      index += 1;
      if (index < lines.length) { shownAt = performance.now(); render(); return; }
      const done = this.dialogueDone;
      this.closePanel();
      done?.();
    };
    const render = (): void => {
      if (!this.sheetBody) return;
      const line = dialogueLine(lines[index] ?? '', name, this.shownName());
      const last = index >= lines.length - 1;
      const keyHint = usesKeyboard() ? '<kbd>Tarpas</kbd>' : '';
      this.sheetBody.innerHTML = `<div class="pn-dialogue"><div class="pn-dialogue-head"><h2>${line.speaker}</h2><span class="pn-dialogue-count">${index + 1}/${Math.max(1, lines.length)}</span></div><p>${line.text}</p><button type="button" class="pn-btn sa-dialogue-next">${last ? 'Baigti' : 'Toliau'} <i>${last ? '✓' : '▶'}</i>${keyHint}</button></div>`;
      this.sheetBody.querySelector('.pn-dialogue')?.addEventListener('pointerdown', (event) => { event.preventDefault(); event.stopPropagation(); next(); });
    };
    this.dialogueNext = next;
    render();
    this.showPanel('');
  }
  private grantCodexReward(gold: number, xp: number, elixirs: number, title: string): void {
    this.state.gold += gold;
    this.elixirCount = Math.min(99, this.elixirCount + elixirs);
    this.applyXp(xp);
    this.showRewardBanner(title, [`+${gold} aukso · +${xp} patirties${elixirs ? ` · +${elixirs} eliksyrai` : ''}`]);
    sfx('levelup'); this.save(); this.refreshUi();
  }
  private weaponName(): string {
    return this.heroKind === 'archer' ? 'Medinis lankas' : this.heroKind === 'mage' ? 'Lazda su liepsna' : 'Sena katana';
  }
  private weaponIcon(): string {
    const weapon = equippedPiece(this.gear, 'weapon');
    return itemIconHtml(itemIconFile('weapon', weapon?.tier ?? 1, this.heroKind, weapon?.name !== undefined, weapon?.id));
  }
  private className(): string {
    return this.heroKind === 'archer' ? 'Lankininkas' : this.heroKind === 'mage' ? 'Mage' : 'Assassin';
  }
  private openTab(tab: string): void {
    if (!this.sheet || !this.sheetBody) return;
    if (this.panelTab === tab) { this.closePanel(); return; }
    if (tab === 'hero') {
      this.panelInCombat = this.bossArena !== null || isInCombat(this.time.now, this.lastCombatAt, this.enemyWatching());
      this.renderHeroPanel();
    }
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
    this.sheetBody?.insertAdjacentHTML('beforeend', '<button type="button" class="pn-btn pn-respec" data-act="replay-ending">Peržiūrėti 1 skyriaus pabaigą</button>');
    this.sheetBody?.querySelector('[data-act="replay-ending"]')?.addEventListener('click', () => {
      this.closePanel();
      this.openChapterEnd(this.heroName || 'Šešėlis');
    });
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
    const sideRows = SIDE_QUESTS.map((q) => ({ q, status: sideStatus(this.codex, q, this.questStage, this.state.level) }))
      .filter((entry) => entry.status !== 'locked' && entry.status !== 'claimed')
      .map(({ q, status }) => {
        const targetName = q.target === 'ore' ? 'rūda' : ENEMIES[q.target].name;
        const progress = this.codex.sideProgress[q.id] ?? 0;
        const action = status === 'available' ? `<button type="button" class="pn-btn" data-side-accept="${q.id}">Priimti</button>`
          : status === 'claimable' ? `<button type="button" class="pn-btn" data-side-claim="${q.id}">Atsiimk atlygį</button>` : '';
        return `<div class="pn-selected pn-quest-row${status === 'claimable' ? ' done' : ''}"><span class="pn-sel-text"><b>${status === 'claimable' ? '✓ ' : ''}${q.title}</b><small>${q.total} × ${targetName} · ${progress}/${q.total} · ${q.giver}<br>Atlygis: ${q.gold} aukso, ${q.xp} patirties${q.elixirs ? `, ${q.elixirs} eliksyrai` : ''}</small></span>${action}</div>`;
      }).join('');
    const globalRows = globalTiers(this.codex).slice(0, 8).map((g) => `
      <div class="pn-selected pn-quest-row${g.kills >= g.tier ? ' done' : ''}"><span class="pn-sel-text"><b>Globali: ${ENEMIES[g.kind].name} ${g.tier}</b>
      <small>${g.kills}/${g.tier} · Atlygis: ${g.gold} aukso, ${g.xp} patirties, ${g.elixirs} eliksyrai</small></span>
      ${g.kills >= g.tier ? `<button type="button" class="pn-btn" data-global-claim="${g.kind}:${g.tier}">Atsiimk atlygį</button>` : ''}</div>`).join('');
    this.sheetBody.innerHTML = `<div class="pn-title-row"><h2>${ICONS.book} Užduotys</h2><span class="pn-count-box">${queue.length}</span></div>${rows || '<p>Užduočių nėra.</p>'}${gate}${this.veitarStep === 'none' || this.veitarStep === 'truth' || this.veitarStep === 'silent' ? '' : `<div class="pn-selected pn-quest-row"><span class="pn-sel-text"><b>${VEITAR_QUEST_TITLE}</b><small>${VEITAR_HINTS[this.veitarStep]}</small></span></div>`}<h2>Šalutinės</h2>${sideRows || '<p>Šalutinių užduočių kol kas nėra.</p>'}<h2>Globalios</h2>${globalRows}`;
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-claim]').forEach((button) =>
      button.addEventListener('click', () => this.claimReward(button.dataset['claim'] ?? '')));
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-side-accept]').forEach((button) =>
      button.addEventListener('click', () => { if (acceptSide(this.codex, button.dataset['sideAccept'] ?? '')) { this.save(); this.renderQuestsPanel(); } }));
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-side-claim]').forEach((button) =>
      button.addEventListener('click', () => {
        const q = claimSide(this.codex, button.dataset['sideClaim'] ?? '');
        if (q) { this.grantCodexReward(q.gold, q.xp, q.elixirs, q.title); this.hearName(q.giver); this.renderQuestsPanel(); }
      }));
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-global-claim]').forEach((button) =>
      button.addEventListener('click', () => {
        const [kind, tier] = (button.dataset['globalClaim'] ?? '').split(':');
        const reward = kind && tier ? claimGlobal(this.codex, kind as EnemyKind, Number(tier)) : null;
        if (reward) { this.grantCodexReward(reward.gold, reward.xp, reward.elixirs, `Globali: ${ENEMIES[reward.kind].name} ${reward.tier}`); this.renderQuestsPanel(); }
      }));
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
      : item === 'amulet' ? 'Amuletas' : item === 'epic' ? 'Retas ginklas' : item === 'legendary' ? 'Epinis ginklas' : '';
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
    this.refreshUi();
    if (this.panelTab === 'quests') this.renderQuestsPanel();
  }
  private slotIcon(slot: GearSlotId, tier = 1, unique = false, pieceId = ''): string {
    return itemIconHtml(itemIconFile(slot, tier, this.heroKind, unique, pieceId));
  }
  private compareHtml(piece: GearPiece): string {
    const current = equippedPiece(this.gear, piece.slot);
    if (current?.id === piece.id) return '';
    const diffs = gearStatDiffs(gearPieceStats(piece), current ? gearPieceStats(current) : null)
      .map(({ text, better }) => `<span class="${better ? 'pn-diff-up' : 'pn-diff-down'}">${text}</span>`);
    return `<span class="pn-compare">${current ? 'Palyginus su uždėtu' : 'Vieta tuščia'}: ${diffs.join(' · ') || 'tas pats'}</span>`;
  }
  /** Dulkan's smithy: level-gated shop + upgrades to +10 (gold + ore). */
  private smithMaxTier(): number {
    return SMITH_MAX_TIER[this.keeper.smith] ?? 4;
  }

  private forgeHtml(): string {
    const tabs = TROPHY_TIERS.map((tier) => `<button type="button" class="pn-btn pn-forge-tab${this.forgeTier === tier ? ' active' : ''}" data-forge-tier="${tier}" aria-label="${TROPHY_NAMES[tier]}: ${this.trophies[tier]}">${itemIconHtml(`${TROPHY_ICONS[tier]}.png`)}<b>${this.trophies[tier]}</b></button>`).join('');
    const tier = this.forgeTier;
    const rows = GEAR_SLOTS.map((slot) => {
      const piece: GearPiece = { id: 'forge', slot, tier, upgrade: 0 };
      const price = markedPrice(forgePrice(slot, tier), this.heroName, this.letters);
      const owned = ownsTier(this.gear, slot, tier);
      const unlock = GEAR_SLOT_UNLOCK[slot];
      const action = owned ? '<button type="button" class="pn-btn" disabled>Turi</button>'
        : this.state.level < unlock ? `<button type="button" class="pn-btn" disabled>${ICONS.lock} ${unlock} lygis</button>`
          : `<button type="button" class="pn-btn" data-forge="${slot}" ${this.trophies[tier] < 1 || this.state.gold < price ? 'disabled' : ''}>Kalti · ${price}</button>`;
      return `<div class="pn-selected pn-shop-row">
        <span class="pn-sel-icon ${gearRarity(tier)}">${this.slotIcon(slot, tier)}</span>
        <span class="pn-sel-text"><b class="${gearRarity(tier)}-text">${gearName(slot, tier, this.heroKind)}</b>
        <small>${RARITY_NAMES[gearRarity(tier)]} · 1 trofėjus<br>${gearStatsText(gearPieceStats(piece))}${owned ? '' : this.compareHtml(piece)}</small></span>${action}</div>`;
    }).join('');
    return `<h2 class="pn-shop-head">Iš bosų trofėjų</h2>
      <div class="pn-forge-tabs">${tabs}</div>
      <p class="pn-shop-note">${TROPHY_NAMES[tier]}: turi ${this.trophies[tier]}. Vienas trofėjus – vienas daiktas, pasirink kokį.</p>
      ${this.trophies[tier] > 0 ? rows : ''}`;
  }

  private openForgeTier(): void {
    this.forgeTier = [...TROPHY_TIERS].reverse().find((tier) => this.trophies[tier] > 0) ?? this.forgeTier;
  }

  private bindForge(): void {
    this.sheetBody?.querySelectorAll<HTMLButtonElement>('[data-forge-tier]').forEach((button) =>
      button.addEventListener('click', () => {
        const tier = TROPHY_TIERS.find((entry) => String(entry) === button.dataset['forgeTier']);
        if (!tier) return;
        this.forgeTier = tier;
        this.renderSmithPanel();
      }));
    this.sheetBody?.querySelectorAll<HTMLButtonElement>('[data-forge]').forEach((button) =>
      button.addEventListener('click', () => {
        const slot = GEAR_SLOTS.find((entry) => entry === button.dataset['forge']);
        if (!slot) return;
        const tier = this.forgeTier;
        const price = markedPrice(forgePrice(slot, tier), this.heroName, this.letters);
        const beforePower = this.heroPower();
        const result = forgeGear(this.gear, this.trophies, slot, tier, this.state.level, this.state.gold, price);
        if (!result.ok) { this.toast(result.reason === 'gold' ? 'Neužtenka aukso' : 'Reikia boso trofėjaus'); return; }
        this.state.gold -= price;
        this.trophies = result.trophies;
        const current = equippedPiece(this.gear, slot);
        if (!current || current.tier < tier) {
          equipGear(this.gear, result.piece.id);
          this.hp = Math.min(this.heroMaxHp(), this.hp + gearPieceStats(result.piece).maxHp);
        }
        sfx('levelup');
        this.toast(`Nukalta: ${gearName(slot, tier, this.heroKind)} · Kovos galia ${beforePower} → ${this.heroPower()}`);
        this.save(); this.renderSmithPanel(); this.refreshUi();
      }));
  }

  private smithSellsElixirs(): boolean {
    return this.keeper.smith === 'Dulkan' && this.questStage < questStageOf('apverstas-miestas');
  }

  private bowOfferHtml(): string {
    if (this.keeper.smith !== 'Dulkan' || this.bow.owned) return '';
    return `<div class="pn-selected pn-shop-row">
      <span class="pn-sel-icon">${itemIconHtml('bow-1.png')}</span>
      <span class="pn-sel-text"><b>Lankas</b><small>Antras ginklas su savais įgūdžiais. Žala auga nuo Vikrumo.<br>Keisti gali herojaus lange.</small></span>
      <button type="button" class="pn-btn" data-act="buy-bow" ${this.state.gold < BOW_PRICE ? 'disabled' : ''}>${ICONS.coin} ${BOW_PRICE}</button></div>`;
  }

  private purchaseBow(): void {
    const result = buyBow(this.bow, this.state.gold);
    if (!result.ok) { this.toast(result.reason === 'gold' ? 'Neužtenka aukso' : 'Jau turi'); return; }
    this.state.gold = result.gold;
    this.bow = { owned: true, equipped: false };
    this.setWeaponStyle(true);
    sfx('coin');
    this.toast('Nusipirkai lanką');
    this.renderSmithPanel();
  }

  private weaponStyleHtml(): string {
    if (!this.bow.owned) return '';
    const choice = (style: 'katana' | 'bow', label: string): string => {
      const active = this.bow.equipped === (style === 'bow');
      return `<button type="button" class="pn-btn${active ? ' active' : ''}" data-style="${style}" aria-pressed="${active}" ${active || this.panelInCombat ? 'disabled' : ''}>${label}</button>`;
    };
    return `<div class="pn-weapon-style">${choice('katana', 'Katana')}${choice('bow', 'Lankas')}</div>${this.panelInCombat ? '<p class="pn-shop-note">Kovoje ginklo pakeisti negali.</p>' : ''}`;
  }

  private setWeaponStyle(equipped: boolean): void {
    if (!this.bow.owned) return;
    this.bow = { owned: true, equipped };
    window.localStorage.setItem(`${SAVE_KEY}-bow`, bowRaw(this.bow));
    this.heroKind = equipped ? 'archer' : 'assassin';
    this.charge = idleCharge();
    this.comboStep = 0;
    this.animMachine.until = 0;
    this.heroSprite.setOrigin(...heroOrigin(this.heroKind)).play(`${this.heroKind}-idle`);
    this.overlay?.classList.remove('hero-assassin', 'hero-archer');
    this.overlay?.classList.add(`hero-${this.heroKind}`);
    this.buildSkillButtons();
    this.hp = Math.min(this.hp, this.heroMaxHp());
    this.save();
    this.refreshUi();
  }

  private renderSmithPanel(): void {
    if (!this.sheetBody) return;
    const maxTier = this.smithMaxTier();
    const offers = shopOffers(this.gear, this.state.level, maxTier);
    const shopRows = offers.map((offer) => {
      const price = markedPrice(offer.price, this.heroName, this.letters);
      const rarity = gearRarity(offer.tier);
      const offered: GearPiece = { id: 'offer', slot: offer.slot, tier: offer.tier, upgrade: 0 };
      const stats = gearStatsText(gearPieceStats(offered));
      const compare = offer.owned ? '' : this.compareHtml(offered);
      const next = offer.nextTier && offer.nextUnlockLevel
        ? `<br>Kitas: ${gearName(offer.slot, offer.nextTier, this.heroKind)} nuo ${offer.nextUnlockLevel} lygio` : '';
      const action = offer.locked
        ? `<button type="button" class="pn-btn" disabled>${ICONS.lock} ${offer.unlockLevel} lygis</button>`
        : offer.owned
          ? '<button type="button" class="pn-btn" disabled>Turi</button>'
          : `<button type="button" class="pn-btn" data-buy="${offer.slot}" ${this.state.gold < price ? 'disabled' : ''}>${ICONS.coin} ${price}</button>`;
      return `<div class="pn-selected pn-shop-row">
        <span class="pn-sel-icon ${rarity}">${this.slotIcon(offer.slot, offer.tier)}</span>
        <span class="pn-sel-text"><b class="${rarity}-text">${gearName(offer.slot, offer.tier, this.heroKind)}</b>
        <small>${GEAR_SLOT_NAMES[offer.slot]} · ${RARITY_NAMES[rarity]} · nuo ${offer.unlockLevel} lygio<br>${stats}${compare}${next}</small></span>
        ${action}</div>`;
    }).join('');
    const upgradeRows = (['weapon', 'hood', 'armor', 'boots', 'ring', 'amulet'] as GearSlotId[])
      .map((slot) => equippedPiece(this.gear, slot))
      .filter((piece) => piece !== null)
      .map((piece) => {
        const cost = upgradeCost(piece);
        const gold = cost ? this.smithPrice(cost.gold) : 0;
        const now = gearStatsText(gearPieceStats(piece));
        const after = cost ? gearStatsText(gearPieceStats({ ...piece, upgrade: piece.upgrade + 1 })) : '';
        const action = !cost
          ? '<button type="button" class="pn-btn" disabled>MAX +10</button>'
          : `<button type="button" class="pn-btn" data-upgrade="${piece.id}" ${this.state.gold < gold || this.oreCount < cost.ore ? 'disabled' : ''}>+${piece.upgrade + 1} · ${gold} aukso · ${cost.ore} rūdos</button>`;
        return `<div class="pn-selected pn-shop-row">
          <span class="pn-sel-icon ${gearRarity(piece.tier)}">${this.slotIcon(piece.slot, piece.tier, Boolean(piece.name), piece.id)}</span>
          <span class="pn-sel-text"><b>${gearPieceName(piece, this.heroKind)}${piece.upgrade > 0 ? ` +${piece.upgrade}` : ''}</b>
          <small>${now}${cost ? `<br>→ ${after}` : ''}</small></span>${action}</div>`;
      }).join('');
    this.sheetBody.innerHTML = `
      <div class="pn-title-row"><h2>${ICONS.pickaxe} ${this.keeper.smith} kalvė</h2>
        <span class="pn-count-box">${ICONS.coin} ${this.state.gold} · ${ICONS.crystal} ${this.oreCount}</span></div>
      ${this.smithSellsElixirs() ? '<button type="button" class="pn-btn pn-respec" data-act="elixirs">Gyvybės eliksyrai</button>' : ''}
      ${this.bowOfferHtml()}
      ${this.forgeHtml()}
      <h2 class="pn-shop-head">Už auksą</h2>
      <p class="pn-shop-note">Nauji daiktai atsiranda keliant lygį.${maxTier < 5 ? ' Epinių už auksą nėra – juos kala tik iš bosų trofėjų.' : ''}</p>
      ${shopRows}
      <h2 class="pn-shop-head">Tobulinimas iki +${GEAR_MAX_UPGRADE}</h2>
      ${upgradeRows || '<p>Užsidėk daiktą, tada galėsi jį tobulinti.</p>'}`;
    this.bindForge();
    this.sheetBody.querySelector('[data-act="buy-bow"]')?.addEventListener('click', () => this.purchaseBow());
    this.sheetBody.querySelector('[data-act="elixirs"]')?.addEventListener('click', () => {
      this.keeper.elixirs = this.keeper.smith; sfx('click'); this.renderZivethPanel(); this.showPanel('ziveth');
    });
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-buy]').forEach((button) =>
      button.addEventListener('click', () => {
        const slot = button.dataset['buy'] as GearSlotId;
        const offer = shopOffers(this.gear, this.state.level, this.smithMaxTier()).find((entry) => entry.slot === slot);
        if (!offer) return;
        const price = markedPrice(offer.price, this.heroName, this.letters);
        if (this.state.gold < price) { this.toast('Neužtenka aukso'); return; }
        const beforePower = this.heroPower();
        const result = buyGear(this.gear, slot, offer.tier, this.state.level, this.state.gold);
        if (!result.ok) {
          this.toast(result.reason === 'gold' ? 'Neužtenka aukso' : result.reason === 'owned' ? 'Jau turi' : `Reikia ${offer.unlockLevel} lygio`);
          return;
        }
        this.state.gold -= price;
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
        const quote = upgradeCost(piece);
        if (quote && this.state.gold < this.smithPrice(quote.gold)) { this.toast('Neužtenka aukso'); return; }
        const beforePower = this.heroPower();
        const result = upgradeGear(this.gear, piece.id, quote?.gold ?? this.state.gold, this.oreCount);
        if (!result.ok) {
          this.toast(result.reason === 'ore' ? 'Neužtenka rūdos — ji krenta iš priešų' : result.reason === 'gold' ? 'Neužtenka aukso' : 'Jau +10');
          return;
        }
        this.state.gold -= this.smithPrice(result.cost.gold);
        this.oreCount -= result.cost.ore;
        sfx('levelup');
        this.toast(`${gearPieceName(piece, this.heroKind)} +${piece.upgrade} · Kovos galia ${beforePower} → ${this.heroPower()}`);
        this.save(); this.renderSmithPanel(); this.refreshUi();
      }));
  }
  private smithPrice(gold: number): number {
    const price = markedPrice(gold, this.heroName, this.letters);
    return this.keeper.smith === 'Dulkan' ? smithDiscounted(this.brother.step, price) : price;
  }

  private dulkanHasBrotherNews(): boolean {
    const step = this.brother.step;
    return (step === 'none' && this.defeatedBosses.includes('kethtar')) || curesReady(this.brother) || step === 'shade';
  }

  private dulkanBrotherTalk(onDone?: () => void): boolean {
    const step = this.brother.step;
    const talk = step === 'none' && this.defeatedBosses.includes('kethtar') ? { lines: OFFER_LINES, next: 'search' as const }
      : curesReady(this.brother) ? { lines: SAVED_LINES, next: 'saved' as const }
      : step === 'shade' ? { lines: FORGIVE_LINES, next: 'shade-told' as const }
      : step === 'left' ? { lines: ANGRY_LINES, next: 'left' as const } : null;
    if (!talk) return false;
    this.dialogueDone = () => {
      this.setBrother({ ...this.brother, step: talk.next });
      if (talk.next === 'search') this.showRewardBanner('Dulkan brolis', ['Ieškok raštelių Umdul šachtose.']);
      if (talk.next === 'saved') this.showRewardBanner('Borkan išgelbėtas', ['Jo namas Orutare vėl šviečia.']);
      onDone?.();
    };
    this.playLines(talk.lines, 'Dulkan');
    return true;
  }

  private setBrother(next: BrotherState): void {
    this.brother = next;
    this.refreshBrother();
    this.save();
    this.refreshUi();
  }

  private refreshBrother(): void {
    const step = this.brother.step;
    const look = step === 'saved' ? 'home' : step === 'shade' || step === 'shade-told' ? 'shade' : 'abandoned';
    this.brotherHouse?.setTexture(`veikai-brother-house-${look}`).setDisplaySize(Math.round(146 * 168 / 183), 146);
    for (const entry of this.brotherNodes) entry.node.destroy();
    this.brotherNodes = brotherPoints(this.brother).map((point) => ({ point, node: this.makeBrotherNode(point) }));
  }

  private makeBrotherNode(point: BrotherPoint): Phaser.GameObjects.Container {
    const node = this.add.container(0, 0).setDepth(7);
    const step = this.brother.step;
    let top = -40;
    if (point.kind === 'note') {
      node.add([this.add.rectangle(0, -10, 18, 14, 0xe8d8b0).setStrokeStyle(2, 0x17100c).setAngle(-8),
        this.add.rectangle(-1, -12, 10, 2, 0x6a5138), this.add.rectangle(-1, -8, 10, 2, 0x6a5138)]);
    } else if (point.kind === 'cure') {
      const glow = this.add.ellipse(0, -12, 30, 30, 0x8fe8c0, 0.35);
      this.tweens.add({ targets: glow, alpha: 0.1, duration: 800, yoyo: true, repeat: -1 });
      node.add([glow, this.add.rectangle(0, -12, 12, 12, 0xbfffe0).setStrokeStyle(2, 0x17100c).setAngle(45)]);
    } else if (point.kind === 'brother' || step === 'saved' || step === 'shade' || step === 'shade-told') {
      const row = point.kind === 'brother' ? 'stone' : 'healed';
      const shade = this.add.ellipse(0, 2, 34, 8, 0x000000, 0.4);
      const sprite = this.add.sprite(0, 0, 'brolis', row === 'stone' ? 0 : 6).setOrigin(48 / 112, 66 / 72);
      sprite.play(`brolis-${row}`);
      if (step === 'shade' || step === 'shade-told') sprite.setTint(0x0b1a14).setTintMode(Phaser.TintModes.FILL).setAlpha(0.85);
      node.add([shade, sprite, this.add.text(0, -66, BROTHER_NAME, { fontFamily: FONT, fontSize: '15px', color: '#F3E6C8' })
        .setOrigin(0.5, 1).setStroke('#17100c', 4)]);
      top = -86;
    } else {
      top = -158;
    }
    if (point.kind !== 'house' || step === 'left') {
      const bang = this.add.text(0, top, '!', { fontFamily: FONT, fontSize: '22px', color: '#F2BF4C' })
        .setOrigin(0.5, 1).setStroke('#17100c', 4);
      this.tweens.add({ targets: bang, y: top - 6, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      node.add(bang);
    }
    return node;
  }

  private nearestBrotherPoint(): BrotherPoint | null {
    const npc = this.nearestNpc();
    return brotherPoints(this.brother).find((point) => {
      const distance = Math.abs(point.x - this.heroX);
      return distance < 60 && sameBossSide(this.heroX, point.x) && (!npc || distance < Math.abs(npc.x - this.heroX));
    }) ?? null;
  }

  private useBrotherPoint(point: BrotherPoint): void {
    sfx('click');
    this.clearControls();
    if (point.kind === 'note') {
      this.dialogueDone = () => this.setBrother({ ...this.brother, notes: this.brother.notes + 1 });
      this.playLines(NOTE_LINES[this.brother.notes] ?? [], 'Raštelis');
    } else if (point.kind === 'brother') {
      this.dialogueDone = () => this.showBrotherChoice();
      this.playLines(FOUND_BROTHER_LINES, BROTHER_NAME);
    } else if (point.kind === 'cure') {
      const cures = [...this.brother.cures, point.x];
      this.setBrother({ ...this.brother, cures });
      this.showRewardBanner('Gijimo akmuo', [cures.length < 3 ? `${cures.length}/3` : 'Turi visus. Nešk Dulkanui.']);
    } else if (this.brother.step === 'left') {
      this.dialogueDone = () => this.setBrother({ ...this.brother, step: 'shade' });
      this.playLines(SHADE_LINES, BROTHER_NAME);
    } else if (brotherTrades(this.brother.step)) {
      this.renderBrotherShop();
      this.showPanel('brother');
    }
  }

  private showBrotherChoice(): void {
    if (!this.sheetBody) return;
    this.sheetBody.innerHTML = `<div class="pn-title-row"><h2>${BROTHER_NAME}</h2></div>
      <p class="pn-shop-note">Pasirinkimo pakeisti nebegalėsi.</p>
      <button type="button" class="pn-btn brother-choice" data-brother="cure">Gelbėti: rasti 3 gijimo akmenis</button>
      <button type="button" class="pn-btn brother-choice" data-brother="left">Leisti užmigti akmenyje</button>`;
    this.showPanel('brother');
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-brother]').forEach((button) =>
      button.addEventListener('click', () => {
        const save = button.dataset['brother'] === 'cure';
        this.closePanel();
        if (!save) {
          const statue = this.add.sprite(BROTHER_FOUND_X - this.camX, this.groundScreenY + groundAt(BROTHER_FOUND_X), 'brolis', 1)
            .setOrigin(48 / 112, 66 / 72).setDepth(8);
          this.tweens.add({ targets: statue, alpha: 0, delay: 1400, duration: 900, onComplete: () => statue.destroy() });
        }
        this.setBrother({ ...this.brother, step: save ? 'cure' : 'left' });
        this.showRewardBanner('Dulkan brolis', [save ? '3 akmenys: Shoketh, Užlieta šachta, Kristalų urvas.' : 'Borkan užmigo. Grįžk į Orutar.']);
      }));
  }

  private renderBrotherShop(): void {
    if (!this.sheetBody) return;
    const today = new Date().toDateString();
    const left = oreLeft(this.brother, today);
    const amount = Math.min(ORE_BUNDLE, left);
    const orePrice = markedPrice(ORE_PRICE * Math.max(1, amount), this.heroName, this.letters);
    const flaskPrice = markedPrice(FLASK_PRICE, this.heroName, this.letters);
    this.sheetBody.innerHTML = `<div class="pn-title-row"><h2>${BROTHER_NAME}</h2><span class="pn-count-box">${ICONS.coin} ${this.state.gold}</span></div>
      <div class="pn-selected pn-shop-row"><span class="pn-sel-icon common">${namedItemIcon('ore')}</span>
        <span class="pn-sel-text"><b>Rūda ×${amount}</b><small>${left > 0 ? `Šiandien liko ${left} · turi ${this.oreCount}` : 'Šiandien daugiau nėra'}</small></span>
        <button type="button" class="pn-btn" data-buy="ore" ${amount === 0 || this.state.gold < orePrice ? 'disabled' : ''}>${ICONS.coin} ${orePrice}</button></div>
      <div class="pn-selected pn-shop-row"><span class="pn-sel-icon rare">${namedItemIcon('elixir-red')}</span>
        <span class="pn-sel-text"><b>Akmens eliksyras</b><small>Kitoje boso kovoje 30 % mažiau žalos · turi ${this.brother.flasks}/${FLASK_MAX}</small></span>
        <button type="button" class="pn-btn" data-buy="flask" ${this.brother.flasks >= FLASK_MAX || this.state.gold < flaskPrice ? 'disabled' : ''}>${ICONS.coin} ${flaskPrice}</button></div>`;
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-buy]').forEach((button) =>
      button.addEventListener('click', () => {
        if (button.dataset['buy'] === 'ore') {
          if (amount === 0 || this.state.gold < orePrice) return;
          this.state.gold -= orePrice;
          this.oreCount += amount;
          this.brother = { ...this.brother, oreDay: today, oreBought: (this.brother.oreDay === today ? this.brother.oreBought : 0) + amount };
        } else {
          if (this.brother.flasks >= FLASK_MAX || this.state.gold < flaskPrice) return;
          this.state.gold -= flaskPrice;
          this.brother = { ...this.brother, flasks: this.brother.flasks + 1 };
        }
        sfx('coin');
        this.save(); this.renderBrotherShop(); this.refreshUi();
      }));
  }

  /** Ziveth's shop: HP elixirs for gold (same elixirCount save/inventory/use button). */
  private renderZivethPanel(): void {
    if (!this.sheetBody) return;
    const row = (count: number, price: number, label: string): string => `
      <div class="pn-selected pn-shop-row">
        <span class="pn-sel-icon common">${namedItemIcon('elixir-red')}</span>
        <span class="pn-sel-text"><b>Gyvybės eliksyras ×${count}</b>
        <small>${label}<br>Turi: ${this.elixirCount} / ${ELIXIR_MAX} · gydo 50% gyvybių</small></span>
        <button type="button" class="pn-btn" data-elixir="${count}" data-price="${price}" ${this.state.gold < price || this.elixirCount + count > ELIXIR_MAX ? 'disabled' : ''}>${ICONS.coin} ${price}</button>
      </div>`;
    const single = markedPrice(ELIXIR_PRICE, this.heroName, this.letters);
    const bundle = markedPrice(ELIXIR_BUNDLE.price, this.heroName, this.letters);
    this.sheetBody.innerHTML = `
      <div class="pn-title-row"><h2>${ICONS.heart} ${this.keeper.elixirs} krautuvėlė</h2>
        <span class="pn-count-box">${ICONS.coin} ${this.state.gold}</span></div>
      <p class="pn-shop-note">Gyvybės eliksyrai kelyje pravers. Naudok raudoną mygtuką kairėje arba Q.</p>
      ${row(1, single, 'Vienas eliksyras')}
      ${row(ELIXIR_BUNDLE.count, bundle, `Penki pigiau — sutaupai ${single * ELIXIR_BUNDLE.count - bundle} aukso`)}`;
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-elixir]').forEach((button) =>
      button.addEventListener('click', () => {
        const count = Number(button.dataset['elixir'] ?? 0);
        const price = Number(button.dataset['price'] ?? 0);
        const result = buyElixirs(this.state.gold, this.elixirCount, count, price);
        if (!result.ok) { this.toast(result.reason === 'full' ? 'Eliksyrų pilna' : 'Neužtenka aukso'); return; }
        this.state.gold = result.gold;
        this.elixirCount = result.elixirs;
        sfx('coin');
        this.toast(`Nupirkai gyvybės eliksyrą ×${count} · turi ${this.elixirCount}`);
        this.save(); this.renderZivethPanel(); this.refreshUi();
      }));
  }
  private setHtml(): string {
    const set = GEAR_SETS.kethtar;
    const worn = setPiecesWorn(this.gear, 'kethtar');
    if (!this.gear.owned.some((piece) => piece.id.startsWith('set-kethtar-'))) return '';
    return `<div class="pn-set"><b>${set.name} ${worn}/${set.pieces.length}</b>${set.bonuses.map((text, i) =>
      `<div class="pn-perk${worn >= i + 2 ? ' on' : ''}">${i + 2} dalys: ${text}</div>`).join('')}</div>`;
  }

  private renderHeroPanel(): void {
    if (!this.sheetBody) return;
    const tabs = `<div class="sh-tabs"><button type="button" data-hero-tab="gear"${this.heroTab === 'gear' ? ' class="active"' : ''}>Herojus</button><button type="button" data-hero-tab="shadows"${this.heroTab === 'shadows' ? ' class="active"' : ''}>Šešėliai</button></div>`;
    if (this.heroTab === 'shadows') {
      this.sheetBody.innerHTML = tabs;
      this.renderShadowsPanel(); this.bindHeroTabs();
      return;
    }
    const stats = heroStats(this.state.level, this.heroKind);
    const xpPct = Math.round(Math.min(1, this.state.xp / stats.xpNeeded) * 100);
    const slot = (slotId: GearSlotId): string => {
      const piece = equippedPiece(this.gear, slotId);
      const rarity = piece ? gearRarity(piece.tier) : 'empty';
      return `<button type="button" class="pn-slot ${rarity}${this.selectedSlot === slotId ? ' selected' : ''}" data-slot="${slotId}" title="${GEAR_SLOT_NAMES[slotId]}">${this.slotIcon(slotId, piece?.tier ?? 1, Boolean(piece?.name), piece?.id)}${piece && piece.upgrade > 0 ? `<span class="pn-count">+${piece.upgrade}</span>` : ''}</button>`;
    };
    const selected = equippedPiece(this.gear, this.selectedSlot);
    const inBag = this.gear.owned.filter((piece) => piece.slot === this.selectedSlot && piece.id !== selected?.id && !piece.stored)
      .sort((a, b) => b.tier - a.tier)[0];
    const detail = selected
      ? `<span class="pn-sel-icon ${gearRarity(selected.tier)}">${this.slotIcon(selected.slot, selected.tier, Boolean(selected.name), selected.id)}</span>
         <span class="pn-sel-text"><b class="${gearRarity(selected.tier)}-text">${gearPieceName(selected, this.heroKind)}${selected.upgrade > 0 ? ` +${selected.upgrade}` : ''}</b>
         <small>${RARITY_NAMES[gearRarity(selected.tier)]} · ${gearPieceText(selected)}<br>Tobulinti gali pas Dulkan iki +10</small></span>
         <button type="button" class="pn-btn" data-act="unequip">Nuimti</button>`
      : inBag
        ? `<span class="pn-sel-icon ${gearRarity(inBag.tier)}">${this.slotIcon(inBag.slot, inBag.tier, Boolean(inBag.name), inBag.id)}</span>
           <span class="pn-sel-text"><b>${gearPieceName(inBag, this.heroKind)}</b>
           <small>Krepšyje · ${gearPieceText(inBag)}${this.compareHtml(inBag)}</small></span>
           <button type="button" class="pn-btn" data-act="equip-bag" data-piece="${inBag.id}">Uždėti</button>`
        : `<span class="pn-sel-text"><b>${GEAR_SLOT_NAMES[this.selectedSlot]}: tuščia</b>
           <small>${this.selectedSlot === 'weapon' && !this.hasWeapon ? 'Užduotis: Pirmas plienas — eik pas Dulkan' : 'Nusipirk pas Dulkan kalvėje'}</small></span>`;
    this.sheetBody.innerHTML = `${tabs}
      <div class="pn-hero-head"><span class="pn-hero-name">${this.shownName() || 'Bevardis'}</span>
        <span class="pn-hero-class">${this.className()}</span>
        <span class="pn-hero-level">Lygis ${this.state.level}</span>
        <span class="pn-xpbar"><span style="width:${xpPct}%"></span></span></div>
      <div class="pn-power"><span>⚔ Kovos galia</span><b>${this.heroPower()}</b></div>
      ${this.weaponStyleHtml()}
      ${this.setHtml()}
      ${this.letters.kept ? `<p class="pn-shop-note">Liko iš Veitar: ${POWERS.find((power) => power.id === this.letters.kept)?.half ?? ''}</p>` : ''}
      ${this.letters.sold.length > 0 ? `<p class="pn-shop-note">Veitar galios: ${POWERS.filter((power) => this.letters.sold.includes(power.id)).map((power) => power.effect).join(' · ')}</p>` : ''}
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
      <p class="pn-shop-note">Patirtis ${this.state.xp}/${stats.xpNeeded} · kitas lygis: +${levelUpGains(this.heroKind).maxHp} gyvybės, +${levelUpGains(this.heroKind).damage} žala, 2 savybių taškai</p>
      <div class="pn-selected">${detail}</div>`;
    this.bindHeroTabs();
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-style]').forEach((button) =>
      button.addEventListener('click', () => {
        this.setWeaponStyle(button.dataset['style'] === 'bow');
        this.renderHeroPanel();
      }));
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
    for (const piece of this.gear.owned) {
      if (piece.stored) continue;
      const worn = this.gear.equipped[piece.slot] === piece.id;
      items.push({
        id: `gear:${piece.id}`,
        name: `${gearPieceName(piece, this.heroKind)}${piece.upgrade > 0 ? ` +${piece.upgrade}` : ''}`,
        desc: `${GEAR_SLOT_NAMES[piece.slot]} · ${RARITY_NAMES[gearRarity(piece.tier)]} · ${gearPieceText(piece)}${worn ? ' · Užsidėtas' : ''}`,
        rarity: gearRarity(piece.tier), icon: this.slotIcon(piece.slot, piece.tier, Boolean(piece.name), piece.id), count: 1,
      });
    }
    if (this.oreCount > 0) items.push({ id: 'ore', name: 'Rūda', desc: 'Dulkan tobulinimui · Paprasta', rarity: 'common', icon: namedItemIcon('ore'), count: this.oreCount });
    if (this.elixirCount > 0) items.push({ id: 'elixir', name: 'Eliksyras', desc: 'Gydo 50% gyvybių · Paprastas · 30 aukso', rarity: 'common', icon: namedItemIcon('elixir-red'), count: this.elixirCount });
    if (this.sapCount > 0) items.push({ id: 'sap', name: 'Sakai', desc: 'Gyvi sakai Lempai · Užduoties daiktas', rarity: 'common', icon: namedItemIcon('sap-jar'), count: this.sapCount });
    if ((this.questItems['key'] ?? 0) > 0) items.push({ id: 'key', name: 'Laukymės raktas', desc: 'Atrakina Orunash laukymę · Užduoties daiktas', rarity: 'rare', icon: namedItemIcon('clearing-key'), count: 1 });
    if ((this.questItems['rare'] ?? 0) > 0) items.push({ id: 'rare', name: 'Kibirkšties talismanas', desc: 'Retas daiktas iš Orunash', rarity: 'rare', icon: namedItemIcon('lamp-spark'), count: 1 });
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
          ${piece.id === MOTH_HEART_ID ? '' : `<button type="button" class="pn-btn" data-act="sell">Parduoti ${gearSellValue(piece)}</button>`}` : ''}
          ${piece && worn ? '<button type="button" class="pn-btn" data-act="unequip">Nuimti</button>' : ''}
          ${selected.id === 'elixir' ? '<button type="button" class="pn-btn" data-act="use-elixir">Naudoti</button>' : ''}`
        : '<span class="pn-sel-text"><b>Tuščia</b><small>Daiktų dar nėra</small></span>'}
        ${piece && !worn ? this.compareHtml(piece) : ''}
      </div>
      <div class="pn-bag-grid">${cells}</div>`;
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-item]').forEach((button) =>
      button.addEventListener('click', () => { this.selectedBag = button.dataset['item'] ?? ''; this.renderBagPanel(); }));
    this.sheetBody.querySelector('[data-act="use-elixir"]')?.addEventListener('click', () => { this.useElixir(); this.renderBagPanel(); });
    this.sheetBody.querySelector('[data-act="equip"]')?.addEventListener('click', () => {
      if (!piece) return;
      const beforePower = this.heroPower();
      equipGear(this.gear, piece.id);
      this.hp = Math.min(this.heroMaxHp(), this.hp + gearPieceStats(piece).maxHp);
      sfx('click');
      this.toast(`${gearPieceName(piece, this.heroKind)} · Kovos galia ${beforePower} → ${this.heroPower()}`);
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
  private stashInReach(): boolean {
    const distance = Math.abs(this.heroX - STASH_X);
    const npc = this.nearestNpc();
    return distance < STASH_REACH && (!npc || Math.abs(npc.x - this.heroX) > distance);
  }

  private buildStash(): void {
    const node = this.add.container(0, 0).setDepth(7);
    const image = this.add.image(0, 0, 'stash-closed').setOrigin(0.5, 1);
    image.setDisplaySize(Math.round(STASH_HEIGHT * image.width / image.height), STASH_HEIGHT);
    const label = this.add.text(0, -STASH_HEIGHT - 6, 'Skrynia', { fontFamily: FONT, fontSize: '14px', color: '#F2BF4C' })
      .setOrigin(0.5, 1).setStroke('#17100c', 4);
    if (!this.textures.exists(STASH_GLOW_KEY)) {
      const texture = this.textures.createCanvas(STASH_GLOW_KEY, 128, 128);
      if (texture) {
        const gradient = texture.context.createRadialGradient(64, 64, 4, 64, 64, 64);
        gradient.addColorStop(0, 'rgba(255, 214, 120, 0.95)');
        gradient.addColorStop(0.45, 'rgba(242, 170, 70, 0.45)');
        gradient.addColorStop(1, 'rgba(242, 170, 70, 0)');
        texture.context.fillStyle = gradient;
        texture.context.fillRect(0, 0, 128, 128);
        texture.refresh();
      }
    }
    const glow = this.add.image(0, -STASH_HEIGHT / 2, STASH_GLOW_KEY).setDisplaySize(112, 92).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.75);
    this.tweens.add({ targets: glow, alpha: 0.45, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    node.add([glow, image, label]);
    this.stash = { node, image };
  }

  private positionStash(width: number): void {
    if (!this.stash) return;
    const open = this.panelTab === 'stash' && this.sheet?.classList.contains('hidden') === false;
    this.stash.image.setTexture(open ? 'stash-open' : 'stash-closed');
    this.stash.node.setPosition(STASH_X - this.camX, this.groundScreenY + groundAt(STASH_X));
    this.stash.node.setVisible(!bossLocationAtX(this.heroX) && Math.abs(STASH_X - this.heroX) < width);
  }

  private renderStashPanel(): void {
    if (!this.sheetBody) return;
    const row = (piece: GearPiece, action: 'store' | 'take'): string => `<div class="pn-selected pn-shop-row">
      <span class="pn-sel-icon ${gearRarity(piece.tier)}">${this.slotIcon(piece.slot, piece.tier, Boolean(piece.name), piece.id)}</span>
      <span class="pn-sel-text"><b>${gearPieceName(piece, this.heroKind)}${piece.upgrade > 0 ? ` +${piece.upgrade}` : ''}</b><small>${GEAR_SLOT_NAMES[piece.slot]} · ${gearPieceText(piece)}</small></span>
      <button type="button" class="pn-btn" data-${action}="${piece.id}">${action === 'store' ? 'Įdėti' : 'Pasiimti'}</button></div>`;
    const stored = storedPieces(this.gear);
    const carried = this.gear.owned.filter((piece) => !piece.stored && this.gear.equipped[piece.slot] !== piece.id);
    this.sheetBody.innerHTML = `
      <div class="pn-title-row"><h2>${ICONS.bag} Skrynia</h2><span class="pn-count-box">${stored.length}/${STASH_CAPACITY}</span></div>
      ${stored.map((piece) => row(piece, 'take')).join('') || '<p class="pn-shop-note">Skrynia tuščia.</p>'}
      <h2 class="pn-shop-head">Krepšyje</h2>
      ${carried.map((piece) => row(piece, 'store')).join('') || '<p class="pn-shop-note">Nėra ką įdėti. Užsidėti daiktai pirma turi būti nuimti.</p>'}`;
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-store]').forEach((button) =>
      button.addEventListener('click', () => {
        if (!storeGear(this.gear, button.dataset['store'] ?? '')) { this.toast('Skrynia pilna'); return; }
        sfx('click'); this.save(); this.renderStashPanel(); this.refreshUi();
      }));
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-take]').forEach((button) =>
      button.addEventListener('click', () => {
        if (this.bagItems().length >= BAG_CAPACITY) { this.toast('Krepšys pilnas'); return; }
        if (!takeGear(this.gear, button.dataset['take'] ?? '')) return;
        sfx('click'); this.save(); this.renderStashPanel(); this.refreshUi();
      }));
  }

  private renderTalentsPanel(): void {
    if (!this.sheetBody) return;
    const free = freeStatPoints(this.stats, this.state.level);
    const atFire = this.nearestCampfire() !== null;
    const spent = STATS.some((stat) => this.stats[stat.id] > 0);
    const rows = STATS.map((stat) => `<div class="pn-selected"><span class="pn-sel-text pn-stat-text"><b>${stat.name} ${this.stats[stat.id]}</b><small>${stat.desc}</small></span>
      <button type="button" class="pn-btn" data-stat="${stat.id}" ${free > 0 ? '' : 'disabled'}>+1</button></div>`).join('');
    this.sheetBody.innerHTML = `
      <div class="pn-title-row"><h2>${ICONS.star} Savybės</h2><span class="pn-count-box">${ICONS.star} ${free}</span></div>
      ${rows}
      <button type="button" class="pn-btn pn-respec" data-act="respec" ${atFire && spent ? '' : 'disabled'}>Perskirstyti${atFire ? '' : ' (prie laužo)'}</button>`;
    this.sheetBody.querySelectorAll<HTMLButtonElement>('[data-stat]').forEach((button) =>
      button.addEventListener('click', () => {
        const stat = STATS.find((entry) => entry.id === button.dataset['stat']);
        const beforeMax = this.heroMaxHp();
        if (!stat || !addStatPoint(this.stats, stat.id, this.state.level)) return;
        this.hp += Math.max(0, this.heroMaxHp() - beforeMax);
        this.save();
        sfx('levelup');
        this.renderTalentsPanel(); this.refreshUi();
      }));
    this.sheetBody.querySelector('[data-act="respec"]')?.addEventListener('click', () => {
      this.stats = emptyStats();
      this.hp = Math.min(this.hp, this.heroMaxHp());
      this.save();
      sfx('click');
      this.renderTalentsPanel(); this.refreshUi();
    });
  }

  private renderMonstersPanel(): void {
    if (!this.sheetBody) return;
    const bonus = Math.floor(this.state.kills / 100);
    const rows = (Object.keys(ENEMIES) as EnemyKind[]).map((kind) => {
      const kills = this.codex.killsByKind[kind] ?? 0;
      const known = this.codex.seen.includes(kind) || kills > 0;
      const main = isMainBoss(kind);
      const tier = [500, 1000, 1500].find((value) => !this.codex.globalClaimed.includes(`${kind}:${value}`)) ?? 1500;
      const portrait = codexPortrait(kind);
      const avatar = known
        ? `<span class="pn-monster-portrait" style="background-image:url('${portrait.file}');background-size:${portrait.sheetW}px auto;background-position:${portrait.posX}px ${portrait.posY}px"></span>`
        : '<span class="pn-monster-portrait unknown">?</span>';
      return `<div class="pn-monster-row">
        ${avatar}
        <span class="pn-sel-text"><b>${known ? ENEMIES[kind].name : '???'}</b><small>${!known ? 'Dar nesutiktas' : kind === 'morvena' ? 'Slaptas bosas' : main ? (kills > 0 ? 'Pagrindinis bosas · nugalėtas, liko kapas' : 'Pagrindinis bosas · kovojama vieną kartą') : `Globali užduotis: ${kills}/${tier}`}</small></span>
        <span class="pn-monster-count">${known ? (main ? `${Math.min(kills, 1)} / 1` : `${kills} / ${tier}`) : (main ? '? / 1' : '? / 500')}</span>
      </div>`;
    }).join('');
    this.sheetBody.innerHTML = `
      <div class="pn-title-row"><h2>${ICONS.book} Monstrai</h2><span class="pn-count-box">${ICONS.star} +${bonus} %</span></div>
      <p>Viso nugalėta: ${this.state.kills}. Globalios užduotys: 500 / 1000 / 1500 (pagrindiniams bosams — ne, jie nugalimi vieną kartą).</p>${rows}`;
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
    this.caveRoof?.setDisplaySize(4000, Math.max(0, this.groundScreenY + 6 - Math.max(300, this.groundScreenY - 92)));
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
        const top = Math.round(bandTop + (bandHeight * i) / strips);
        haze.fillRect(0, top, width, Math.round(bandTop + (bandHeight * (i + 1)) / strips) - top);
      }
    }
    this.positionWorld();
  };

  private save(): void {
    // Same keys/values as before; writeSaveEntries keeps a quota/private-mode
    // failure on one key from crashing the game or skipping the rest.
    writeSaveEntries(window.localStorage, [
      [SAVE_KEY, JSON.stringify(this.state)],
      [`${SAVE_KEY}-ore`, String(this.oreCount)],
      [`${SAVE_KEY}-brother`, JSON.stringify(this.brother)],
      [`${SAVE_KEY}-quest`, String(this.questStage)],
      [`${SAVE_KEY}-qkills`, String(this.questProgress)],
      [`${SAVE_KEY}-qprogress`, String(this.questProgress)],
      [`${SAVE_KEY}-qv`, String(QUEST_SAVE_VERSION)],
      [`${SAVE_KEY}-qclaimed`, JSON.stringify(this.claimedQuests)],
      [`${SAVE_KEY}-qpending`, JSON.stringify(this.pendingClaims)],
      [`${SAVE_KEY}-has-weapon`, this.hasWeapon ? '1' : '0'],
      [`${SAVE_KEY}-qitems`, JSON.stringify({ elixir: this.elixirCount, waiting: this.waitingItems, sap: this.sapCount, extra: this.questItems, houses: this.inspectedHouses, lanterns: this.foundLanterns, done: this.doneInteracts })],
      [`${SAVE_KEY}-gear`, JSON.stringify(this.gear)],
      [`${SAVE_KEY}-bosses`, JSON.stringify(this.defeatedBosses)],
      ...(this.umbrakhFate === null ? [] : [[`${SAVE_KEY}-umbrakh`, this.umbrakhFate] as [string, string]]),
      [`${SAVE_KEY}-stats`, JSON.stringify(this.stats)], [`${SAVE_KEY}-path`, this.path ?? ''],
      [`${SAVE_KEY}-trophies`, JSON.stringify(this.trophies)],
      [`${SAVE_KEY}-set-misses`, String(this.setMisses)],
      [`${SAVE_KEY}-boss-rewards`, JSON.stringify(this.claimedBossRewards)],
      [`${SAVE_KEY}-reached`, JSON.stringify(this.reachedLocations)],
      [`${SAVE_KEY}-secrets`, JSON.stringify(this.visitedSecrets)],
      [`${SAVE_KEY}-codex`, JSON.stringify(this.codex)],
      [`${SAVE_KEY}-hero-name`, this.heroName],
      [`${SAVE_KEY}-letters`, JSON.stringify(this.letters)],
      [`${SAVE_KEY}-veitar`, this.veitarStep],
      [`${SAVE_KEY}-veitar-seen`, this.sightingSeen ? '1' : '0'],
      [`${SAVE_KEY}-shadows`, JSON.stringify(this.shadows)],
      [`${SAVE_KEY}-lost`, JSON.stringify(this.lostGold)],
      [`${SAVE_KEY}-shadow-heard`, this.shadowHeard ? '1' : '0'],
    ]);
  }

  private toast(message: string): void {
    if (!this.toastNode) return;
    this.toastNode.textContent = message;
    this.toastNode.classList.add('visible');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastNode?.classList.remove('visible'), 2200);
  }

  // Big centre banner so a reward can never be missed or silently lost.
  private showRewardBanner(title: string, lines: readonly string[], ms = 3200): void {
    if (!this.rewardNode) return;
    this.rewardNode.innerHTML = `<b>${title}</b>${lines.map((line) => `<span>${line}</span>`).join('')}`;
    this.rewardNode.classList.remove('hidden');
    window.clearTimeout(this.rewardTimer);
    this.rewardTimer = window.setTimeout(() => this.rewardNode?.classList.add('hidden'), ms);
  }

  private questLabel(): string {
    const top = questQueue(this.questStage, this.questProgress, this.pendingClaims)[0];
    if (this.awaitingName() && top?.status !== 'completed') return 'Atsakyk Taroth, kas tu';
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

  private nameless(): boolean {
    return letterCost(this.heroName, this.letters).nameless;
  }

  private welcomeReturned(): void {
    if (!this.toastNode) return;
    const given = acceptReturnQuests(this.codex, this.questStage);
    if (!given.length) return;
    this.toast(given.map((q) => `${q.giver} grįžo. Nauja užduotis: ${q.title}`).join(' · '));
    this.save();
  }

  private refreshUi(): void {
    this.welcomeReturned();
    paintHero(this, this.nameless(), this.path === null);
    document.body.classList.toggle('shadow-hero', this.path === null);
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
    const target = this.awaitingName() ? 'Taroth' : quest?.event === 'talk' ? quest.target : '';
    for (const npc of this.npcs) npc.bang.setVisible(npc.name === target || (npc.name === 'Orume' && this.veitarStep === 'tablet') || (npc.name === 'Dulkan' && this.dulkanHasBrotherNews()) || (npc.name === 'Taroth' && this.veitarStep === 'beaten'));
    this.refreshInteractVisibility();
    this.autoBtn?.classList.toggle('active', this.auto);
    this.skillBtns.forEach((button, index) => {
      button.classList.toggle('locked', !skillUnlocked(this.heroKind, index, this.state.level));
    });
  }

  /** Quest objects: visible only while their quest is the active one
   *  (finished ones stay only with an 'after' sprite). Re-evaluated every
   *  frame from positionWorld, so a quest change by any path (claim,
   *  dialogue, kill, load repair) can never leave active quest objects
   *  hidden until some unrelated UI refresh. */
  private refreshInteractVisibility(): void {
    const quest = QUESTS[this.questStage];
    for (const point of this.interacts) {
      if (point.done && point.respawnAt !== undefined && this.time.now >= point.respawnAt) {
        point.done = false; point.respawnAt = undefined; point.node.setAlpha(1);
      }
      const active = !point.done && quest !== undefined
        && interactVisible(point.target, false, quest.target, quest.event);
      const fading = point.fadeUntil !== undefined && this.time.now < point.fadeUntil;
      point.node.setVisible(fading || interactVisible(point.target, point.done, quest?.target, quest?.event));
      point.bang.setVisible(active);
      const def = INTERACT_SPRITES[point.target];
      if (point.img && def) {
        const name = point.target === 'sklende' && !point.done && point.x % 1200 === 0 ? 'sluice-wheel' : point.done ? def.after : def.before;
        if (name && point.img.texture.key !== interactiveKey(name)) {
          point.img.setTexture(interactiveKey(name));
          // Re-apply the sensible display height for the new sprite so a
          // texture swap can never inherit a raw native-size scale.
          if (def.height > 0) point.img.setDisplaySize(Math.round(def.height * point.img.width / Math.max(1, point.img.height)), def.height);
        }
        point.img.setVisible(fading || !(point.done && !def.after));
      }
    }
  }

  private npcHere(npc: Npc): boolean {
    if (npc.name === 'Veitar' && (this.veitarStep === 'beaten' || this.veitarStep === 'truth' || this.veitarStep === 'silent')) return false;
    if (npc.name === 'Umbrakh' && this.umbrakhFate !== 'stayed') return false;
    return npcPresent(npc, this.questStage) && !(npc.untilStage === VEIKAI_STAGE && npc.fromStage === CHAPTER_TWO_STAGE && this.awaitingName());
  }
  private npcNamed(name: string): Npc | null {
    return this.npcs.filter((npc) => npc.name === name && this.npcHere(npc))
      .sort((a, b) => Math.abs(a.x - this.heroX) - Math.abs(b.x - this.heroX))[0] ?? null;
  }
  private nearestNpc(): Npc | null {
    return nearestTalkNpc(this.npcs.filter((npc) => this.npcHere(npc) && sameBossSide(this.heroX, npc.x)), this.heroX);
  }
  private nearestOre(): Ore | null {
    return this.ores.find((ore) => ore.hp > 0 && Math.abs(ore.x - this.heroX) < 62 && sameBossSide(this.heroX, ore.x)) ?? null;
  }
  private nearestEnemy(range: number, maxHeight = 110): Enemy | null {
    let best: Enemy | null = null;
    for (const enemy of this.enemies) {
      if (!this.isFoe(enemy, range) || (this.auto && this.isCalmRare(enemy))) continue;
      if (Math.abs(this.floorOf(enemy) - this.heroY) > maxHeight) continue;
      const dist = Math.abs(enemy.x - this.heroX);
      if (dist <= range && (!best || dist < Math.abs(best.x - this.heroX))) best = enemy;
    }
    return best;
  }

  private vanishInteract(point: InteractPoint): void {
    point.fadeUntil = this.time.now + 1000;
    const y = groundAt(point.x) - (INTERACT_SPRITES[point.target]?.height ?? 40) / 2;
    this.fx.play('spark', point.x, y, { tint: 0xf2bf4c, scale: 1.4 });
    this.fx.shards(point.x, y, [0xf2bf4c, 0xfff3c8, 0xa98547], 14, 46, 520);
    this.tweens.add({ targets: point.node, alpha: 0, delay: 450, duration: 520, ease: 'Quad.easeIn' });
  }

  private nearestInteract(): InteractPoint | null {
    const quest = QUESTS[this.questStage];
    if (!quest || (quest.event !== 'interact' && !(quest.event === 'collect' && quest.target === 'sakai'))) return null;
    return this.interacts.find((point) => !point.done && point.target === quest.target
      && Math.abs(point.x - this.heroX) < 95 && sameBossSide(this.heroX, point.x)) ?? null;
  }
  private contextKind(): 'talk' | 'mine' | 'attack' | 'interact' {
    // Inside a boss location the button is attack — never a talk/mine icon
    // borrowed from the world outside. Exceptions: grave weapon, ending.
    if (this.inSky() || (this.bossArena && this.parried?.alive)) return 'attack';
    if (bossLocationAtX(this.heroX)) {
      return this.shadowInReach() || this.nearestGraveReward()
        ? 'interact' : 'attack';
    }
    const enemy = this.nearestEnemy(1000);
    const enemyDist = enemy ? Math.abs(enemy.x - this.heroX) : null;
    const threatened = enemyDist !== null && enemyDist < 130;
    const npc = this.nearestNpc();
    const campfire = this.nearestCampfire();
    const npcCloser = npc !== null && campfire !== null
      && (npc.bang.visible || Math.abs(npc.x - this.heroX) <= Math.abs((campfire.campfireX ?? campfire.spawnX) - this.heroX));
    if (!threatened && (this.nearestBrotherPoint() || this.stashInReach())) return 'interact';
    if (!threatened && (this.shadowInReach() || this.nearestGraveReward() || (campfire && !npcCloser) || this.nearestSecret() || (this.nearestGate() && !npc))) return 'interact';
    if (this.nearestInteract() && (enemyDist === null || enemyDist > this.attackRange())) return 'interact';
    return resolveContextAction(
      this.nearestNpc() !== null,
      this.nearestOre() !== null,
      enemyDist,
      this.attackRange(),
    );
  }

  private jump(): void {
    if (this.transitioning || this.finisher || this.animMachine.state === 'death') return;
    if (this.time.now < this.skillCastUntil || this.time.now < this.mineUntil) return;
    if (this.grounded) this.airJumps = AIR_JUMPS;
    else if (this.airJumps > 0) {
      this.airJumps -= 1;
      this.flipUntil = this.time.now + DOUBLE_JUMP_FLIP_MS;
      this.fx.play('smoke', this.heroX, this.heroY + 4, { scale: 0.7, tint: 0xcbb8ff });
    } else return;
    this.vy = -640;
    this.grounded = false;
    sfx('dodge');
  }

  private get aiming(): boolean {
    return this.charge.source !== null && this.time.now >= this.attackAt && this.animMachine.state !== 'death'
      && (!this.sheet || this.sheet.classList.contains('hidden'));
  }

  private get holdRange(): number {
    return this.heroKind === 'assassin' ? BACKSTAB_RANGE : this.attackRange();
  }

  private showAim(): void {
    const held = performance.now() - this.charge.startedAt;
    const ready = held >= HOLD_MS[this.heroKind];
    const key = ready ? `${this.heroKind}-ready` : `${this.heroKind}-draw`;
    if (this.heroSprite.anims.currentAnim?.key !== key) {
      this.heroSprite.play(key, true);
      const { x, y, colors } = this.heroKind === 'mage' ? { x: 40, y: 44, colors: [0x7fdcff, 0xeaf8ff] }
        : this.heroKind === 'assassin' ? { x: 18, y: 26, colors: [SHADOW_VIOLET, 0xff5a7a] } : { x: 34, y: 33, colors: [0xf2bf4c, 0xfff3c8] };
      if (ready) {
        this.fx.play('spark', this.heroX + x * this.facing, this.heroY - y, { tint: colors[0] ?? 0xffffff });
        sfx('click');
      } else if (this.heroKind !== 'archer') this.fx.gather(this.heroX + x * this.facing, this.heroY - y, colors, HOLD_MS[this.heroKind] - held);
    }
    const enemy = this.nearestEnemy(this.holdRange);
    if (enemy) this.facing = enemy.x >= this.heroX ? 1 : -1;
  }

  private get heroAlpha(): number {
    if (this.time.now < this.dodgeUntil) return 0.55;
    if (this.heroKind !== 'assassin' || !this.aiming || !this.grounded) return 1;
    const held = performance.now() - this.charge.startedAt;
    return held >= HOLD_MS.assassin ? 0.42 + Math.sin(this.time.now / 90) * 0.08 : 0.72;
  }

  private releaseAttack(heldMs: number): void {
    if (this.heroKind === 'archer') { this.contextAction(heldMs); return; }
    if (heldMs < HOLD_MS[this.heroKind] || this.time.now < this.attackAt || this.time.now < this.skillCastUntil) return;
    if (this.transitioning || !this.grounded || this.animMachine.state === 'death' || (this.sheet && !this.sheet.classList.contains('hidden'))) return;
    const enemy = this.nearestEnemy(this.holdRange);
    if (!enemy) { this.contextAction(); return; }
    this.attackAt = this.time.now + Math.round(620 * (1 - this.effects().attackSpeedPct));
    this.facing = enemy.x >= this.heroX ? 1 : -1;
    if (this.heroKind === 'mage') this.castOrb(enemy);
    else this.backstab(enemy);
  }

  private castOrb(enemy: Enemy): void {
    const now = this.time.now;
    requestAnim(this.animMachine, { state: 'attack', until: now + 420 }, now);
    this.heroSprite.play({ key: 'mage-attack', startFrame: 3 }, false);
    this.heroLunge(-6, 90);
    sfx('fire');
    const crit = Math.random() < this.heroCritChance();
    const amount = this.heroDamage() * (crit ? 1.7 + this.effects().critDamagePct : 1);
    const from = { x: this.heroX + 40 * this.facing, y: this.heroY - 44 };
    this.fx.fly('bolt', from, () => this.bodyOf(enemy), {
      durationMs: Math.max(240, Math.abs(enemy.x - from.x) * 2.1), arc: 10, scale: 2.2, trail: [0x6fd8ff, 0xeaf8ff], trailEveryMs: 14,
    }, (at) => {
      this.fx.play('boltpop', at.x, at.y, { scale: 2.4 });
      this.fx.shards(at.x, at.y, [0x7fdcff, 0x3a7ab8, 0xeaf8ff], 18, ORB_RADIUS * 0.8, 420);
      this.cameras.main.shake(110, 0.004);
      sfx('hit');
      this.hitstop(true);
      for (const { target } of explosionHits(at.x, ORB_RADIUS, enemy, this.foes(), 99)) this.damageEnemy(target, orbDamage(amount, target === enemy), crit);
    });
  }

  private backstab(enemy: Enemy): void {
    const now = this.time.now;
    const startX = this.heroX;
    const landing = backstabX(startX, enemy.x, enemy.behaviour === 'boss' ? 74 : 46, (x) => this.safeLandingX(startX, x));
    this.vanishUntil = now + BACKSTAB_VANISH_MS;
    this.invulnUntil = Math.max(this.invulnUntil, now + BACKSTAB_VANISH_MS + 90);
    this.fx.play('smoke', startX, this.heroY + 4, { tint: SHADOW_VIOLET });
    sfx('dodge');
    requestAnim(this.animMachine, { state: 'attack', until: now + 480 }, now);
    this.time.delayedCall(BACKSTAB_VANISH_MS, () => {
      if (this.heroDown) return;
      this.heroX = enemy.perch ? Phaser.Math.Clamp(landing, enemy.perch.x - enemy.perch.width / 2 + 10, enemy.perch.x + enemy.perch.width / 2 - 10) : landing;
      this.heroY = enemy.perch ? enemy.perch.y : groundAt(landing); this.vy = 0; this.grounded = true;
      this.facing = enemy.x >= landing ? 1 : -1;
      this.fx.play('smoke', landing, this.heroY + 4, { tint: SHADOW_VIOLET, behind: true });
      this.heroSprite.play('assassin-strike', false);
      this.heroSprite.setFlipX(this.facing < 0);
      this.heroLunge(12, 90);
      this.time.delayedCall(70, () => {
        if (this.heroDown || !this.isFoe(enemy, BACKSTAB_RANGE)) return;
        const at = this.bodyOf(enemy);
        this.fx.play('slash', at.x, at.y, { facing: this.facing, scale: 1.4 });
        this.fx.shards(at.x, at.y, [0xff5a6a, 0x8a1f2b, SHADOW_VIOLET], 16, 52, 420);
        sfx('hit');
        this.hitstop(true);
        this.damageEnemy(enemy, Math.round(this.heroDamage() * (BACKSTAB_MULTIPLIER + this.effects().critDamagePct)), true);
      });
    });
  }

  private safeLandingX(startX: number, wanted: number): number {
    const { fromX, toX } = locationAt(startX);
    let landing = Phaser.Math.Clamp(wanted, fromX + 40, toX - 40);
    if (this.bossArena) {
      const arena = BOSS_LOCATIONS.find((gate) => gate.kind === this.bossArena?.kind);
      return arena ? clampArenaHeroX(arena, landing) : landing;
    }
    for (const gate of BOSS_LOCATIONS) {
      if (startX < bossTriggerX(gate) && landing >= bossTriggerX(gate)) landing = bossTriggerX(gate) - 4;
      if (startX > gate.arenaToX && landing <= gate.arenaToX) landing = gate.arenaToX + 4;
    }
    return landing;
  }

  private swing(drawnMs = 0, combo = 0): void {
    if (this.animMachine.state === 'hurt') this.animMachine.until = 0;
    requestAnim(this.animMachine, { state: 'attack', until: this.time.now + (this.heroKind !== 'archer' ? this.heroKind === 'assassin' ? COMBO_SWING_LOCK_MS[combo] ?? 375 : 375 - Math.min(BOW_DRAW_MS, drawnMs) * 0.5 : drawnMs < BOW_TAP_MS ? BOW_SHOT_LOCK_MS : BOW_LOOSE_LOCK_MS) }, this.time.now);
    if (this.heroKind === 'archer' && drawnMs >= ARCHER_CHARGE_MS) this.releaseBow();
    else if (this.heroKind === 'archer') { this.heroSprite.play(drawnMs < BOW_TAP_MS ? 'archer-attack' : 'archer-loose', false); this.heroLunge(-4); }
    else if (this.heroKind === 'assassin') this.heroSprite.play({ key: COMBO_SWING_ANIMS[combo] ?? 'assassin-attack', startFrame: 0 }, false);
    else this.heroSprite.play({ key: `${this.heroKind}-attack`, startFrame: Math.min(3, Math.floor(drawnMs / 62.5)) }, false);
    this.heroSprite.setFlipX(this.facing < 0);
    if (this.heroKind === 'assassin') this.heroLunge(combo === 2 ? 22 : 6, combo === 2 ? 180 : 60);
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
    const lift = enemy === this.morvenaEnemy ? this.morvena?.altitude ?? 0 : 0;
    return this.floorOf(enemy) + hover - lift - Math.max(14, enemy.height * 0.5);
  }
  private bodyOf(enemy: Enemy): FxPoint { return { x: enemy.x, y: this.bodyY(enemy) }; }

  private attackRange(): number {
    return (this.heroKind === 'assassin' ? 86 : 300) + this.effects().rangeBonus;
  }
  // One targeting rule everywhere (manual, Auto, skills, delayed
  // projectiles, damage): same sub-location, on screen, in range.
  // No shooting into the next location before entering it, and no
  // off-screen shots just because weapon range exceeds the phone screen.
  private isFoe(enemy: Enemy, range?: number): boolean {
    if (enemy === this.morvenaEnemy && !this.morvena?.hittable) return false;
    if (!sameLevel(this.platforms, this.heroX, this.heroY, this.grounded, enemy.perch)) return false;
    const gate = BOSS_LOCATIONS.find((entry) => entry.kind === enemy.kind);
    // Ordinary mobs are never targets inside/behind a boss location, and
    // never targets of a hero inside one (no invisible hits either way).
    if (!gate && (bossLocationAtX(enemy.x) || bossLocationAtX(this.heroX))) return false;
    return heroCanTargetEnemy({
      alive: enemy.alive,
      // A boss is a target ONLY inside its own arena, after its intro:
      // no shooting an invisible boss standing in the world before the
      // trigger, and no hits during the loading/intro animation.
      gateUnlocked: !gate || (this.bossArena?.kind === gate.kind
        && this.time.now >= this.bossIntroUntil
        && bossLocationStatus(gate, this.progress()).unlocked),
      transitioning: this.transitioning,
      heroX: this.heroX, enemyX: enemy.x, enemyHomeX: enemy.homeX,
      camX: (() => { const g = this.bossArena ? BOSS_LOCATIONS.find((entry) => entry.kind === this.bossArena?.kind) : undefined;
        return g ? arenaCameraX(g, this.heroX, this.scale.width, this.camLead)
          : cameraXForLocation(this.heroX, this.scale.width, this.camLead); })(),
      viewportWidth: this.scale.width,
      enemyHalfWidth: Math.min(48, enemy.height * 0.35),
      range,
    });
  }
  private foes(maxHeight = 110): Enemy[] {
    return this.enemies.filter((enemy) => this.isFoe(enemy) && Math.abs(this.floorOf(enemy) - this.heroY) < maxHeight);
  }

  private useElixir(): void {
    if (this.hp <= 0) return; // no elixir (manual or Auto) wasted while awaiting respawn
    if (this.elixirCount <= 0) { this.toast('Neturi eliksyro — nusipirk mieste'); return; }
    if (this.hp >= this.heroMaxHp()) { this.toast('Gyvybės pilnos'); return; }
    this.elixirCount -= 1;
    const heal = Math.round(this.heroMaxHp() * 0.5 * (1 + this.effects().elixirBonusPct));
    this.hp = Math.min(this.heroMaxHp(), this.hp + heal);
    this.floating(this.heroX, this.heroY - 96, `+${heal}`, '#7dffb0', 26, 900);
    sfx('levelup');
    this.save(); this.refreshUi();
  }

  private pressAttack(source: ChargeSource): boolean {
    if (this.bossFight() && this.time.now < this.shieldUntil) { this.parry(); return false; }
    if (this.charge.source !== null) return false;
    if (this.contextKind() !== 'attack' || (this.sheet && !this.sheet.classList.contains('hidden'))) {
      this.contextAction();
      return false;
    }
    if (this.heroKind !== 'archer') {
      this.contextAction();
      this.charge = beginCharge(this.charge, source, performance.now());
      return true;
    }
    this.charge = beginCharge(this.charge, source, performance.now());
    return true;
  }

  private contextAction(heldMs = 0): void {
    if (this.transitioning || this.animMachine.state === 'death') return;
    if (this.sheet && !this.sheet.classList.contains('hidden')) return;
    if (this.finisher) return;
    if (this.parried && this.bossArena && this.parried.alive) { this.startFinisher(this.parried); return; }
    if (this.time.now < this.swallowedUntil) { this.swallowedUntil = 0; this.heroSlowUntil = 0; }
    const kind = this.contextKind();
    if (kind === 'interact' && this.shadowInReach()) { this.takeShadow(); return; }
    if (kind === 'interact' && this.stashInReach()) { this.renderStashPanel(); this.showPanel('stash'); sfx('click'); return; }
    const brotherPoint = kind === 'interact' ? this.nearestBrotherPoint() : null;
    if (brotherPoint) { this.useBrotherPoint(brotherPoint); return; }
    const questPoint = kind === 'interact' ? this.nearestInteract() : null;
    const graveKind = !questPoint && kind === 'interact' ? this.nearestGraveReward() : null;
    if (graveKind) {
      const reward = grantBossReward(this.gear, this.claimedBossRewards, graveKind,
        this.heroKind, this.bagItems().length >= BAG_CAPACITY);
      if (reward.type === 'unique') {
        this.showRewardBanner('Boso ginklas!', [reward.name,
          `${gearStatsText(gearPieceStats(reward.piece))} · paimtas nuo ${ENEMIES[graveKind].name} kapo`]);
        sfx('levelup'); this.save(); this.refreshUi();
      } else this.toast('Krepšys pilnas — atlaisvink vietą ir paimk ginklą nuo kapo');
      return;
    }
    // Walking onward is the way to the next location; the stone tablet is
    // only a landmark. Fast travel lives in the Žemėlapis button.
    const campfire = questPoint || kind !== 'interact' ? null : this.nearestCampfire();
    if (campfire) {
      this.restAtCampfire(campfire);
      return;
    }
    const entrance = questPoint || kind !== 'interact' ? null : this.nearestGate();
    if (entrance) { this.enterBossArena(entrance.gate, entrance.side); return; }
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
      this.vanishInteract(point);
      if (point.target === 'sakai') {
        point.respawnAt = this.time.now + 45000; // regrows, not saved as done
        this.sapCount += 1;
        this.showRewardBanner('Gyvi sakai', [`Sakai ${Math.min(this.sapCount, 5)}/5 — pravers Lempai`]);
        this.applyQuestEvent('collect', 'sakai', this.sapCount);
        this.refreshUi();
        return;
      }
      if (point.target === 'namas') this.inspectedHouses.push(point.x);
      if (point.target === 'žibintas') this.foundLanterns.push(point.x);
      this.doneInteracts.push(`${point.target}:${point.x}`);
      if (point.target === 'fakelas') this.hp = this.heroMaxHp();
      if (point.target === 'prisiminimas') {
        const found = this.doneInteracts.filter((done) => done.startsWith('prisiminimas:')).length;
        this.dialogueDone = null;
        this.playLines(memoryScene(found), 'Prisiminimas');
        this.showMemoryArt(memoryArtPath(found));
      }
      else this.showRewardBanner(point.target === 'namas' ? 'Tuščias namas' : point.target === 'žibintas' ? 'Medkirčio žibintas' : point.target === 'kriaukle' ? 'Kriauklė' : point.target, [point.line]);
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
        if (npc.name === 'Taroth' && this.awaitingName()) { this.openChapterEnd(); return; }
        if (npc.name === 'Dulkan' && this.questStage === 1) this.applyQuestEvent('talk', npc.name);
        if (npc.name === 'Dulkan' && this.questStage === 2) {
          this.grantItem('weapon');
          this.toast(`Gavai ginklą: ${this.weaponName()}`);
        }
        this.applyQuestEvent('talk', npc.name);
        if (npc.name === 'Dulkan' || npc.name === 'Duloru') { this.keeper.smith = npc.name; this.openForgeTier(); this.renderSmithPanel(); this.showPanel('smith'); }
        if (npc.name === 'Ziveth' || npc.name === 'Umilka') { this.keeper.elixirs = npc.name; this.renderZivethPanel(); this.showPanel('ziveth'); }
        if (npc.name === 'Neira' && this.hp < this.heroMaxHp()) {
          this.hp = this.heroMaxHp();
          this.showRewardBanner('Neira užeiga', ['Karšta sriuba ir sausa lova.', 'Gyvybės atstatytos']);
          sfx('levelup'); this.save(); this.refreshUi();
        }
        if (npc.name === 'Bendravardis' && npc.untilStage === VEIKAI_STAGE) this.sailToVeikai();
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
    this.swing(heldMs, nextComboStep(this.comboStep, this.comboAt, now));
    sfx(this.heroKind === 'mage' ? 'fire' : 'swing');
    const enemy = this.nearestEnemy(this.attackRange());
    if (enemy) {
      this.facing = enemy.x >= this.heroX ? 1 : -1;
      const fx = this.effects();
      const crit = Math.random() < this.heroCritChance();
      let amount = Math.round(this.heroDamage() * (crit ? 1.7 + fx.critDamagePct : 1));
      if (this.heroKind === 'archer') {
        this.comboStep = nextComboStep(this.comboStep, this.comboAt, now);
        this.comboAt = now;
        this.shootArrow(enemy, Math.round(amount * chargedShotMultiplier(heldMs)), crit || heldMs >= ARCHER_CHARGE_MS, heldMs);
      }
      else if (this.heroKind === 'mage') this.castSpell(enemy, amount, crit);
      else {
        // Assassin: three-stab combo, third hit 150%.
        this.comboStep = nextComboStep(this.comboStep, this.comboAt, now);
        this.comboAt = now;
        amount = Math.round(amount * assassinComboMultiplier(this.comboStep));
        const step = this.comboStep;
        this.time.delayedCall(140, () => {
          if (!this.isFoe(enemy, this.attackRange() + 24)) return;
          const at = this.bodyOf(enemy);
          const glow = this.daggerColor();
          this.fx.play('slash', at.x, at.y, { facing: this.facing, scale: step === 2 ? 1.25 : 0.75, tint: this.nameless() ? NAMELESS_SLASH_TINT : glow });
          this.fx.play('spark', at.x, at.y, { tint: glow });
          sfx('hit');
          this.hitstop(step === 2);
          this.damageEnemy(enemy, amount, crit || step === 2);
          if (step === 2) this.comboFinish(enemy, amount);
        });
      }
    }
  }

  private comboFinish(target: Enemy, amount: number): void {
    this.fx.play('slash-big', this.heroX + 44 * this.facing, this.heroY + 8, { facing: this.facing });
    this.cameras.main.shake(160, 0.008);
    this.cameras.main.flash(90, 110, 20, 30);
    for (const other of this.foes()) {
      if (other !== target && Math.abs(other.x - target.x) <= COMBO_WAVE_RADIUS) this.damageEnemy(other, Math.round(amount * COMBO_WAVE_MULTIPLIER), false);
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
    // Swing started next to the ore; death, travel or being pulled away
    // before the pickaxe lands must not mine remotely.
    if (!mineImpactAllowed(ore.hp, this.heroX, ore.x, this.heroDown)) return;
    const now = this.time.now;
    ore.hp -= 1;
    ore.shakeUntil = now + 280;
    ore.node.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.time.delayedCall(70, () => ore.node.clearTint());
    const size = oreDisplaySize(ore.hp, ore.maxHp, ore.node.width, ore.node.height);
    ore.node.setDisplaySize(size.width, size.height);
    this.drawCracks(ore);
    this.oreChips(ore, ore.hp <= 0 ? 18 : 10);
    sfx('hit');
    if (ore.hp > 0) return;
    ore.respawnAt = now + 45000;
    ore.node.setVisible(false);
    ore.crack.setVisible(false);
    this.gainOre(1);
    this.floating(ore.x, groundAt(ore.x) - 52, '+1 rūda', '#F2BF4C');
    this.toast(`Rūda +1 (${this.oreCount})`);
    sfx('coin');
    this.save(); this.refreshUi();
  }

  private gainOre(amount: number): void {
    this.oreCount += amount;
    this.questOre += amount;
    for (let unit = 0; unit < amount; unit += 1) {
      for (const doneId of recordSideMine(this.codex)) {
        const doneQuest = SIDE_QUESTS.find((q) => q.id === doneId);
        if (doneQuest) this.toast(`Šalutinė užduotis įvykdyta: ${doneQuest.title} — grįžk pas ${doneQuest.giver}`);
      }
    }
  }

  private drawCracks(ore: Ore): void {
    const stage = crackStage(ore.hp, ore.maxHp);
    const g = ore.crack;
    g.clear();
    if (stage === 0) return;
    const lines: readonly (readonly [number, number, number, number])[] = stage === 1
      ? [[-3, -34, 2, -24], [2, -24, -2, -14], [2, -24, 7, -19]]
      : [[-3, -30, 2, -21], [2, -21, -4, -10], [2, -21, 9, -16], [-9, -25, -3, -19],
         [8, -28, 3, -20], [-1, -13, 5, -6], [9, -16, 11, -9]];
    g.lineStyle(2, 0x120d0a, 0.95);
    for (const [x0, y0, x1, y1] of lines) g.lineBetween(x0, y0, x1, y1);
    g.lineStyle(1, 0xd8c9a8, 0.55);
    for (const [x0, y0, x1, y1] of lines) g.lineBetween(x0 + 1, y0, x1 + 1, y1);
  }

  private oreChips(ore: Ore, count: number): void {
    const cx = ore.x - this.camX;
    const cy = this.groundScreenY + groundAt(ore.x) - 24;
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

  private shootArrow(enemy: Enemy, amount: number, crit: boolean, heldMs = 0): void {
    const charged = heldMs >= ARCHER_CHARGE_MS;
    this.time.delayedCall(heldMs < BOW_TAP_MS ? BOW_DRAW_MS - heldMs : 0, () => {
      if (this.heroDown || !this.isFoe(enemy, this.attackRange())) return;
      const from = { x: this.heroX + 30 * this.facing, y: this.heroY - 69 };
      const dist = Math.abs(enemy.x - from.x);
      this.fx.fly(charged ? 'arrow-gold' : 'arrow', from, () => this.bodyOf(enemy), {
        durationMs: Math.max(110, dist * 1.1), arc: Math.min(16, dist * 0.05),
        ...(charged ? { trail: [0xf2bf4c, 0xfff3c8], trailEveryMs: 18 } : {}),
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
      if (this.heroDown || !this.isFoe(enemy, this.attackRange())) return;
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
      if (this.heroDown || !this.isFoe(enemy, def.range)) return;
      const startX = this.heroX;
      const landingX = this.safeLandingX(startX, enemy.x + facing * 64);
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
          this.heroY = this.standAt(this.heroX);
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
          this.heroY = this.standAt(this.heroX);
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
      if (this.heroDown || !this.isFoe(enemy, def.range)) return;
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
        if (!target || this.heroDown || !this.isFoe(target, def.range)) return;
        const side = target.x >= this.heroX ? 1 : -1;
        const from = { x: this.heroX + side * 30, y: this.heroY - 44 };
        const spread = (i - 2) * 9;
        sfx('swing');
        this.fx.fly('crescent', from, () => this.bodyOf(target), {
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
    const candidates = this.foes().map((target) => ({ target, x: target.x, marks: this.marksOf(target) }));
    const zones = arrowRainZones(this.heroX, def.range, def.radius, enemy.x, enemy, candidates)
      .map((target) => ({ target, x: target.x }));
    for (const zone of zones) this.fx.groundMark(zone.x, groundAt(zone.x), 38, palette[0], windupMs + ARCHER_RAIN_MS + 260);
    this.time.delayedCall(windupMs, () => {
      if (this.heroDown || !this.isFoe(enemy, def.range)) return;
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
      if (this.heroDown || !this.isFoe(enemy, def.range)) return;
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
      if (this.heroDown || !this.isFoe(enemy, def.range)) return;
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
    this.charge = idleCharge(); // skill cancels archer charge
    this.skillCdTotal[index] = Math.max(1, Math.round(def.cooldownMs * (1 - this.effects().skillCooldownPct)));
    this.skillAt[index] = now + this.skillCdTotal[index];
    this.lastSkill = { index, at: now };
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

  private stun(enemy: Enemy): void {
    const until = this.time.now + SET_STUN_MS;
    this.stunReadyAt = this.time.now + SET_STUN_COOLDOWN_MS;
    enemy.slowUntil = Math.max(enemy.slowUntil, until);
    if (enemy.behaviour === 'boss') return;
    enemy.frozenUntil = Math.max(enemy.frozenUntil, until);
    enemy.attackAt = Math.max(enemy.attackAt, until);
    enemy.strikeAt = 0;
    this.floating(enemy.x, this.floorOf(enemy) - 120, 'Apsvaigintas', '#ffe9a8');
  }

  private dropSetPiece(kind: string): void {
    if (!isSetKey(kind)) return;
    const drop = rollSetDrop(this.gear, kind, this.setMisses, this.bagItems().length >= BAG_CAPACITY);
    this.setMisses = drop.misses;
    if (!drop.piece) return;
    this.showRewardBanner(GEAR_SETS[kind].name, [gearPieceName(drop.piece, this.heroKind), 'Įdėta į krepšį']);
  }

  private splash(from: Enemy, amount: number, radius: number, maxTargets: number): void {
    const near = this.foes().filter((other) => other !== from && Math.abs(other.x - from.x) <= radius).slice(0, maxTargets);
    const was = this.splashing;
    this.splashing = true;
    for (const other of near) this.damageEnemy(other, Math.max(1, Math.round(amount)));
    this.splashing = was;
  }

  private splashFoe(foe: Enemy, amount: number): void {
    const was = this.splashing;
    this.splashing = true;
    this.damageEnemy(foe, Math.max(1, Math.round(amount)));
    this.splashing = was;
  }

  private onTalentKill(enemy: Enemy): void {
    const fx = this.effects();
    if (fx.killHealPct > 0 && this.hp > 0) this.hp = Math.min(this.heroMaxHp(), this.hp + this.heroMaxHp() * fx.killHealPct);
    if (fx.killRushPct > 0) this.rushUntil = this.time.now + 3000;
    if (fx.killCdMs > 0) for (let i = 0; i < this.skillAt.length; i += 1) this.skillAt[i] = (this.skillAt[i] ?? 0) - fx.killCdMs;
    if (Math.random() < fx.elixirDropChance) { this.elixirCount = Math.min(99, this.elixirCount + 1); this.floating(this.heroX, this.heroY - 120, '+1 eliksyras', '#7dffb0'); }
    if (fx.shatterPct > 0 && enemy.slowUntil > this.time.now) {
      this.fx.shards(enemy.x, this.bodyY(enemy), [0x7fdcff, 0xeaf8ff], 18, 90, 420);
      this.splash(enemy, this.heroDamage() * fx.shatterPct, 100, 5);
    }
  }

  private damageSkill(def: SkillDef, enemy: Enemy, amount: number, crit = false): void {
    const capped = enemy.behaviour === 'boss' ? amount : cappedSkillDamage(amount, enemy.maxHp, def.maxHpFraction);
    this.damageEnemy(enemy, capped, crit);
  }
  private damageEnemy(enemy: Enemy, amount: number, crit = false): void {
    if (this.waitingShadow(enemy)) {
      if (Math.abs(enemy.x - this.heroX) < 340) this.hearOwnShadow(enemy);
      return;
    }
    // Delayed projectiles/AoE re-check at impact: a foe that is no longer
    // visible in this sub-location (hero crossed over, transition, foe
    // left the screen) takes no damage from off-screen.
    if (!this.isFoe(enemy)) return;
    const gate = BOSS_LOCATIONS.find((entry) => entry.kind === enemy.kind);
    if (gate && !bossLocationStatus(gate, this.progress()).unlocked) {
      if (this.time.now >= this.bossToastAt) {
        this.bossToastAt = this.time.now + 3000;
        this.toast(lockedBossMessage(bossLocationStatus(gate, this.progress())));
      }
      return;
    }
    this.lastCombatAt = this.time.now;
    if (enemy.kind === 'veitar') {
      if (enemy.bossMode === 'name' && this.time.now - enemy.bossModeAt > VEITAR_NAME_WINDUP_MS) {
        enemy.bossMode = 'idle'; enemy.chopReady += 1; enemy.attackAt = this.time.now + VEITAR_REST_MS;
        this.floating(enemy.x, this.floorOf(enemy) - 110, 'Atmušta!', '#d9a8ff');
        sfx('bossHit');
        this.hurtHero(enemy.damage);
        return;
      }
      amount = Math.max(1, Math.round(amount * (enemy.bossMode === 'tired' ? VEITAR_TIRED_DAMAGE_MULT : VEITAR_GUARD_DAMAGE_MULT)));
    }
    if (enemy === this.morvenaEnemy) amount = Math.max(1, Math.round(amount * (this.morvena?.open ? MORVENA_OPEN_MULT : MORVENA_GUARD_MULT)));
    if (enemy.kind === 'kethtar' && enemy.bossMode === 'tired') amount = Math.round(amount * KETHTAR_TIRED_DAMAGE_MULT);
    if (enemy.kind === 'orunash') amount = Math.max(1, Math.round(amount * (enemy.bossMode === 'tired' ? ORUNASH_TIRED_DAMAGE_MULT : ORUNASH_GUARD_DAMAGE_MULT)));
    if (enemy.kind === 'tarren' && enemy.bossMode === 'winded') amount = Math.round(amount * 1.5);
    if (enemy.kind === 'dulilk') amount = dulilkDamage(amount, this.heroX, enemy.x, enemy.sprite.flipX ? -1 : 1);
    if (enemy.kind === 'oruzi' && this.questStage <= QUESTS.findIndex((quest) => quest.id === 'sviesos-rijikas-fakelai') && this.doneInteracts.filter((d) => d.startsWith('fakelas:')).length < 5) { amount = 1; this.floating(enemy.x, this.floorOf(enemy) - 100, 'Uždek fakelus!', '#ffb03a'); }
    if (enemy.kind === 'veizi' && this.time.now >= this.veiziStealAt && Math.random() < 0.25) { this.veiziStealAt = this.time.now + 5000; const i = Math.floor(Math.random() * 3); this.skillAt[i] = Math.max(this.skillAt[i] ?? 0, this.time.now + 5000); this.skillCdTotal[i] = cooldownTotalAfterSteal(this.skillCdTotal[i] ?? 1, (this.skillAt[i] ?? 0) - this.time.now); this.toast('Veizi pavogė gebėjimą 5 s!'); }
    const fx = this.effects();
    if (!this.splashing) {
      let bonus = 1;
      if (enemy.hp < enemy.maxHp * 0.3) bonus += fx.executePct;
      if (enemy.hp >= enemy.maxHp) bonus += fx.openerPct;
      if (this.hp < this.heroMaxHp() * 0.35) bonus += fx.lowHpDamagePct;
      if (Math.abs(enemy.x - this.heroX) > 170) bonus += fx.farDamagePct;
      amount = Math.round(amount * bonus);
      if (Math.random() < fx.doubleHitChance) { amount *= 2; this.floating(enemy.x, this.floorOf(enemy) - 126, 'x2', '#ffd36b'); }
      if (Math.random() < fx.slowChance) enemy.slowUntil = Math.max(enemy.slowUntil, this.time.now + 1500);
      if (setPiecesWorn(this.gear, 'kethtar') >= 3 && this.time.now >= this.stunReadyAt && Math.random() < SET_STUN_CHANCE) this.stun(enemy);
      if (crit && fx.critSplashPct > 0) this.splash(enemy, amount * fx.critSplashPct, 90, 4);
      if (fx.pierceSharePct > 0) this.splash(enemy, amount * fx.pierceSharePct, 120, 1);
    }
    if (enemy.kind === 'shovei') {
      amount = this.umbrakhFight().damage(enemy, amount);
      if (amount <= 0) return;
    }
    if (KETHTAR_TEST_ENDLESS_HP && enemy.kind === 'kethtar' && amount >= enemy.hp) enemy.hp = enemy.maxHp + amount;
    enemy.hp -= amount;
    const lifesteal = fx.lifestealPct;
    if (lifesteal > 0 && this.hp > 0) this.hp = Math.min(this.heroMaxHp(), this.hp + amount * lifesteal);
    if (enemy.kind === 'orunash' && enemy.hp > 0 && !enemy.phase2 && orunashPhase(enemy.hp, enemy.maxHp) === 2) {
      enemy.phase2 = true;
      enemy.bossMode = 'hurt'; enemy.bossModeAt = this.time.now;
      this.bossRestPose(enemy);
      enemy.sprite.play('orunash-hurt', true);
      this.clearEmbers();
      enemy.chopReady = 0; enemy.chopHit = 2;
      enemy.sprite.clearTint();
      this.waves = [];
      this.bossSay(ORUNASH_LINES.dark);
      sfx('bossHit');
    }
    if (enemy.kind === 'veitar' && enemy.hp > 0 && !enemy.phase2 && enemy.hp <= enemy.maxHp / 2) {
      enemy.phase2 = true;
      enemy.hp += Math.round(enemy.maxHp * veitarPowers(this.letters).heal);
      enemy.chopReady = 0;
      this.bossSay(VEITAR_LINES.low);
      sfx('bossHit');
    }
    const away = enemy.x >= this.heroX ? 1 : -1;
    enemy.sprite.setTint(0xff8a7a);
    this.time.delayedCall(90, () => { if (enemy.alive) enemy.sprite.clearTint(); });
    if (enemy.behaviour !== 'boss') {
      enemy.staggerUntil = Math.max(enemy.staggerUntil, this.time.now + 130);
      enemy.provokedUntil = this.time.now + PROVOKED_MS;
      this.tweens.killTweensOf(enemy.sprite);
      enemy.sprite.setX(away * 7);
      this.tweens.add({ targets: enemy.sprite, x: 0, duration: 150, ease: 'Quad.easeOut' });
    }
    this.floating(enemy.x, this.bodyY(enemy) - enemy.height * 0.5 - 16, crit ? `${amount}!` : String(amount), crit ? '#F2BF4C' : '#F3E6C8');
    if (enemy.hp > 0) return;
    enemy.alive = false; enemy.deathAt = this.time.now; enemy.provokedUntil = 0;
    this.clearMarks(enemy);
    enemy.fuseAt = 0; enemy.hookAt = 0; this.setSunk(enemy, 0);
    enemy.respawnAt = this.time.now + (enemy.behaviour === 'boss' ? BOSS_RESPAWN_MS : ENEMY_RESPAWN_MS);
    enemy.sprite.clearTint();
    enemy.sprite.setScale(enemy.scale);
    enemy.strikeAt = 0;
    this.updateIce(enemy, this.time.now);
    if (enemy.kind === 'orunash') { enemy.sprite.play('orunash-death', true); this.bossLine.setVisible(false); this.clearEmbers(); }
    else if (enemy.kind === 'kethtar') { this.dropAxe(); this.tweens.killTweensOf(enemy.sprite); enemy.sprite.play('kethtar-death', true); }
    else if (enemy.kind === 'nashvei') { this.tweens.killTweensOf(enemy.sprite); enemy.sprite.play('nashvei-death', true); }
    else if (enemy.kind === 'gradul') { this.tweens.killTweensOf(enemy.sprite); enemy.sprite.play('gradul-death', true); }
    else if (enemy.kind === 'veitar') { this.tweens.killTweensOf(enemy.sprite); enemy.sprite.play('veitar-death', true); }
    else if (enemy.kind === 'shovei') { this.tweens.killTweensOf(enemy.sprite); this.umbrakhFight().defeated(enemy); }
    else if (enemy !== this.morvenaEnemy) {
      const at = this.bodyOf(enemy);
      enemy.sprite.anims.stop();
      enemy.sprite.setTint(0x5a4660);
      this.tweens.killTweensOf(enemy.sprite);
      this.tweens.add({ targets: enemy.sprite, x: away * 16, angle: away * 24, alpha: 0, scaleY: enemy.scale * 0.6, duration: enemy.behaviour === 'boss' ? 900 : 380, ease: 'Quad.easeIn' });
    }
    if (enemy === this.morvenaEnemy) {
      this.tweens.killTweensOf(enemy.sprite);
      this.morvena?.defeated(this.time.now);
      window.localStorage.setItem(`${SAVE_KEY}-moth-heart`, '1');
      grantMothHeart(this.gear);
      this.save();
      this.time.delayedCall(MORVENA_DEATH_MS, () => this.showRewardBanner('Kandies širdis', ['Daiktas krepšyje · amuleto vietoje', '+10 % žalos ir gyvybių, išgelbsti nuo mirties', 'Joje liko jos saugoti vardai'], 7000));
      sfx('levelup');
    }
    if (enemy === this.ownShadow?.enemy) { this.reclaimGold(enemy); return; }
    let killGold = enemy.gold;
    let killXp = enemy.behaviour === 'boss' ? enemy.xp : xpForKill(enemy.level, this.state.level);
    let dropLabel = enemy.drop;
    if (enemy.kind === 'veitar') {
      enemy.bossMode = 'dead';
      this.waves = [];
      this.veitarStep = 'beaten';
      this.letters = emptyLetters();
      this.veitarReturned = 0;
      this.hp = Math.min(this.hp, this.heroMaxHp());
      this.bossSay(VEITAR_LINES.end, 2600);
      this.showRewardBanner('Vardas grįžo', [this.heroName, 'Galios dingo. Grįžk pas Taroth']);
      sfx('levelup');
      this.save();
      this.leaveBossArenaAfterVictory(enemy.kind);
    }
    if (enemy.behaviour === 'boss' && isEncounterBoss(enemy.kind)) {
      enemy.bossMode = 'dead';
      const firstDefeat = !this.defeatedBosses.includes(enemy.kind);
      if (firstDefeat) this.defeatedBosses.push(enemy.kind);
      if (!firstDefeat) { killGold = repeatBossAmount(enemy.gold); killXp = repeatBossAmount(enemy.xp); }
      // Unique class weapon once per boss; repeats pay ore instead.
      // Quest gold/XP/item stay with the quest claim, exactly once.
      const reward = grantBossReward(this.gear, this.claimedBossRewards, enemy.kind,
        this.heroKind, this.bagItems().length >= BAG_CAPACITY);
      this.oreCount += reward.ore;
      const trophy = trophyDrop(enemy.kind);
      this.trophies = addTrophies(this.trophies, enemy.kind);
      const gateDef = BOSS_LOCATIONS.find((entry) => entry.kind === enemy.kind);
      if (reward.type === 'unique') {
        dropLabel = reward.name;
        const lines = [reward.name,
          `${gearStatsText(gearPieceStats(reward.piece))} · krepšyje, tobulinamas pas Dulkan`,
          ...(trophy ? [`${trophyLabel(trophy)} – nukaldink daiktą pas kalvį`] : [])];
        this.time.delayedCall(enemy.kind === 'shovei' ? UMBRAKH_DEATH_MS - 1200 : 0, () => this.showRewardBanner('Boso ginklas!', lines));
        this.toast(gateDef && firstDefeat
          ? `${enemy.name} nugalėtas! Atsiveria: ${gateDef.unlocksText}`
          : `${enemy.name} nugalėtas! Ginklas: ${reward.name}`);
      } else if (reward.type === 'bag-full') {
        dropLabel = `${reward.ore} rūda`;
        this.toast(isMainBoss(enemy.kind) ? `${enemy.name} nugalėtas! Krepšys pilnas — ginklą paimsi nuo jo kapo` : `${enemy.name} nugalėtas! Krepšys pilnas — atlaisvink vietą ir kovok vėl dėl ginklo`);
      } else {
        dropLabel = `${reward.ore} rūda`;
        this.toast(`${enemy.name} nugalėtas dar kartą! +${reward.ore} rūda${trophy ? ` · ${trophyLabel(trophy)}` : ''}`);
      }
      this.dropSetPiece(enemy.kind);
      sfx('levelup');
      this.save();
      this.leaveBossArenaAfterVictory(enemy.kind);
    }
    if (enemy.behaviour === 'split' && !enemy.splitChild) {
      for (const child of kethumSplit(enemy.maxHp)) {
        this.makeEnemy(enemy.kind === 'nashgra' ? 'shoilk' : 'kethum', clampMobOutOfBossLocations(Phaser.Math.Clamp(enemy.x + child.offsetX, 60, WORLD_W - 60), enemy.homeX),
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
    this.leaveShadow(enemy);
    enemy.hpBar.clear();
    this.state.kills += 1;
    this.onTalentKill(enemy);
    for (const doneId of recordCodexKill(this.codex, enemy.kind)) {
      const doneQuest = SIDE_QUESTS.find((q) => q.id === doneId);
      if (doneQuest) this.toast(`Šalutinė užduotis įvykdyta: ${doneQuest.title} — grįžk pas ${doneQuest.giver}`);
    }
    this.state.gold += Math.floor(killGold * (1 + this.effects().goldPct) + Math.random());
    const mobOre = enemy.behaviour === 'boss' ? 0 : mobOreDrop(Math.random());
    if (mobOre > 0) {
      this.gainOre(mobOre);
      this.floating(enemy.x, this.floorOf(enemy) - 128, `+${mobOre} rūda`, '#d8c8a8');
    }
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
    this.applyXp(Math.floor(killXp * (1 + this.effects().xpPct) + Math.random()));
    this.floating(enemy.x, this.floorOf(enemy) - enemy.height - 34, `+ ${dropLabel}`, '#cfe3a8');
    this.floating(enemy.x, this.floorOf(enemy) - 104, `+${killGold} auksas`, '#F2BF4C');
    this.save();
    this.refreshUi();
    if (enemy.kind === 'shovei' && this.umbrakhFate === null) {
      this.umbrakhKneeling = true;
      enemy.hpBar.clear();
      this.time.delayedCall(2600, () => this.askUmbrakhFate(enemy));
    } else this.time.delayedCall(enemy.kind === 'shovei' ? UMBRAKH_DEATH_MS : enemy.behaviour === 'boss' ? 2400 : 700, () => enemy.node.setVisible(false));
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

  private drawVeikaiWindows(gfx: Phaser.GameObjects.Graphics, width: number): void {
    VEIKAI_HOUSES.forEach(([name, x], houseIndex) => {
      const house = HOUSE_WINDOWS[name];
      const left = x - house.width / 2 - this.camX;
      if (left > width || left + house.width < 0) return;
      const top = this.groundScreenY + 2 - house.height;
      house.windows.forEach(([wx, wy, ww, wh], index) => {
        const flicker = 0.82 + 0.18 * Math.sin(this.time.now / 420 + houseIndex * 3 + index * 1.7);
        gfx.fillStyle(0xffc85a, 0.16); gfx.fillRect(left + wx - 6, top + wy - 6, ww + 12, wh + 12);
        gfx.fillStyle(0xffc85a, flicker); gfx.fillRect(left + wx, top + wy, ww, wh);
        gfx.fillStyle(0x4a2a1c, 1);
        gfx.fillRect(left + wx + Math.floor(ww / 2) - 1, top + wy, 2, wh);
        gfx.fillRect(left + wx, top + wy + Math.floor(wh / 2) - 1, ww, 2);
      });
    });
  }

  private drawZoneProps(gfx: Phaser.GameObjects.Graphics, width: number): void {
    const start = Math.floor(this.camX / 260) * 260;
    for (let wx = start; wx < this.camX + width + 300; wx += 260) {
      const x = wx - this.camX;
      const y = this.groundScreenY + groundAt(wx);
      const zone = zoneAt(wx).id;
      if (zone !== zoneAt(this.heroX).id) continue;
      if (zone === 'renum' && (wx / 260) % 3 === 0) {
        gfx.fillStyle(0x3a2c22, 1);
        gfx.fillRect(x + 6, y - 14, 214, 12);
        for (let rib = 0; rib < 7; rib += 1) {
          const height = 46 + Math.sin((rib + 1) / 8 * Math.PI) * 58;
          for (let part = 0; part < 10; part += 1) {
            gfx.fillStyle(part % 3 === 0 ? 0x5d4836 : 0x4a3828, 1);
            gfx.fillRect(Math.round(x + 14 + rib * 30 + Math.sin(part / 9 * Math.PI) * 12), Math.round(y - 14 - height * (part + 1) / 10), 8, Math.ceil(height / 10) + 1);
          }
        }

      }
    }
  }

  private positionWorld(): void {
    const width = this.scale.width;
    const height = this.scale.height;
    const place = locationAt(this.heroX);
    const arenaGate = this.bossArena ? BOSS_LOCATIONS.find((g) => g.kind === this.bossArena?.kind) : undefined;
    // Hero inside a boss location (fight, or walking past a grave): that
    // location holds only hero + boss/grave — no world clutter at all.
    const bossSpan = arenaGate ?? bossLocationAtX(this.heroX);
    this.camX = arenaGate
      ? arenaCameraX(arenaGate, this.heroX, width, this.camLead)
      : cameraXForLocation(this.heroX, width, this.camLead);
    if (this.inSky() && this.morvenaEnemy) {
      this.camX = Phaser.Math.Clamp((this.heroX + this.morvenaEnemy.x) / 2 - width / 2, this.heroX - width + 60, this.heroX - 60);
    }
    this.fx.follow(this.camX, this.groundScreenY);
    this.shadowFx.follow(this.camX, this.groundScreenY);
    this.floatLayer.setPosition(-this.camX, this.groundScreenY);
    this.edgeGfx.clear();
    this.edgeGfx.fillStyle(0x0b090d, 1);
    const viewFrom = arenaGate ? this.camX : place.fromX;
    const viewTo = arenaGate ? this.camX + width : place.toX;
    if (viewFrom > this.camX) this.edgeGfx.fillRect(0, 0, viewFrom - this.camX, height);
    if (viewTo < this.camX + width) this.edgeGfx.fillRect(viewTo - this.camX, 0, this.camX + width - viewTo, height);
    for (const { location, node } of this.edgeSigns) {
      const near = location.fromX === place.toX;
      node.setVisible(near && !bossSpan);
      if (!near) continue;
      const status = walkStatus(location, this.progress());
      node.setText(status.open ? `${location.name}  ▶` : `${location.name}\n${status.reason}`)
        .setColor(status.open ? '#9be89b' : '#F2BF4C')
        .setPosition(location.fromX - this.camX - 10, this.groundScreenY + groundAt(location.fromX - 1) - 128);
    }
    for (const layer of this.layers) layer.sprite.tilePositionX = farScroll(layer.sprite.texture.key, this.camX, layer.factor);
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
        const active = layer.zone === zone.id;
        layer.sprite.setAlpha(active ? layer.baseAlpha : 0);
        if (active) layer.sprite.setTint(zone.tint);
      }
      this.caveRoof?.setFillStyle(zone.id === 'orutar' ? 0x503251 : zone.id === 'shoketh' ? 0x1c232b : zone.id === 'nashum' ? 0x21241c : zone.id === 'veinash' ? 0x1e0712 : 0x080b1c).setVisible(['orutar', 'shoketh', 'umdul', 'nashum', 'veinash'].includes(zone.id));
      this.skyBackdrop?.setAlpha(0);
      this.horizonHaze?.setAlpha(zone.hazeAlpha);
    }
    const gfx = this.worldGfx;
    gfx.clear();
    // Cobblestone ground: one continuous surface following groundAt()
    // (ramps included), coloured per location, cobbles on a world grid so
    // the pattern never jumps or misaligns at a tier boundary.
    for (const location of LOCATIONS) {
      const segFrom = Math.max(location.fromX, this.camX - 60);
      const segTo = Math.min(location.toX, this.camX + width + 60);
      if (segTo <= segFrom) continue;
      const points: Phaser.Math.Vector2[] = [];
      for (let wx = segFrom; wx <= segTo; wx += 18) points.push(new Phaser.Math.Vector2(wx - this.camX, this.groundScreenY + groundAt(wx)));
      points.push(new Phaser.Math.Vector2(segTo - this.camX, this.groundScreenY + groundAt(segTo)));
      gfx.fillStyle(hasPaintedGround(zoneAt(location.fromX).id) ? 0x000000 : location.ground, 1);
      gfx.fillPoints([...points, new Phaser.Math.Vector2(segTo - this.camX, height), new Phaser.Math.Vector2(segFrom - this.camX, height)], true);
      gfx.lineStyle(3, 0x3d3a33, 1);
      gfx.strokePoints(points, false);
    }
    const startCol = Math.floor((this.camX - 60) / 46);
    for (let col = startCol; col * 46 < this.camX + width + 60; col += 1) {
      const wx = col * 46;
      if (hasPaintedGround(zoneAt(wx).id)) continue;
      gfx.fillStyle(zoneAt(wx).stone, 1);
      for (let row = 0; row < 7; row += 1) {
        const cx = wx - this.camX + (row % 2) * 23;
        const cy = this.groundScreenY + groundAt(wx + (row % 2) * 23) + 16 + row * 30;
        if (cy > height - BOTTOM_GAP + 30) break;
        gfx.fillEllipse(cx, cy, 42, 26);
      }
    }
    this.zoneGround.setHidden(this.inSky());
    this.worldGfx.setVisible(!this.inSky());
    this.zoneGround.update({ camX: this.camX, groundY: this.groundScreenY, groundAt });
    this.drawZoneProps(gfx, width);
    this.drawChapterEffects();
    if (place.id === 'veikai') this.drawVeikaiWindows(gfx, width);
    for (const { point, node } of this.brotherNodes) {
      node.setPosition(point.x - this.camX, this.groundScreenY + (point.kind === 'house' ? 0 : groundAt(point.x)));
      node.setVisible(!this.bossArena);
    }
    for (const { node, house } of this.townHouses) {
      const key = interactiveKey(houseLit(house, this.questStage) ? 'house' : 'house-dark');
      if (node.texture.key !== key) node.setTexture(key);
    }
    for (const house of this.houses) {
      house.node.setPosition(house.x - this.camX, this.groundScreenY + 2);
      house.node.setVisible(!bossSpan && house.x - this.camX > -320 && house.x - this.camX < width + 320);
    }
    for (const { house, glow } of this.townHouses) glow.update(houseLit(house, this.questStage), this.time.now);
    for (const npc of this.npcs) { npc.node.setPosition(npc.x - this.camX, this.groundScreenY + groundAt(npc.x)); npc.node.setVisible(!bossSpan && this.npcHere(npc) && locationAt(npc.x).id === place.id && npc.x - this.camX > -90 && npc.x - this.camX < width + 90); }
    this.refreshInteractVisibility();
    for (const point of this.interacts) { point.node.setPosition(point.x - this.camX, this.groundScreenY + groundAt(point.x)); if (bossSpan) point.node.setVisible(false); }
    for (const ore of this.ores) {
      const shakeLeft = ore.shakeUntil - this.time.now;
      const shakeX = shakeLeft > 0 ? Math.sin(this.time.now / 16) * 3 * (shakeLeft / 280) : 0;
      const ox = ore.x - this.camX + shakeX;
      const oy = this.groundScreenY + groundAt(ore.x) + 2;
      ore.node.setPosition(ox, oy).setVisible(!bossSpan);
      ore.crack.setPosition(ox, oy).setVisible(!bossSpan);
    }
    for (const enemy of this.enemies) {
      if (enemy === this.morvenaEnemy) { this.drawEnemyBar(enemy); continue; }
      if (enemy.behaviour !== 'boss') enemy.x = clampMobOutOfBossLocations(enemy.x, enemy.homeX);
      const hover = enemy.alive && HOVERING_KINDS.has(enemy.kind) ? HOVER_OFFSET + Math.sin(this.time.now / 240 + enemy.homeX) * 5 : 0;
      // Bosses/mini-bosses are never drawn standing in the open world and
      // there is no gate sprite: a boss appears only inside its own arena,
      // after the intro/loading. Inside an arena, only that boss shows —
      // ordinary world mobs are not part of the separate boss location.
      const dyingBoss = !enemy.alive && enemy.behaviour === 'boss'
        && this.bossArena?.kind === enemy.kind && this.time.now - enemy.deathAt < (enemy.kind === 'shovei' ? UMBRAKH_DEATH_MS : 950);
      const screenX = enemy.x - this.camX;
      // Only on-screen enemies in this sub-location draw at all — far
      // enemies' name labels must not stack clamped at the screen edge.
      enemy.node.setVisible(enemyNodeVisible({
          aliveOrDying: enemy.alive || dyingBoss || (enemy.kind === 'shovei' && this.umbrakhKneeling && this.bossArena?.kind === 'shovei'), heroX: this.heroX,
          enemyX: enemy.x, enemyHomeX: enemy.homeX, camX: this.camX,
          viewportWidth: width, enemyHalfWidth: Math.min(48, enemy.height * 0.35),
        })
        && bossVisibleInWorld(enemy.kind, BOSS_KINDS, this.bossArena?.kind)
        && (!bossSpan || enemy.kind === bossSpan.kind)
        && (enemy.behaviour === 'boss' || !bossLocationAtX(enemy.x)));
      enemy.node.setPosition(screenX, this.groundScreenY + this.floorOf(enemy) + hover);
      if (enemy.label) {
        // Only the active boss label is clamped on-screen; ordinary labels
        // stay centred on their (on-screen) enemy, never stacked at an edge.
        if (enemy.behaviour === 'boss' && this.bossArena?.kind === enemy.kind) {
          const half = Math.min(90, enemy.label.width / 2 + 4);
          enemy.label.setX(Phaser.Math.Clamp(0, half - screenX, width - half - screenX));
        } else enemy.label.setX(0);
      }
      if (enemy.alive) {
        const barW = enemy.behaviour === 'boss' ? Math.round(enemy.height * 0.9) : 48;
        enemy.hpBar.clear();
        enemy.hpBar.fillStyle(0x17100c, 0.85);
        enemy.hpBar.fillRect(-barW / 2, -enemy.height - 10, barW, 6);
        enemy.hpBar.fillStyle(enemy.behaviour === 'boss' ? 0xf2bf4c : 0xd84a3a, 1);
        enemy.hpBar.fillRect(-barW / 2 + 1, -enemy.height - 9, (barW - 2) * Phaser.Math.Clamp(enemy.hp / enemy.maxHp, 0, 1), 4);
      }
    }
    for (const entry of this.tabletNodes) {
      const x = entry.location.tabletX;
      entry.node.setPosition(x - this.camX, this.groundScreenY + groundAt(x));
      entry.node.setVisible(!bossSpan && Math.abs(x - this.heroX) < width);
    }
    const gateProgress = this.progress();
    for (const { gate, side, node, open, locked } of this.gateNodes) {
      const x = gateEdgeX(gate, side) + side * 34;
      const alive = this.enemies.find((enemy) => enemy.kind === gate.kind)?.alive ?? false;
      const shown = !bossSpan && alive && BOSS_LOCATIONS.includes(gate) && gateSide(gate, this.heroX) === side && Math.abs(x - this.heroX) < width;
      node.setVisible(shown);
      if (!shown) continue;
      const { unlocked } = bossLocationStatus(gate, gateProgress);
      open.setVisible(unlocked); locked.setVisible(!unlocked);
      node.setPosition(x - this.camX, this.groundScreenY + groundAt(gateEdgeX(gate, side)));
    }
    this.positionStash(width);
    for (const entry of this.campfireNodes) {
      const x = entry.location.campfireX ?? entry.location.spawnX;
      entry.node.setPosition(x - this.camX, this.groundScreenY + groundAt(x));
      entry.node.setVisible(!bossSpan && Math.abs(x - this.heroX) < width);
    }
    const forest = !arenaGate && (zoneAt(this.heroX).id === 'shoketh' || zoneAt(this.heroX).id === 'orutar');
    this.grass?.update({ active: forest, time: this.time.now, camX: this.camX, width, groundY: this.groundScreenY, heroX: this.heroX, groundAt });
    this.reeds?.update({ active: !arenaGate, time: this.time.now, camX: this.camX, width, groundY: this.groundScreenY, heroX: this.heroX, groundAt });
    this.caveProps?.update({ active: !arenaGate, time: this.time.now, camX: this.camX, width, groundY: this.groundScreenY, heroX: this.heroX, groundAt });
    this.atmosphere?.update({
      active: forest, time: this.time.now, camX: this.camX, width, groundY: this.groundScreenY,
      fires: forest ? this.campfireNodes.filter(({ node }) => node.visible && node.x > -120 && node.x < width + 120)
        .map(({ node }) => ({ screenX: node.x, screenY: node.y - 14, radius: 92 })) : [],
      windows: forest ? this.townHouses.filter(({ node, house }) => node.visible && houseLit(house, this.questStage) && node.x > -120 && node.x < width + 120)
        .map(({ node }) => ({ screenX: node.x, screenY: node.y - node.displayHeight * 0.32, radius: 64 })) : [],
    });
    for (const entry of this.secretNodes) {
      const x = entry.location.secretX;
      entry.node.setPosition(x - this.camX, this.groundScreenY + groundAt(x));
      entry.node.setVisible(!bossSpan && Math.abs(x - this.heroX) < width && !this.visitedSecrets.includes(entry.location.id));
    }
    for (const grave of this.graveNodes) {
      grave.node.setPosition(grave.x - this.camX, this.groundScreenY + groundAt(grave.x));
      const gate = BOSS_LOCATIONS.find((entry) => entry.kind === grave.kind);
      const boss = this.enemies.find((enemy) => enemy.kind === grave.kind);
      // Only the grave/bones remain in a killed boss's location, and only
      // for a hero inside it — after the death animation has played.
      grave.node.setVisible(gate !== undefined && boss !== undefined
        && bossGraveVisible({ bossAlive: boss.alive, heroX: this.heroX, gate,
          mainGone: mainBossGone(grave.kind, this.defeatedBosses) })
        && this.time.now - boss.deathAt >= 900
        && Math.abs(grave.x - this.heroX) < width);
    }
    for (const prop of this.propNodes) {
      prop.node.setPosition(prop.x - this.camX, this.groundScreenY + groundAt(prop.x));
      prop.node.setVisible(!bossSpan && Math.abs(prop.x - this.heroX) < width);
    }
    this.hero.setPosition(this.heroX - this.camX, this.groundScreenY + this.heroY);
    const casting = isCastTexture(this.heroSprite.texture.key);
    this.heroSprite.setOrigin(...(casting ? [CAST_ORIGIN.x, CAST_ORIGIN.y] as const : heroOrigin(this.heroKind)));
    this.heroSprite.setFlipX(this.facing < 0);
    this.hero.setVisible(this.time.now >= this.vanishUntil && !this.shadowFx.transformed);
    this.daggerGlow.update(this.daggerColor(), this.time.now);
    this.heroEmissive.update(this.time.now);
    this.heroScarf.update(this.time.now);
    this.heroDust.update({ delta: this.game.loop.delta, camX: this.camX, groundY: this.groundScreenY, heroX: this.heroX, heroY: this.heroY, grounded: this.grounded, facing: this.facing });
    // Orunash phase 2: screen extinguished, only his red eyes show
    const orunash = this.enemies.find((e) => e.kind === 'orunash');
    const dark = !!(orunash && orunash.phase2 && this.isFoe(orunash) && Math.abs(this.heroX - orunash.x) < 560);
    if (this.darkRect) this.darkRect.setAlpha(Phaser.Math.Linear(this.darkRect.alpha, dark ? 0.7 : 0, 0.12));
    if (this.eyesGfx) {
      this.eyesGfx.clear();
      this.drawFireWaves(this.eyesGfx);
      this.drawVeitar(this.eyesGfx);
      if (dark && orunash) {
        const headX = Math.round(orunash.x + orunash.sprite.x - this.camX + (orunash.sprite.flipX ? -39 : 39));
        const lowered = orunash.bossMode === 'charge-tele' || orunash.bossMode === 'charge';
        const headY = Math.round(this.groundScreenY + groundAt(orunash.x) - (lowered ? 66 : 114));
        const charging = orunash.bossMode === 'charge-tele' || orunash.bossMode === 'charge';
        if (orunash.bossMode !== 'hurt') {
          this.eyesGfx.fillStyle(0xff2a1a, 0.28);
          this.eyesGfx.fillCircle(headX, headY, charging ? 13 : 8);
          this.eyesGfx.fillStyle(charging ? 0xffd0a0 : 0xff4a2a, 1);
          this.eyesGfx.fillRect(headX - 3, headY - 3, 6, 6);
        }
        // faint light pool around the hero so controls stay readable
        this.eyesGfx.fillStyle(0xf2bf4c, 0.10);
        this.eyesGfx.fillCircle(this.heroX - this.camX, this.groundScreenY + this.heroY - 30, 74);
      }
    }
  }

  private tapDirection(dir: 1 | -1): void {
    const now = this.time.now;
    if (isDoubleTap(this.lastTap, dir, now)) { this.lastTap = { dir: 0, at: -100000 }; this.dodge(dir); }
    else this.lastTap = { dir, at: now };
  }

  private dodge(dir: 1 | -1): void {
    const now = this.time.now;
    if (now < this.dodgeReadyAt || !this.grounded || this.transitioning || this.animMachine.state === 'death') return;
    if (now < this.skillCastUntil || now < this.mineUntil) return;
    if (this.sheet && !this.sheet.classList.contains('hidden')) return;
    this.dodgeDir = dir;
    this.facing = dir;
    this.dodgeUntil = now + DODGE_MS;
    this.dodgeReadyAt = now + DODGE_COOLDOWN_MS;
    this.invulnUntil = Math.max(this.invulnUntil, now + DODGE_SAFE_MS);
    this.charge = idleCharge();
    this.fx.play('smoke', this.heroX, groundAt(this.heroX) + 4, { scale: 0.6, tint: 0xb9a8c8 });
    sfx('dodge');
  }

  private trailDodge(time: number): void {
    const active = time < this.dodgeUntil;
    this.heroSprite.setAlpha(this.heroAlpha);
    if (!active || time < this.dodgeTrailAt) return;
    this.dodgeTrailAt = time + 45;
    const ghost = this.add.image(this.heroSprite.x, this.heroSprite.y, this.heroSprite.texture.key, this.heroSprite.frame.name)
      .setOrigin(this.heroSprite.originX, this.heroSprite.originY).setFlipX(this.heroSprite.flipX)
      .setTint(SHADOW_VIOLET).setTintMode(Phaser.TintModes.FILL).setAlpha(0.45);
    this.shadowFx.addGhost(ghost, this.heroX, this.heroY);
  }

  private spawnOwnShadow(): void {
    if (this.ownShadow) {
      const old = this.ownShadow.enemy;
      this.ownShadow = null;
      const index = this.enemies.indexOf(old);
      if (index >= 0) this.enemies.splice(index, 1);
      old.node.destroy();
    }
    const { lostGold } = this;
    if (!lostGold || this.path === null) return;
    const enemy = this.makeEnemy('shoilk', lostGold.x, { hp: this.heroDamage() * 6, level: this.state.level });
    enemy.name = OWN_SHADOW;
    enemy.height = 60;
    enemy.damage = rawDamageFor(this.heroMaxHp() * 0.12, this.heroArmor());
    enemy.gold = lostGold.gold;
    enemy.label?.setText(lostGold.gold > 0 ? `${OWN_SHADOW} · ${lostGold.gold} aukso` : OWN_SHADOW).setColor('#d9b8ff').setY(-74);
    this.ownShadow = { enemy, double: new HeroDouble(this, enemy.node, enemy.sprite, this.heroKind, heroOrigin(this.heroKind)) };
  }

  private hearOwnShadow(enemy: Enemy): void {
    this.shadowHeard = true;
    this.shadowFarewell = true;
    this.facing = enemy.x >= this.heroX ? 1 : -1;
    if (Math.abs(enemy.x - this.heroX) > 120) {
      this.fx.play('smoke', enemy.x, this.floorOf(enemy) + 4, { scale: 0.8, tint: SHADOW_VIOLET });
      enemy.x = this.heroX + this.facing * 110;
      this.fx.play('smoke', enemy.x, this.floorOf(enemy) + 4, { scale: 0.8, tint: SHADOW_VIOLET });
      enemy.sprite.setFlipX(this.facing > 0);
    }
    enemy.provokedUntil = this.time.now + 60000;
    this.charge = idleCharge();
    this.save();
    sfx('dodge');
    this.playLines(ownShadowLines(this.heroName !== '', this.lostGold?.gold ?? 0), OWN_SHADOW);
  }

  private waitingShadow(enemy: Enemy): boolean {
    return !this.shadowHeard && enemy === this.ownShadow?.enemy;
  }

  private reclaimGold(enemy: Enemy): void {
    const gold = this.lostGold?.gold ?? 0;
    this.lostGold = null;
    this.state.gold += gold;
    enemy.hpBar.clear();
    enemy.label?.setVisible(false);
    this.fx.gather(this.heroX, groundAt(this.heroX) - 20, [SHADOW_VIOLET, 0xf2bf4c], 420);
    if (gold > 0) this.floating(enemy.x, this.floorOf(enemy) - 104, `+${gold} auksas`, '#F2BF4C');
    if (this.shadowFarewell) {
      this.shadowFarewell = false;
      this.showRewardBanner(OWN_SHADOW, [OWN_SHADOW_FAREWELL, ...(gold > 0 ? [`+${gold} aukso`] : [])]);
    } else this.toast(gold > 0 ? `Atsiėmei savo šešėlį ir ${gold} aukso` : 'Atsiėmei savo šešėlį');
    sfx('levelup');
    this.save(); this.refreshUi();
    enemy.respawnAt = Number.POSITIVE_INFINITY;
    this.time.delayedCall(420, () => { if (this.ownShadow?.enemy === enemy) this.spawnOwnShadow(); });
  }

  private updateSighting(time: number): void {
    if (this.sighting) { this.holdSighting(time); return; }
    if (this.sightingSeen || this.heroName !== '' || this.questStage < questStageOf(SIGHTING_FROM_QUEST)) return;
    const place = locationAt(this.heroX);
    const quiet = !this.bossArena && !this.transitioning && this.grounded && this.animMachine.state !== 'death'
      && (!this.sheet || this.sheet.classList.contains('hidden')) && time - this.lastCombatAt > SIGHTING_CALM_MS
      && !hasCampfire(place) && !this.enemyWatching();
    if (!quiet) { this.sightingCalmAt = time; return; }
    if (time - this.sightingCalmAt < 1200) return;
    const x = sightingX(this.heroX, this.facing, place.fromX, place.toX);
    if (x === null || bossLocationAtX(x) || this.enemies.some((enemy) => enemy.alive && Math.abs(enemy.x - x) < 70)) return;
    this.startSighting(x, time);
  }

  private startSighting(x: number, time: number): void {
    const side = x > this.heroX ? -1 : 1;
    const sprite = this.add.sprite(0, 0, 'taroth-idle').setOrigin((side < 0 ? 64 : 48) / 112, 66 / 72).setFlipX(side < 0)
      .setTint(0x0b0512).setTintMode(Phaser.TintModes.FILL);
    sprite.play('taroth-idle');
    const shade = this.add.ellipse(0, 2, 34, 8, 0x000000, 0.5);
    const eyes = [9, 13].map((offset) => this.add.rectangle(offset * side, -46, 2, 2, 0xffd98a));
    const node = this.add.container(x - this.camX, this.groundScreenY + groundAt(x), [shade, sprite, ...eyes]).setDepth(16).setAlpha(0);
    const dark = this.add.rectangle(0, 0, 4000, 4000, 0x070512, 1).setOrigin(0, 0).setScrollFactor(0).setDepth(15).setAlpha(0);
    this.tweens.add({ targets: dark, alpha: 0.55, duration: 900 });
    this.tweens.add({ targets: node, alpha: 1, duration: 900, delay: 500 });
    this.sighting = { x, until: time + SIGHTING_MS, node, dark, outline: new RareOutline(this, node, sprite) };
    this.auto = false;
  }

  private holdSighting(time: number): void {
    const { sighting } = this;
    if (!sighting) return;
    sighting.node.setPosition(sighting.x - this.camX, this.groundScreenY + groundAt(sighting.x));
    sighting.outline.sync(time);
    const reached = Math.abs(this.heroX - sighting.x) < SIGHTING_NEAR;
    if (time < sighting.until && !reached && !this.bossArena && !this.transitioning) return;
    this.sighting = null;
    this.sightingSeen = true;
    this.save();
    sfx('dodge');
    this.fx.play('smoke', sighting.x, groundAt(sighting.x) + 4, { scale: 1.1, tint: SHADOW_VIOLET });
    this.tweens.killTweensOf([sighting.node, sighting.dark]);
    sighting.node.destroy();
    this.tweens.add({ targets: sighting.dark, alpha: 0, duration: 1400, onComplete: () => sighting.dark.destroy() });
  }

  private enemyWatching(): boolean {
    return this.enemies.some((enemy) => this.isFoe(enemy) && !this.isCalmRare(enemy)
      && Math.abs(enemy.x - this.heroX) < (enemy.behaviour === 'boss' ? 340 : enemy.behaviour === 'pinecone' ? 270 : 190)
      && Math.abs(this.heroY - this.floorOf(enemy)) < 90);
  }

  private isCalmRare(enemy: Enemy): boolean {
    return enemy.rare !== null && this.time.now >= enemy.provokedUntil;
  }

  private buildRareMobs(): void {
    for (const rare of RARE_MOBS) {
      const enemy = this.makeEnemy(rare.kind, rare.x, { scale: rare.scale, hp: Math.round(mobStats(rare.kind, rare.x).maxHp * rare.hpMult) });
      enemy.name = rare.name;
      enemy.damage = Math.round(enemy.damage * rare.damageMult);
      enemy.gold = Math.round(enemy.gold * rare.goldMult);
      enemy.label?.setText(`${rare.name} Lv ${enemy.level}`).setColor('#d9b8ff').setFontSize(17);
      enemy.rare = new RareOutline(this, enemy.node, enemy.sprite);
    }
  }

  private heroGround = (): { readonly x: number; readonly y: number } => ({ x: this.heroX, y: this.standAt(this.heroX) });

  private shadowInReach(): boolean {
    return this.shadowDrop !== null && Math.abs(this.shadowDrop.x - this.heroX) < 70;
  }

  private clearShadowDrop(): void {
    this.shadowDrop = null;
    this.shadowFx.hideDrop();
  }

  private gainShadow(def: ShadowDef): void {
    if (!collectShadow(this.shadows, def.id)) return;
    this.showRewardBanner(`Šešėlis: ${def.name}`, [`${def.skillName}. ${def.description}`,
      this.shadows.equipped === def.id ? 'Uždėtas. Keisti gali lange „Herojus“' : 'Uždėk jį lange „Herojus“']);
    sfx('levelup');
    this.refreshShadow();
    this.save();
  }

  private takeShadow(): void {
    const drop = this.shadowDrop;
    if (!drop) return;
    this.fx.gather(this.heroX, groundAt(this.heroX) - 20, [SHADOW_VIOLET, 0x2a1240], 360);
    this.clearShadowDrop();
    this.gainShadow(drop.def);
  }

  private grantUnreachableShadows(): void {
    for (const def of unreachableShadows(this.shadows, this.defeatedBosses)) this.gainShadow(def);
  }

  private leaveShadow(enemy: Enemy): void {
    const def = shadowFrom(enemy.kind, enemy.rare !== null, this.shadows);
    if (!def) return;
    if (isMainBoss(enemy.kind)) { this.time.delayedCall(3400, () => this.grantUnreachableShadows()); return; }
    const gate = BOSS_LOCATIONS.find((entry) => entry.kind === enemy.kind);
    const x = gate ? Phaser.Math.Clamp(enemy.x, gate.arenaFromX + 60, gate.arenaToX - 60) : enemy.x;
    this.shadowDrop = { def, x };
    this.shadowFx.showDrop(def, x, groundAt(x));
    this.time.delayedCall(900, () => { if (this.shadowDrop?.def === def) this.toast('Ant žemės liko šešėlis. Prieik ir pasiimk'); });
  }

  private refreshShadow(): void {
    const def = shadowById(this.shadows.equipped);
    this.shadowGuardUntil = 0;
    this.shadowFx.cancel();
    if (!this.shadowBtn) return;
    this.shadowBtn.classList.toggle('hidden', !def);
    if (!def) return;
    this.shadowBtn.innerHTML = `${shadowIconHtml(def)}<span class="sa-skill-cd"></span>`;
    this.shadowBtn.title = `${def.skillName}: ${def.description}`;
    this.shadowBtn.setAttribute('aria-label', this.shadowBtn.title);
  }

  private useShadow(): void {
    const def = shadowById(this.shadows.equipped);
    if (!def || this.transitioning || this.animMachine.state === 'death' || this.time.now < this.shadowAt) return;
    if (this.sheet && !this.sheet.classList.contains('hidden')) return;
    if (!this.grounded || this.time.now < this.mineUntil || this.time.now < this.skillCastUntil) return;
    const { skill } = def;
    const target = skill.type === 'guard' ? null : this.nearestEnemy(skill.range);
    if (skill.type !== 'guard' && !target) { this.toast(skill.type === 'quake' ? 'Nėra priešo aplink' : 'Nėra priešo šalia'); return; }
    this.shadowAt = this.time.now + def.cooldownMs;
    this.charge = idleCharge();
    this.skillCastUntil = this.time.now + SHADOW_FORM_MS[skill.type];
    if (skill.type !== 'guard') this.invulnUntil = Math.max(this.invulnUntil, this.skillCastUntil);
    sfx('door');
    if (skill.type === 'guard') {
      this.shadowGuardUntil = this.time.now + skill.durationMs;
      this.shadowFx.guard(def, this.heroGround, this.facing);
      return;
    }
    const amount = Math.round(this.heroDamage() * skill.multiplier);
    if (skill.type === 'quake') {
      this.shadowFx.quake(def, this.heroGround, this.facing, () => {
        const y = groundAt(this.heroX);
        this.fx.groundMark(this.heroX, y, skill.range, SHADOW_VIOLET, 420);
        this.fx.shards(this.heroX, y - 16, [SHADOW_VIOLET, 0x2a1240, 0xe8d4ff], 26, skill.range, 520);
        this.cameras.main.shake(160, 0.006);
        sfx('bossHit');
        for (const enemy of [...this.enemies]) if (this.isFoe(enemy, skill.range) && Math.abs(enemy.x - this.heroX) <= skill.range) this.damageEnemy(enemy, amount, true);
      });
      return;
    }
    if (!target) return;
    this.facing = target.x >= this.heroX ? 1 : -1;
    this.shadowFx.pounce(def, this.heroGround, () => ({ x: target.x, y: groundAt(target.x) }), this.facing, () => {
      if (!this.isFoe(target)) return;
      sfx('hit');
      this.damageEnemy(target, amount, false);
      if (!target.alive) return;
      const until = this.time.now + skill.stunMs;
      if (target.behaviour === 'boss') { target.slowUntil = Math.max(target.slowUntil, until); return; }
      target.staggerUntil = until;
      target.strikeAt = 0; target.hookAt = 0; target.fuseAt = 0;
      this.floating(target.x, groundAt(target.x) - target.height - 40, 'Sustabdytas', '#d9b8ff', 20, skill.stunMs);
    });
  }

  private absorbHit(): void {
    this.shadowGuardUntil = 0;
    this.invulnUntil = Math.max(this.invulnUntil, this.time.now + 120);
    this.floating(this.heroX, this.heroY - 84, 'Sugerta', '#d9b8ff');
    this.fx.shards(this.heroX, this.heroY - 34, [SHADOW_VIOLET, 0x2a1240], 18, 60, 420);
    sfx('hit');
  }

  private updateShadow(time: number): void {
    for (const enemy of this.enemies) enemy.rare?.sync(time);
    this.ownShadow?.double.sync();
    this.trailDodge(time);
    if (this.shadowDrop && locationAt(this.shadowDrop.x).id !== locationAt(this.heroX).id) this.clearShadowDrop();
    const guarded = time < this.shadowGuardUntil && this.animMachine.state !== 'death';
    this.veitarOutline?.sync(time);
    this.guardOutline.setVisible(guarded);
    if (guarded) this.guardOutline.sync(time);
    const def = shadowById(this.shadows.equipped);
    const cd = this.shadowBtn?.querySelector<HTMLSpanElement>('.sa-skill-cd');
    if (!def || !cd) return;
    const remaining = Math.max(0, this.shadowAt - time);
    cd.style.height = `${Math.min(100, Math.round(remaining / def.cooldownMs * 100))}%`;
    cd.textContent = remaining > 0 ? String(Math.ceil(remaining / 1000)) : '';
  }

  private renderShadowsPanel(): void {
    if (!this.sheetBody) return;
    renderShadows(this.sheetBody, {
      state: this.shadows, inCombat: this.panelInCombat,
      onEquip: (id) => {
        if (!equipShadow(this.shadows, id, this.panelInCombat)) return;
        sfx('click');
        this.refreshShadow(); this.save(); this.renderHeroPanel();
      },
    });
  }

  private bindHeroTabs(): void {
    this.sheetBody?.querySelectorAll<HTMLButtonElement>('[data-hero-tab]').forEach((button) =>
      button.addEventListener('click', () => {
        this.heroTab = button.dataset['heroTab'] === 'shadows' ? 'shadows' : 'gear';
        sfx('click'); this.renderHeroPanel();
      }));
  }

  override update(time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs, 50) / 1000;
    this.endHitstop(time);
    if (this.sheet && !this.sheet.classList.contains('hidden')) { this.positionWorld(); return; }
    // Slow automatic HP regeneration: faster out of combat, a trickle in it.
    const aggroed = this.enemyWatching();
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
    move = resolveMove(wantLeft, wantRight, this.lastMoveDir);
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
      if (quest?.event === 'talk') questX = this.npcNamed(quest.target)?.x ?? null;
      else if (quest?.event === 'interact' || (quest?.event === 'collect' && quest.target === 'sakai')) {
        questX = this.interacts.filter((point) => !point.done && point.target === quest.target)
          .sort((a, b) => Math.abs(a.x - this.heroX) - Math.abs(b.x - this.heroX))[0]?.x ?? null;
      }
      if (this.questStage >= VEIKAI_STAGE && this.questStage < QUEST_DONE_STAGE && this.heroX < 15400 && !this.bossArena) { this.travelTo('veikai'); return; }
      const nearby = this.nearestEnemy(460);
      if (this.shadowDrop && !nearby) questX = this.shadowDrop.x;
      const questEnemy = quest && (quest.event === 'kill' || quest.event === 'collect')
        ? this.enemies.filter((enemy) => enemy.alive && !this.isCalmRare(enemy) && !enemy.perch && enemy !== this.ownShadow?.enemy && (quest.event === 'collect' ? enemy.drop === quest.target : enemy.kind === quest.target))
          .sort((a, b) => Math.abs(a.x - this.heroX) - Math.abs(b.x - this.heroX))[0] ?? null
        : null;
      const enemy = questX !== null && !nearby ? null : (nearby ?? questEnemy);
      if (questX !== null && !enemy) {
        // Auto walks up to a quest NPC but never opens dialogue — talking
        // needs a manual press standing next to the person.
        const action = autoQuestAction(quest?.event === 'talk' && !this.shadowDrop ? 'talk' : 'interact', this.heroX, questX);
        if (action === 'move-left') move = -1;
        else if (action === 'move-right') move = 1;
        else if (action === 'interact' && time > this.autoInteractAt) { this.autoInteractAt = time + 1200; this.contextAction(); }
      } else if (enemy) {
        const dist = enemy.x - this.heroX;
        const stopAt = this.heroKind === 'assassin' ? 62 : this.heroKind === 'mage' ? 150 : 240;
        // Quest foe in the next sub-location / off-screen: Auto only walks
        // toward it (crossing the edge enters that location) — it never
        // stops and shoots before the enemy is visible in this location.
        if (enemy.behaviour === 'boss' && time < this.hazard.until && Math.abs(this.heroX - this.hazard.x) < 82) {
          const arena = bossLocationAtX(this.heroX);
          const away = this.heroX === this.hazard.x ? -Math.sign(dist) : Math.sign(this.heroX - this.hazard.x);
          const wall = arena ? (away > 0 ? arena.arenaToX - this.hazard.x : this.hazard.x - arena.arenaFromX) < 110 : false;
          move = wall ? -away : away;
        } else if (enemy.behaviour === 'boss' && enemy.bossMode === 'tele' && Math.abs(dist) < enemy.attackRange + 60) move = -Math.sign(dist);
        else if (!this.isFoe(enemy) || Math.abs(dist) > stopAt) move = Math.sign(dist);
        else {
          const marks = this.marksOf(enemy);
          const ready = [0, 1, 2].map((i) => time >= (this.skillAt[i] ?? 0));
          const unlocked = [0, 1, 2].map((i) => skillUnlocked(this.heroKind, i, this.state.level));
          const pick = this.heroKind === 'assassin' ? assassinAutoSkill(marks, ready, unlocked)
            : this.heroKind === 'archer' ? archerAutoSkill(marks, ready, unlocked)
            : mageAutoSkill(marks, ready, unlocked);
          if (pick >= 0 && Math.abs(dist) <= (SKILLS[this.heroKind][pick]?.range ?? 0)) this.useSkill(pick);
          else if (time >= this.attackAt && this.contextKind() === 'attack' && !(enemy.kind === 'veitar' && enemy.bossMode === 'name')) this.contextAction();
        }
        if (Math.abs(dist) > stopAt && groundAt(this.heroX + move * 30) < this.heroY - 24 && this.grounded) this.jump();
      }
    }
    if (time < this.mineUntil || time < this.skillCastUntil) move = 0;
    if (this.aiming && this.grounded) move = 0;
    const dodging = time < this.dodgeUntil;
    if (dodging) move = this.dodgeDir;
    if (!this.bossArena && !this.transitioning && time >= this.skillCastUntil && this.animMachine.state !== 'death') {
      const gate = bossLocationAtX(this.heroX);
      const boss = gate ? this.enemies.find((enemy) => enemy.kind === gate.kind) : undefined;
      if (gate && boss?.alive) {
        const side = this.heroX - gate.arenaFromX <= gate.arenaToX - this.heroX ? 1 : -1;
        if (bossLocationStatus(gate, this.progress()).unlocked) this.enterBossArena(gate, side);
        else {
          this.heroX = side > 0 ? gate.arenaFromX - 6 : gate.arenaToX + 6;
          this.heroY = groundAt(this.heroX);
        }
      }
    }
    if (move !== 0) {
      this.facing = move;
      let nextX = Phaser.Math.Clamp(this.heroX + move * 215 * (dodging ? DODGE_PACE : time < this.heroSlowUntil ? 0.45 : 1) * (1 + this.effects().moveSpeedPct + gearTotals(this.gear).moveSpeedPct + (time < this.rushUntil ? this.effects().killRushPct : 0)) * dt, 50, WORLD_W - 50);
      const progress = this.progress();
      for (const gate of BOSS_LOCATIONS) {
        const status = bossLocationStatus(gate, progress);
        // A still-locked boss cannot be entered early — walking into its
        // gate just says what is missing.
        if (!status.unlocked && !this.bossArena
          && ((this.heroX < bossTriggerX(gate) && nextX >= bossTriggerX(gate))
            || (this.heroX > gate.arenaToX && nextX <= gate.arenaToX))) {
          nextX = this.heroX < bossTriggerX(gate) ? bossTriggerX(gate) - 4 : gate.arenaToX + 4;
          if (this.time.now >= this.bossToastAt) {
            this.bossToastAt = this.time.now + 3000;
            this.toast(lockedBossMessage(status));
          }
        }
        // The gate of a live boss stops the hero; the action button enters.
        const boss = this.enemies.find((enemy) => enemy.kind === gate.kind);
        const side = arenaCrossingSide(gate, this.heroX, nextX,
          status.unlocked, boss?.alive ?? false, this.bossArena !== null);
        if (side !== null) {
          nextX = gateEdgeX(gate, side) - side * 4;
          if (this.auto) this.enterBossArena(gate, side);
          else this.askToEnter(gate);
          break;
        }
      }
      if (this.bossArena) {
        const gate = BOSS_LOCATIONS.find((entry) => entry.kind === this.bossArena?.kind);
        if (gate) nextX = clampArenaHeroX(gate, nextX);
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
    let ground = this.standAt(this.heroX);
    if (this.grounded && ground - this.heroY > 30) { this.grounded = false; this.vy = 0; this.airJumps = AIR_JUMPS; }
    if (!this.grounded || this.heroY < ground) {
      this.vy += 1550 * dt;
      ground = this.vy >= 0 ? this.standAt(this.heroX) : groundAt(this.heroX);
      this.heroY += this.vy * dt;
      if (this.heroY >= ground) { this.heroY = ground; this.vy = 0; this.grounded = true; }
    } else {
      this.heroY += (ground - this.heroY) * Math.min(1, dt * 16);
      if (Math.abs(ground - this.heroY) < 0.5) this.heroY = ground;
    }
    this.updateFinisher(this.time.now);
    this.updatePerches();
    this.updateMorvena(time, dt);
    this.heroSprite.setOrigin(...heroOrigin(this.heroKind));
    const animState = resolveAnim(this.animMachine,
      { moving: move !== 0, grounded: this.grounded, dead: this.animMachine.state === 'death' }, time);
    if (animState === 'jump') {
      this.heroSprite.stop();
      if (this.heroKind !== 'mage') this.heroSprite.setTexture(`${this.heroKind}-jump`, assassinJumpFrame(this.vy, this.flipUntil - time));
      else this.heroSprite.setTexture(`${this.heroKind}-run`, jumpFrame(this.vy, this.heroKind));
    } else if (this.heroKind !== 'mage' && time < this.dodgeUntil && (animState === 'run' || animState === 'idle')) {
      this.heroSprite.stop();
      this.heroSprite.setTexture(`${this.heroKind}-roll`, rollFrame(this.dodgeUntil - time, DODGE_MS));
    } else if (this.aiming && (animState === 'run' || animState === 'idle')) {
      this.showAim();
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
      if (enemy === this.morvenaEnemy) continue;
      if (enemy !== this.ownShadow?.enemy && this.isFoe(enemy) && recordSeen(this.codex, enemy.kind)) this.save();
      if (!enemy.alive) {
        if (enemy.kind === 'veitar') continue;
        // Bosses return after the hero leaves their sub-location, or
        // after 120 s away from the arena — never while nearby, so a
        // defeated boss is fightable again on re-entering its area.
        const gate = enemy.behaviour === 'boss'
          ? BOSS_LOCATIONS.find((entry) => entry.kind === enemy.kind) : undefined;
        const back = mainBossGone(enemy.kind, this.defeatedBosses) || enemy.kind === this.guardAlreadyBeaten() ? false : gate
          ? bossRespawnReady({
            now: time, respawnAt: enemy.respawnAt, heroX: this.heroX, homeX: enemy.homeX,
            arenaFromX: gate.arenaFromX, arenaToX: gate.arenaToX,
            heroLocationId: locationAt(this.heroX).id,
            bossLocationId: locationAt(enemy.homeX).id,
          })
          : respawnReady(time, enemy.respawnAt, this.heroX, enemy.homeX);
        if (back) {
          enemy.alive = true; enemy.hp = enemy.maxHp; enemy.x = enemy.homeX; enemy.fuseAt = 0;
          enemy.attackAt = 0; enemy.lanternAt = 0; enemy.strikeAt = 0;
          this.clearMarks(enemy); this.setSunk(enemy, 0); enemy.hookAt = 0;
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
      if (enemy === this.morvenaEnemy) continue;
      if (enemy.behaviour === 'boss') { this.updateBoss(enemy, time, dt); continue; }
      if (isFrozenAt(enemy.frozenUntil, time)) {
        if (enemy.sprite.anims.isPlaying) enemy.sprite.anims.pause();
        continue; // frozen solid 1.5 s, visually frozen too
      }
      if (enemy.sprite.anims.isPaused) enemy.sprite.anims.resume();
      if (this.waitingShadow(enemy)) {
        enemy.sprite.setFlipX(dist < 0);
        if (Math.abs(dist) < 120 && this.grounded && this.animMachine.state !== 'death' && !this.transitioning && !bossLocationAtX(this.heroX)) this.hearOwnShadow(enemy);
        continue;
      }
      if (time < enemy.staggerUntil) continue;
      if (enemy.strikeAt > 0) {
        if (time >= enemy.strikeAt) {
          enemy.strikeAt = 0;
          if (Math.abs(dist) <= enemy.attackRange + 12 && Math.abs(this.heroY - this.floorOf(enemy)) < 60) this.hurtHero(enemy.damage);
        }
        continue;
      }
      const provoked = time < enemy.provokedUntil && this.animMachine.state !== 'death'
        && !this.transitioning && !bossLocationAtX(this.heroX);
      const aggroRange = provoked ? Infinity : enemy.behaviour === 'pinecone' ? 270 : 190;
      if (enemy.homeX > 16700 && this.updateRenumMob(enemy, time, dist, provoked || (this.isFoe(enemy) && Math.abs(dist) < 260))) continue;
      const chase = enemy.speed * (provoked && Math.abs(dist) > 120 ? PROVOKED_PACE : 1);
      if (enemy.behaviour === 'explode' && enemy.fuseAt > 0) {
        // Fused: swell and flash, then explode (hero can run out of radius)
        const left = Math.max(0, enemy.fuseAt - time);
        enemy.sprite.setScale(enemy.scale * (1 + (1 - left / ORUILK_FUSE_MS) * 0.45));
        if (Math.floor(time / 90) % 2 === 0) enemy.sprite.setTint(0xffa63d);
        else enemy.sprite.clearTint();
        if (time >= enemy.fuseAt) this.explodeOruilk(enemy);
      } else if (enemy.kind === 'veigra' && !provoked && Math.abs(dist) < 300 && this.facing === Math.sign(dist)) {
        if (enemy.sprite.anims.currentAnim?.key !== 'veigra-idle') enemy.sprite.play('veigra-idle', true);
      } else if ((provoked || (!enemy.rare && this.isFoe(enemy))) && Math.abs(dist) < aggroRange && (provoked || Math.abs(this.heroY - this.floorOf(enemy)) < 90)) {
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
            enemy.x += (action === 'retreat' ? -Math.sign(dist) : Math.sign(dist)) * chase * freezeSpeedFactor(enemy.frozenUntil, enemy.slowUntil, time, false) * dt;
            if (enemy.sprite.anims.currentAnim?.key !== `${enemy.kind}-run`) enemy.sprite.play(`${enemy.kind}-run`, true);
          }
        } else if (enemy.behaviour === 'explode' && oruilkShouldFuse(dist)) {
          enemy.fuseAt = time + ORUILK_FUSE_MS;
          enemy.sprite.play('oruilk-attack', true);
        } else if (Math.abs(dist) > enemy.attackRange) {
          enemy.x += Math.sign(dist) * chase * freezeSpeedFactor(enemy.frozenUntil, enemy.slowUntil, time, false) * dt;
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
        if (other !== enemy && other.alive && other.behaviour !== 'boss' && other.perch?.id === enemy.perch?.id && Math.abs(gap) < (enemy.homeX > 16700 ? RENUM_SPACING : MOB_SPACING)) {
          enemy.x += (gap === 0 ? (enemy.homeX >= other.homeX ? 1 : -1) : Math.sign(gap)) * 34 * dt;
        }
      }
      if (enemy.perch) { enemy.x = Phaser.Math.Clamp(enemy.x, enemy.perch.x - enemy.perch.width / 2 + 20, enemy.perch.x + enemy.perch.width / 2 - 20); continue; }
      enemy.x = Phaser.Math.Clamp(enemy.x, enemy.homeX > 16700 ? Math.max(RENUM_SAFE_X, place.fromX + 24) : place.fromX + 24, place.toX - 24);
    }
    this.updateWaves(time, dt);
    for (const ore of this.ores) {
      if (ore.hp <= 0 && time >= ore.respawnAt) {
        ore.hp = ore.maxHp;
        const size = oreDisplaySize(ore.hp, ore.maxHp, ore.node.width, ore.node.height);
        ore.node.setDisplaySize(size.width, size.height).setVisible(true);
        ore.crack.clear(); ore.crack.setVisible(true);
      }
    }
    // Context action icon + skill cooldowns
    const kind = this.contextKind();
    const shield = this.bossFight() && this.time.now < this.shieldUntil;
    this.actionBtn?.classList.toggle('parry-now', shield);
    const icon = shield ? SHIELD_ICON : kind === 'interact' && !this.nearestInteract() && !this.shadowInReach() && this.nearestGate() ? ICONS.gate : kind === 'talk' || kind === 'interact' ? TALK_ICON : kind === 'mine' ? ICONS.pickaxe : this.weaponIcon();
    if (this.actionBtn && this.actionBtn.dataset['icon'] !== icon) {
      this.actionBtn.dataset['icon'] = icon;
      this.actionBtn.innerHTML = icon;
    }
    for (const enemy of this.enemies) {
      if (enemy.marks > 0 && time >= enemy.markUntil) this.clearMarks(enemy);
    }
    const anyFullMarks = this.enemies.some((e) => this.isFoe(e) && this.marksOf(e) >= MARK_MAX);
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
    this.updateShadow(time);
    this.updateVeitarQuest(time, dt);
    this.updateSighting(time);
    this.positionWorld();
  }
}
