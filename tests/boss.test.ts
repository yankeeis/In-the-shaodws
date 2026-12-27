import { describe, expect, it } from 'vitest';
import { balance } from '../src/game/balance';
import {
  applyBossVictory,
  attackHitsHero,
  bossDoorStatus,
  canEnterBoss,
  chooseBossAttack,
  laserZone,
  rockZone,
  slamZone,
  zone2Unlocked,
} from '../src/game/boss';
import { createPlayer, parseSave, serializeSave } from '../src/game/logic';

const readyPlayer = () => {
  const player = createPlayer(4170);
  player.kills = balance.boss.requiredKills;
  player.level = balance.boss.requiredLevel;
  return player;
};

describe('boss door gate', () => {
  it('requires 30 kills and the level requirement', () => {
    expect(balance.boss.requiredKills).toBe(30);
    const fresh = createPlayer(240);
    expect(bossDoorStatus(fresh).unlocked).toBe(false);
    expect(bossDoorStatus(fresh).missingKills).toBe(30);
    expect(bossDoorStatus(fresh).missingLevels).toBe(balance.boss.requiredLevel - 1);

    const killsOnly = createPlayer(240);
    killsOnly.kills = 30;
    expect(bossDoorStatus(killsOnly).unlocked).toBe(false);

    const levelOnly = createPlayer(240);
    levelOnly.level = balance.boss.requiredLevel;
    expect(bossDoorStatus(levelOnly).unlocked).toBe(false);

    expect(bossDoorStatus(readyPlayer()).unlocked).toBe(true);
  });

  it('never enters by auto mode, only by manual interact', () => {
    const player = readyPlayer();
    player.autoMode = true;
    expect(canEnterBoss(player, false)).toBe(false);
    expect(canEnterBoss(player, true)).toBe(true);
    const locked = createPlayer(240);
    expect(canEnterBoss(locked, true)).toBe(false);
    expect(canEnterBoss(locked, false)).toBe(false);
  });

  it('stays open for rematch / zone 2 after a win', () => {
    const player = createPlayer(240);
    player.bossDefeated = true;
    expect(bossDoorStatus(player).unlocked).toBe(true);
    expect(zone2Unlocked(player)).toBe(true);
    expect(zone2Unlocked(createPlayer(240))).toBe(false);
  });
});

describe('boss attacks', () => {
  it('has three telegraphed attacks with dodgeable windups', () => {
    const attacks = Object.values(balance.boss.attacks);
    expect(attacks).toHaveLength(3);
    for (const attack of attacks) {
      expect(attack.windupMs).toBeGreaterThanOrEqual(850);
      expect(attack.damage).toBeGreaterThan(0);
      expect(attack.recoveryMs).toBeGreaterThan(0);
    }
    expect(balance.boss.maxHp).toBeGreaterThan(balance.enemies.skeleton.maxHp * 4);
  });

  it('chooses slam up close and never slam at long range', () => {
    expect(chooseBossAttack(120, null, () => 0)).toBe('slam');
    for (const roll of [0, 0.3, 0.54, 0.56, 0.9, 0.999]) {
      expect(chooseBossAttack(900, null, () => roll)).not.toBe('slam');
    }
    expect(chooseBossAttack(900, null, () => 0)).toBe('rock');
    expect(chooseBossAttack(900, null, () => 0.9)).toBe('laser');
  });

  it('avoids repeating the same attack back to back', () => {
    const rolls = [0, 0.1];
    expect(chooseBossAttack(120, 'slam', () => rolls.shift() ?? 0)).not.toBe('slam');
  });

  it('slam zone is in front of the boss and can be dodged or jumped', () => {
    const zone = slamZone(1000, -1);
    expect(zone.x2).toBeLessThan(1000);
    expect(attackHitsHero(zone, 850, 0, false)).toBe(true);
    expect(attackHitsHero(zone, 1100, 0, false)).toBe(false);
    expect(attackHitsHero(zone, 850, 0, true)).toBe(false);
    expect(attackHitsHero(zone, 850, zone.jumpClearance, false)).toBe(false);
  });

  it('rock zone is centred on the marked target', () => {
    const zone = rockZone(500);
    expect(attackHitsHero(zone, 500, 0, false)).toBe(true);
    expect(attackHitsHero(zone, 500 + balance.boss.rockRadius + 1, 0, false)).toBe(false);
    expect(attackHitsHero(zone, 500, 0, true)).toBe(false);
  });

  it('laser covers the boss side and is cleared by jumping', () => {
    const zone = laserZone(1000, -1);
    expect(attackHitsHero(zone, 300, 0, false)).toBe(true);
    expect(attackHitsHero(zone, 1300, 0, false)).toBe(false);
    expect(attackHitsHero(zone, 300, balance.boss.laserJumpClearance, false)).toBe(false);
    expect(attackHitsHero(zone, 300, 0, true)).toBe(false);
  });
});

describe('boss victory', () => {
  it('pays the reward once and unlocks zone 2', () => {
    const player = readyPlayer();
    const goldBefore = player.gold;
    const victory = applyBossVictory(player);
    expect(victory.firstWin).toBe(true);
    expect(victory.gold).toBe(balance.boss.gold);
    expect(victory.xp).toBe(balance.boss.xp);
    expect(player.gold).toBe(goldBefore + balance.boss.gold);
    expect(player.bossDefeated).toBe(true);
    expect(zone2Unlocked(player)).toBe(true);

    const again = applyBossVictory(player);
    expect(again).toEqual({ firstWin: false, xp: 0, gold: 0, levelsGained: 0 });
    expect(player.gold).toBe(goldBefore + balance.boss.gold);
  });

  it('bossDefeated round-trips in the save and defaults off for old saves', () => {
    const player = readyPlayer();
    applyBossVictory(player);
    const parsed = parseSave(serializeSave(player, 42), 240);
    expect(parsed?.bossDefeated).toBe(true);
    const oldSave = parseSave(JSON.stringify({ version: 1, level: 3, kills: 12 }), 240);
    expect(oldSave?.bossDefeated).toBe(false);
  });
});
