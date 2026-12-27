import { balance } from './balance';
import type { BossAttackId, BossId } from './balance';
import { gainXp } from './logic';
import type { PlayerState } from './logic';
import { bossDefeatedFlag, doorStatusFor } from './zones';
import type { ZoneId } from './zones';

export type { BossAttackId };


export interface BossDoorStatus {
  readonly unlocked: boolean;
  readonly kills: number;
  readonly requiredKills: number;
  readonly level: number;
  readonly requiredLevel: number;
  readonly missingKills: number;
  readonly missingLevels: number;
}

export const bossDoorStatus = (player: PlayerState): BossDoorStatus => {
  const { requiredKills, requiredLevel } = balance.boss;
  const missingKills = Math.max(0, requiredKills - player.kills);
  const missingLevels = Math.max(0, requiredLevel - player.level);
  return {
    unlocked: player.bossDefeated || (missingKills === 0 && missingLevels === 0),
    kills: player.kills,
    requiredKills,
    level: player.level,
    requiredLevel,
    missingKills,
    missingLevels,
  };
};

export const canEnterBoss = (player: PlayerState, manualInteract: boolean): boolean =>
  manualInteract && bossDoorStatus(player).unlocked;

export interface BossAttackZone {
  readonly attack: BossAttackId;
  readonly x1: number;
  readonly x2: number;
  readonly jumpClearance: number;
}

export const slamZone = (bossX: number, facing: number): BossAttackZone => {
  const width = balance.boss.slamWidth;
  const inner = bossX + facing * 34;
  return {
    attack: 'slam',
    x1: Math.min(inner, inner + facing * width),
    x2: Math.max(inner, inner + facing * width),
    jumpClearance: 72,
  };
};

export const rockZone = (targetX: number): BossAttackZone => ({
  attack: 'rock',
  x1: targetX - balance.boss.rockRadius,
  x2: targetX + balance.boss.rockRadius,
  jumpClearance: 96,
});

export const laserZone = (bossX: number, facing: number): BossAttackZone => {
  const edge = facing > 0 ? balance.boss.arenaWidth : 0;
  return {
    attack: 'laser',
    x1: Math.min(bossX, edge),
    x2: Math.max(bossX, edge),
    jumpClearance: balance.boss.laserJumpClearance,
  };
};

export const attackHitsHero = (
  zone: BossAttackZone,
  heroX: number,
  jumpOffset: number,
  invulnerable: boolean,
): boolean =>
  !invulnerable &&
  heroX >= zone.x1 &&
  heroX <= zone.x2 &&
  jumpOffset < zone.jumpClearance;

const ATTACK_ORDER: readonly BossAttackId[] = ['slam', 'rock', 'laser'];

export const chooseBossAttack = (
  distance: number,
  lastAttack: BossAttackId | null,
  rng: () => number,
): BossAttackId => {
  const weights: readonly (readonly [BossAttackId, number])[] =
    distance <= 280
      ? [['slam', 0.62], ['rock', 0.18], ['laser', 0.2]]
      : distance <= 580
        ? [['slam', 0.24], ['rock', 0.4], ['laser', 0.36]]
        : [['rock', 0.55], ['laser', 0.45]];
  let roll = rng();
  let chosen: BossAttackId = weights[weights.length - 1]?.[0] ?? 'rock';
  for (const [attack, weight] of weights) {
    if (roll < weight) {
      chosen = attack;
      break;
    }
    roll -= weight;
  }
  if (chosen === lastAttack && rng() < 0.65) {
    const available = weights.map(([attack]) => attack).filter((attack) => attack !== lastAttack);
    const next = ATTACK_ORDER.find((attack) => available.includes(attack));
    if (next) chosen = next;
  }
  return chosen;
};

export interface BossVictory {
  readonly firstWin: boolean;
  readonly xp: number;
  readonly gold: number;
  readonly levelsGained: number;
}

export const applyBossVictory = (player: PlayerState): BossVictory => {
  if (player.bossDefeated) return { firstWin: false, xp: 0, gold: 0, levelsGained: 0 };
  player.bossDefeated = true;
  player.gold += balance.boss.gold;
  const levelsGained = gainXp(player, balance.boss.xp);
  return { firstWin: true, xp: balance.boss.xp, gold: balance.boss.gold, levelsGained };
};

export const zone2Unlocked = (player: PlayerState): boolean => player.bossDefeated;


