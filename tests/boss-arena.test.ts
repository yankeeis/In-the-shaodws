import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { BOSS_LOCATIONS, LOCATIONS } from '../src/game/locations';
import {
  BOSS_INTROS, BOSS_INTRO_TIMING, arenaCameraX, arenaCrossingSide, arenaEntryX,
  arenaReturnX, gateInReach, spotBeforeGate, bossArenaContent, bossGraveVisible, bossLocationAtX,
  bossTriggerX, bossVisibleInWorld, clampArenaHeroX, insideArena,
} from '../src/game/boss-arena';

describe('separate boss location flow', () => {
  it('every boss/mini has its own location, invisible trigger and return spot', () => {
    expect(BOSS_LOCATIONS.length).toBe(9);
    for (const gate of BOSS_LOCATIONS) {
      expect(bossTriggerX(gate)).toBe(gate.arenaFromX);
      expect(arenaEntryX(gate, 1)).toBeGreaterThan(gate.arenaFromX);
      expect(arenaEntryX(gate, 1)).toBeLessThan(gate.arenaToX);
      expect(arenaEntryX(gate, -1)).toBeLessThan(gate.arenaToX);
      expect(arenaEntryX(gate, -1)).toBeGreaterThan(gate.arenaFromX);
      // Return spot is outside every boss location (mini/main sit back-to-back).
      for (const side of [1, -1] as const) {
        const back = arenaReturnX(gate, side);
        expect(bossLocationAtX(back), `${gate.kind} return ${side}`).toBeUndefined();
      }
      expect(arenaReturnX(gate, 1)).toBeLessThan(gate.arenaFromX);
      expect(bossArenaContent(gate, 'Lokacija').title).toBe(gate.name);
    }
  });
  it('walking into the invisible trigger of a live unlocked boss starts the arena', () => {
    const gate = BOSS_LOCATIONS[0]!;
    expect(arenaCrossingSide(gate, gate.arenaFromX - 5, gate.arenaFromX + 5, true, true, false)).toBe(1);
    expect(arenaCrossingSide(gate, gate.arenaToX + 5, gate.arenaToX - 5, true, true, false)).toBe(-1);
    expect(arenaCrossingSide(gate, gate.arenaFromX - 5, gate.arenaFromX + 5, false, true, false)).toBeNull(); // locked
    expect(arenaCrossingSide(gate, gate.arenaFromX - 5, gate.arenaFromX + 5, true, false, false)).toBeNull(); // dead: grave only, walk through
    expect(arenaCrossingSide(gate, gate.arenaFromX - 5, gate.arenaFromX + 5, true, true, true)).toBeNull(); // already in
    expect(arenaCrossingSide(gate, gate.arenaFromX - 50, gate.arenaFromX - 5, true, true, false)).toBeNull();
  });
  it('the gate is reached from outside only, and a lost shadow waits well before it', () => {
    for (const gate of BOSS_LOCATIONS) {
      expect(gateInReach(gate, gate.arenaFromX - 4)).toBe(1);
      expect(gateInReach(gate, gate.arenaToX + 4)).toBe(-1);
      expect(gateInReach(gate, (gate.arenaFromX + gate.arenaToX) / 2)).toBeNull();
      expect(gateInReach(gate, gate.arenaFromX - 200)).toBeNull();
      const spot = spotBeforeGate(arenaReturnX(gate, 1), 1);
      expect(bossLocationAtX(spot), gate.kind).toBeUndefined();
      expect(gate.arenaFromX - spot, gate.kind).toBeGreaterThanOrEqual(200);
    }
  });
  it('hero and camera stay locked inside the arena', () => {
    const gate = BOSS_LOCATIONS[1]!; // Orunash 4200-4600
    expect(clampArenaHeroX(gate, 1000)).toBe(gate.arenaFromX + 24);
    expect(clampArenaHeroX(gate, 9999)).toBe(gate.arenaToX - 24);
    const cam = arenaCameraX(gate, gate.arenaToX - 30, 390, 0.36);
    expect(cam).toBeLessThanOrEqual(gate.arenaToX - 390 + 1);
    expect(cam).toBeGreaterThanOrEqual(gate.arenaFromX - 1);
  });
  it('travel tablets and secrets sit outside boss locations', () => {
    for (const location of LOCATIONS) {
      expect(bossLocationAtX(location.tabletX), `${location.id} tablet`).toBeUndefined();
      expect(bossLocationAtX(location.secretX), `${location.id} secret`).toBeUndefined();
      expect(bossLocationAtX(location.spawnX), `${location.id} spawn`).toBeUndefined();
    }
  });
});

