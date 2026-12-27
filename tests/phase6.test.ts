import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MOODS, midiToFreq } from '../src/audio/sound';
import { balance } from '../src/game/balance';
import { createPlayer, derivedStats, gainXp, xpNeededForLevel } from '../src/game/logic';
import { applyOffline, computeOffline } from '../src/game/progression';
import { clampVolume, defaultSettings, parseSettings } from '../src/game/settings';
import { enemyPlacements } from '../src/game/zone1';
import { lt } from '../src/locale/lt';

// Expected hero DPS including crit average and the level-1 skill
// (2.3x every 4s adds 1.3 extra hits per cooldown).
const expectedDps = (level: number): number => {
  const player = createPlayer(240);
  player.level = level;
  const stats = derivedStats(player);
  const hit = stats.damage * (1 + stats.critChance * (stats.critMultiplier - 1));
  return hit / (stats.attackCooldownMs / 1000) + (1.3 * hit) / 4;
};

describe('phase 6 balance: first boss in 10-15 minutes, losable', () => {
  it('30 zone-1 kills give enough XP for the level-5 door, not far beyond', () => {
    const sweepXp = enemyPlacements.reduce((sum, e) => sum + balance.enemies[e.type].xp, 0);
    const xpFor30 = (sweepXp / enemyPlacements.length) * balance.boss.requiredKills;
    const player = createPlayer(240);
    gainXp(player, Math.floor(xpFor30));
    expect(player.level).toBeGreaterThanOrEqual(balance.boss.requiredLevel);
    expect(player.level).toBeLessThanOrEqual(balance.boss.requiredLevel + 1);
    // Quest XP on top still leaves the player near the gate level.
    expect(xpNeededForLevel(balance.boss.requiredLevel)).toBeGreaterThan(200);
  });

  it('modelled first-time pacing lands in the 10-15 minute window', () => {
    // Model: per kill = pure combat + travel/aggro/loot/heal overhead.
    // A first-time phone player also spends ~3 min on intro, village NPCs,
    // quests, gathering and the forge before the door.
    const sweepHp = enemyPlacements.reduce((sum, e) => sum + balance.enemies[e.type].maxHp, 0);
    const avgEnemyHp = sweepHp / enemyPlacements.length;
    const combatSecondsPerKill = avgEnemyHp / expectedDps(3);
    const overheadSecondsPerKill = 15; // walk ~320px, aggro, knockback, loot, potion/retreat pauses
    const villageAndIntroSeconds = 180;
    const totalMinutes =
      (balance.boss.requiredKills * (combatSecondsPerKill + overheadSecondsPerKill) +
        villageAndIntroSeconds) / 60;
    expect(totalMinutes).toBeGreaterThanOrEqual(10);
    expect(totalMinutes).toBeLessThanOrEqual(15);
  });

  it('golem fight lasts roughly 30-60s and can kill a level-5 hero', () => {
    const dps = expectedDps(balance.boss.requiredLevel);
    const fightSecondsAt60Uptime = balance.boss.maxHp / (dps * 0.6);
    expect(fightSecondsAt60Uptime).toBeGreaterThan(30);
    expect(fightSecondsAt60Uptime).toBeLessThan(60);

    const player = createPlayer(240);
    player.level = balance.boss.requiredLevel;
    const heroHp = derivedStats(player).maxHp;
    const slam = balance.boss.attacks.slam?.damage ?? 0;
    const laser = balance.boss.attacks.laser?.damage ?? 0;
    // Standing in telegraphs kills in a handful of hits: losable.
    expect(heroHp / slam).toBeLessThan(7);
    expect(heroHp / laser).toBeLessThan(6);
    // But one mistake is never instant death.
    expect(laser).toBeLessThan(heroHp / 3);
  });

  it('offline progress never grants door kills or boss progress', () => {
    const player = createPlayer(240);
    player.level = 5;
    const rewards = computeOffline(player, 1_000_000, 1_000_000 + 8 * 60 * 60 * 1000);
    expect(rewards.status).toBe('ready');
    applyOffline(player, rewards);
    expect(player.kills).toBe(0);
    expect(player.bossDefeated).toBe(false);
  });
});

describe('phase 6 settings', () => {
  it('parses, clamps and falls back safely', () => {
    expect(parseSettings(null)).toEqual(defaultSettings(false));
    expect(parseSettings('not json')).toEqual(defaultSettings(false));
    expect(parseSettings(null, true).reducedMotion).toBe(true);
    const parsed = parseSettings(
      JSON.stringify({ musicVolume: 2, sfxVolume: -1, muted: true, reducedMotion: true, seenIntro: true }),
    );
    expect(parsed.musicVolume).toBe(1);
    expect(parsed.sfxVolume).toBe(0);
    expect(parsed.muted).toBe(true);
    expect(parsed.seenIntro).toBe(true);
    expect(clampVolume('x', 0.5)).toBe(0.5);
  });
});

describe('phase 6 intro and sound data', () => {
  it('intro has four Lithuanian framed panels', () => {
    expect(lt.introPanels).toHaveLength(4);
    for (const panel of lt.introPanels) {
      expect(panel.title.length).toBeGreaterThan(3);
      expect(panel.text.length).toBeGreaterThan(40);
    }
    expect(lt.introSkip).toBe('Praleisti');
  });

  it('music moods are defined and midi conversion is correct', () => {
    expect(midiToFreq(69)).toBeCloseTo(440);
    expect(midiToFreq(57)).toBeCloseTo(220);
    for (const mood of Object.values(MOODS)) {
      expect(mood.roots.length).toBeGreaterThanOrEqual(4);
      expect(mood.bpm).toBeGreaterThan(50);
    }
    expect(MOODS.boss.drum).toBe(true);
    expect(MOODS.boss.bpm).toBeGreaterThan(MOODS.menu.bpm);
  });
});

describe('phase 6 PWA files', () => {
  it('manifest is installable-shaped and icons exist', () => {
    const manifest = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8')) as {
      name: string; display: string; start_url: string;
      icons: { src: string; sizes: string; purpose?: string }[];
    };
    expect(manifest.name).toBe('In the Shadows');
    expect(manifest.display).toBe('standalone');
    expect(manifest.icons.some((icon) => icon.sizes === '512x512')).toBe(true);
    expect(manifest.icons.some((icon) => icon.purpose === 'maskable')).toBe(true);
    for (const icon of manifest.icons) {
      expect(readFileSync(`public/${icon.src}`).length).toBeGreaterThan(1000);
    }
  });

  it('service worker precaches the shell and runtime-caches assets', () => {
    const sw = readFileSync('public/sw.js', 'utf8');
    expect(sw).toContain('manifest.webmanifest');
    expect(sw).toContain('/assets/');
    expect(sw).toContain('skipWaiting');
    const index = readFileSync('index.html', 'utf8');
    expect(index).toContain('manifest.webmanifest');
    expect(index).toContain('apple-touch-icon');
    expect(index).toContain('boot-loading');
  });
});