export const bossAttacksFor = (bossId: BossId): readonly BossAttackId[] =>
  bossId === 1 ? ['slam', 'rock', 'laser'] : bossId === 2 ? ['cleave', 'lavaPools', 'leapSlam'] : ['axeCleave', 'spirits', 'guillotine'];

export const chooseBossAttackFor = (
  bossId: BossId,
  distance: number,
  lastAttack: BossAttackId | null,
  rng: () => number,
): BossAttackId => {
  const attacks = bossAttacksFor(bossId);
  const close = attacks[0] ?? 'slam';
  const mid = attacks[1] ?? close;
  const far = attacks[2] ?? close;
  const weights: readonly (readonly [BossAttackId, number])[] =
    distance <= 300
      ? [[close, 0.6], [mid, 0.2], [far, 0.2]]
      : distance <= 600
        ? [[close, 0.25], [mid, 0.4], [far, 0.35]]
        : [[mid, 0.55], [far, 0.45]];
  let roll = rng();
  let chosen: BossAttackId = weights[weights.length - 1]?.[0] ?? mid;
  for (const [attack, weight] of weights) {
    if (roll < weight) {
      chosen = attack;
      break;
    }
    roll -= weight;
  }
  if (chosen === lastAttack && rng() < 0.65) {
    const next = attacks.find((attack) => attack !== lastAttack && weights.some(([entry]) => entry === attack));
    if (next) chosen = next;
  }
  return chosen;
};

const zoneAround = (attack: BossAttackId, centerX: number, radius: number, jumpClearance: number): BossAttackZone => ({
  attack,
  x1: centerX - radius,
  x2: centerX + radius,
  jumpClearance,
});

const frontZone = (
  attack: BossAttackId,
  bossX: number,
  facing: number,
  width: number,
  jumpClearance: number,
): BossAttackZone => {
  const inner = bossX + facing * 30;
  return {
    attack,
    x1: Math.min(inner, inner + facing * width),
    x2: Math.max(inner, inner + facing * width),
    jumpClearance,
  };
};

export const bossAttackZones = (
  bossId: BossId,
  attack: BossAttackId,
  bossX: number,
  facing: number,
  heroX: number,
): BossAttackZone[] => {
  const boss = balance.bosses[bossId];
  if (attack === 'slam') return [slamZone(bossX, facing)];
  if (attack === 'rock') return [rockZone(heroX)];
  if (attack === 'laser') return [laserZone(bossX, facing)];
  if (attack === 'cleave') return [frontZone(attack, bossX, facing, boss.slamWidth, 84)];
  if (attack === 'lavaPools') {
    return [-300, 0, 300].map((offset) =>
      zoneAround(attack, Math.min(boss.arenaWidth - 90, Math.max(90, heroX + offset)), 105, 92),
    );
  }
  if (attack === 'leapSlam') return [zoneAround(attack, heroX, boss.rockRadius + 30, 110)];
  if (attack === 'axeCleave') return [frontZone(attack, bossX, facing, boss.slamWidth, 88)];
  if (attack === 'spirits') {
    return [-240, 0, 240].map((offset) =>
      zoneAround(attack, Math.min(boss.arenaWidth - 80, Math.max(80, heroX + offset)), 88, 96),
    );
  }
  return [zoneAround(attack, heroX, boss.rockRadius, 118)];
};

export const anyZoneHitsHero = (
  zones: readonly BossAttackZone[],
  heroX: number,
  jumpOffset: number,
  invulnerable: boolean,
): boolean => zones.some((zone) => attackHitsHero(zone, heroX, jumpOffset, invulnerable));

export const canEnterBossFor = (player: PlayerState, zoneId: ZoneId, manualInteract: boolean): boolean =>
  manualInteract && doorStatusFor(player, zoneId).unlocked;

export const applyBossVictoryFor = (player: PlayerState, bossId: BossId): BossVictory => {
  if (bossDefeatedFlag(player, bossId)) return { firstWin: false, xp: 0, gold: 0, levelsGained: 0 };
  if (bossId === 1) player.bossDefeated = true;
  else if (bossId === 2) player.boss2Defeated = true;
  else player.boss3Defeated = true;
  const boss = balance.bosses[bossId];
  player.gold += boss.gold;
  const levelsGained = gainXp(player, boss.xp);
  return { firstWin: true, xp: boss.xp, gold: boss.gold, levelsGained };
};

export const zone3Unlocked = (player: PlayerState): boolean => player.boss2Defeated;