describe('per-boss intro animation', () => {
  it('each of the 8 bosses has its own epithet, motion and sprite strip', () => {
    const epithets = new Set<string>(); const motions = new Set<string>(); const files = new Set<string>();
    for (const gate of BOSS_LOCATIONS) {
      const intro = BOSS_INTROS[gate.kind]!;
      expect(intro, gate.kind).toBeDefined();
      epithets.add(intro.epithet); motions.add(intro.motion); files.add(intro.spriteFile);
      expect(existsSync(`public/${intro.spriteFile}`), intro.spriteFile).toBe(true);
      const content = bossArenaContent(gate, 'Lokacija');
      expect(content.subtitle).toContain(intro.epithet);
      expect(content.subtitle).toContain('Lokacija');
    }
    expect(epithets.size).toBe(9); expect(motions.size).toBe(9); expect(files.size).toBe(9);
    expect(BOSS_INTRO_TIMING.totalMs).toBeGreaterThan(BOSS_INTRO_TIMING.swapMs);
  });
});

describe('bosses hidden in the open world; grave only after the kill', () => {
  it('nothing shows outside; boss appears only inside its own arena', () => {
    const kinds = new Set(BOSS_LOCATIONS.map((gate) => gate.kind));
    for (const gate of BOSS_LOCATIONS) {
      expect(bossVisibleInWorld(gate.kind, kinds, null), gate.kind).toBe(false);
      expect(bossVisibleInWorld(gate.kind, kinds, 'kitas'), gate.kind).toBe(false);
      expect(bossVisibleInWorld(gate.kind, kinds, gate.kind), gate.kind).toBe(true);
      expect(insideArena(gate, gate.arenaFromX - 1)).toBe(false);
      expect(insideArena(gate, gate.arenaFromX + 10)).toBe(true);
    }
    expect(bossVisibleInWorld('shoilk', kinds, null)).toBe(true); // normal mobs stay
  });
  it('after the kill only grave/bones remain, seen only from inside', () => {
    for (const gate of BOSS_LOCATIONS) {
      const inside = (gate.arenaFromX + gate.arenaToX) / 2;
      const outside = gate.arenaFromX - 30;
      // Alive: no grave anywhere.
      expect(bossGraveVisible({ bossAlive: true, heroX: inside, gate, mainGone: false })).toBe(false);
      // Dead mini: bones inside until it returns; main: grave forever once gone.
      expect(bossGraveVisible({ bossAlive: false, heroX: inside, gate, mainGone: !gate.mini })).toBe(true);
      // Never visible from outside the location.
      expect(bossGraveVisible({ bossAlive: false, heroX: outside, gate, mainGone: true })).toBe(false);
      // Main boss not yet defeated in save: no grave.
      if (!gate.mini) {
        expect(bossGraveVisible({ bossAlive: false, heroX: inside, gate, mainGone: false })).toBe(false);
      }
    }
  });
});

describe('mob/hero/context audit around boss locations', () => {
  it('ordinary mobs are clamped out of boss locations on their home side', async () => {
    const { clampMobOutOfBossLocations, sameBossSide, bossHeroSeparationX } =
      await import('../src/game/boss-arena');
    const kethtar = BOSS_LOCATIONS[0]!; // 3820-4160
    expect(clampMobOutOfBossLocations(3900, 3730)).toBe(kethtar.arenaFromX - 28);
    expect(clampMobOutOfBossLocations(4100, 4300)).toBe(kethtar.arenaToX + 28);
    expect(clampMobOutOfBossLocations(3700, 3730)).toBe(3700);
    // Talk/interact targets across the trigger do not count.
    expect(sameBossSide(3750, 3900)).toBe(false);
    expect(sameBossSide(3900, 3750)).toBe(false);
    expect(sameBossSide(3900, 4000)).toBe(true);
    expect(sameBossSide(3700, 3750)).toBe(true);
    // Boss keeps a body-width gap from the hero.
    expect(Math.abs(bossHeroSeparationX(3980, 3970, kethtar) - 3970)).toBeGreaterThanOrEqual(58);
    expect(bossHeroSeparationX(3980, 3884, kethtar)).toBe(3980);
  });
});
