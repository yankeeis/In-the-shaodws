import { describe, expect, it } from 'vitest';
import {
  BOSS_LOCATIONS, LOCATIONS, STARTING_LOCATION_ID, allLocationStatuses, bossLocationFor,
  bossLocationStatus, campfireLocations, canTravelTo, clampBossArenaX, deathRespawnLocation,
  deathRespawnX, hasCampfire, inferredDefeatedBosses, locationAt,
  locationStatus, lockedBossMessage, parseDefeatedBosses, parseReachedLocations, travelStatuses, walkStatus,
} from '../src/game/locations';
import { ALL_MOB_PLACEMENTS, MOB_PLACEMENTS, mobStats } from '../src/data/enemies';
import type { ProgressState } from '../src/game/locations';
import { createAnimMachine, requestAnim, resolveAnim } from '../src/game/animation-state';

const progress = (questStage: number, level: number, defeatedBosses: string[] = []): ProgressState =>
  ({ questStage, level, defeatedBosses });

describe('locations', () => {
  it('has Orutar plus 4 zones x 3 named sub-locations covering the world without gaps', () => {
    expect(LOCATIONS).toHaveLength(16);
    const names = LOCATIONS.map((l) => l.name);
    for (const name of ['Pelenų takas', 'Šnabždančių medžių giria', 'Elnių kaukolių laukymė',
      'Užlieta šachta', 'Kristalų urvas', 'Nuskendusių vartų slėnis',
      'Skenduolių pelkė', 'Varpų kapinės', 'Juodojo vandens šventykla',
      'Apverstos gatvės', 'Tuščių sargų kvartalas', 'Lempos šešėlių rūmai']) {
      expect(names).toContain(name);
    }
    for (let i = 1; i < LOCATIONS.length; i += 1) {
      expect(LOCATIONS[i]?.fromX).toBe(LOCATIONS[i - 1]?.toX);
    }
    expect(LOCATIONS[LOCATIONS.length - 1]?.toX).toBe(19500);
  });

  it('both towns have a campfire; every location has a tablet, secret and enemy mix', () => {
    expect(campfireLocations().map((location) => location.id)).toEqual([STARTING_LOCATION_ID, 'veikai']);
    for (const location of LOCATIONS) {
      if (location.zone === 'orutar' || location.zone === 'veikai') {
        expect(hasCampfire(location)).toBe(true);
        expect(location.campfireX).toBeGreaterThanOrEqual(location.fromX);
        expect(location.campfireX).toBeLessThan(location.toX);
      } else {
        expect(hasCampfire(location)).toBe(false);
        expect(location.campfireX).toBeNull();
      }
      expect(location.tabletX).toBeGreaterThan(location.fromX);
      expect(location.tabletX).toBeLessThan(location.toX);
      expect(location.secretX).toBeGreaterThanOrEqual(location.fromX);
      expect(location.secretX).toBeLessThan(location.toX);
      expect(location.spawnX).toBeGreaterThanOrEqual(location.fromX);
      if (location.zone === 'orutar' || location.zone === 'veikai') expect(location.enemies).toHaveLength(0);
      else expect(location.enemies.length).toBeGreaterThanOrEqual(location.zone === 'renum' ? 2 : 4);
    }
  });

  it('death respawn is the current location travel tablet, not a campfire', () => {
    for (const location of LOCATIONS) {
      const deathX = location.fromX + 10;
      expect(deathRespawnLocation(deathX).id).toBe(location.id);
      expect(deathRespawnX(deathX)).toBe(location.spawnX); expect(deathRespawnX(deathX)).toBeLessThan(location.tabletX);
    }
    // Even in Orutar, death respawn uses its tablet; the campfire only heals.
    expect(deathRespawnX(300)).toBe(300);
    expect(deathRespawnX(1500)).toBe(1180);
    expect(deathRespawnX(15100)).toBe(14340);
  });

  it('locationAt maps x to the right sub-location', () => {
    expect(locationAt(300).id).toBe('orutar');
    expect(locationAt(1500).name).toBe('Pelenų takas');
    expect(locationAt(4380).name).toBe('Elnių kaukolių laukymė');
    expect(locationAt(8000).name).toBe('Nuskendusių vartų slėnis');
    expect(locationAt(11600).name).toBe('Juodojo vandens šventykla');
    expect(locationAt(15100).name).toBe('Lempos šešėlių rūmai');
  });

  it('locked locations cannot be travelled into and name concrete requirements', () => {
    const fresh = progress(0, 1);
    expect(canTravelTo('orutar', fresh)).toBe(true);
    expect(canTravelTo('shoketh-1', fresh)).toBe(false);
    expect(canTravelTo('veinash-3', fresh)).toBe(false);
    expect(canTravelTo('nera', fresh)).toBe(false);
    const umdul = LOCATIONS.find((l) => l.id === 'umdul-1');
    if (!umdul) throw new Error('umdul-1');
    const status = locationStatus(umdul, progress(9, 5));
    expect(status.unlocked).toBe(false);
    expect(status.missing.join(' ')).toContain('Orunash');
    expect(locationStatus(umdul, progress(10, 5)).unlocked).toBe(true);
    // Level gate is reported concretely too.
    expect(locationStatus(umdul, progress(10, 3)).missing.join(' ')).toContain('5 lygį');
  });

  it('progression opens zones in order and never skips', () => {
    const at = (stage: number, level: number): string[] =>
      allLocationStatuses(progress(stage, level)).filter((s) => s.unlocked).map((s) => s.location.zone);
    expect(new Set(at(3, 2))).toEqual(new Set(['orutar', 'shoketh']));
    expect(new Set(at(10, 6))).toEqual(new Set(['orutar', 'shoketh', 'umdul']));
    expect(new Set(at(17, 11))).toEqual(new Set(['orutar', 'shoketh', 'umdul', 'nashum']));
    expect(new Set(at(24, 16))).toEqual(new Set(['orutar', 'shoketh', 'umdul', 'nashum', 'veinash']));
  });
});

describe('boss gates', () => {
  it('Orunash arena needs Kethtar, the quest and level — with a concrete message', () => {
    const gate = bossLocationFor('orunash');
    if (!gate) throw new Error('orunash gate');
    const early = bossLocationStatus(gate, progress(6, 3));
    expect(early.unlocked).toBe(false);
    expect(lockedBossMessage(early)).toContain('Dar neįvykdyta: nugalėk Kethtar');
    expect(lockedBossMessage(early)).toContain('Ragai tarp šakų');
    expect(bossLocationStatus(gate, progress(9, 5, ['kethtar'])).unlocked).toBe(true);
    // Stage alone is not enough without the mini-boss kill on a fresh list.
    expect(bossLocationStatus(gate, progress(9, 5)).unlocked).toBe(false);
  });

  it('every boss gate sits before its arena and defeated bosses stay repeatable', () => {
    expect(BOSS_LOCATIONS).toHaveLength(9);
    for (const gate of BOSS_LOCATIONS) {
      expect(gate.arenaFromX).toBeLessThan(gate.arenaToX);
      expect(gate.arenaToX).toBeGreaterThan(gate.arenaFromX);
      const done = bossLocationStatus(gate, progress(0, 1, [gate.kind]));
      expect(done.unlocked).toBe(true);
      expect(done.defeated).toBe(true);
    }
  });

  it('old saves infer defeated bosses from quest stage; stored list merges safely', () => {
    expect(inferredDefeatedBosses(10)).toEqual(['kethtar', 'orunash']);
    expect(parseDefeatedBosses(null, 16)).toContain('gradul');
    expect(parseDefeatedBosses('["kethtar","bogus"]', 0)).toEqual(['kethtar', 'bogus']); // unknown ids preserved for newer saves
    expect(parseDefeatedBosses('not json', 0)).toEqual([]);
  });
});

describe('animation state machine', () => {
  it('skill blocks attack/run, hurt interrupts skill, death blocks all', () => {
    const machine = createAnimMachine();
    expect(requestAnim(machine, { state: 'skill_2', until: 1000 }, 0).changed).toBe(true);
    expect(requestAnim(machine, { state: 'attack', until: 500 }, 100).changed).toBe(false);
    expect(requestAnim(machine, { state: 'run' }, 100).changed).toBe(false);
    expect(requestAnim(machine, { state: 'skill_2', until: 2000 }, 100).changed).toBe(false);
    expect(requestAnim(machine, { state: 'hurt', until: 400 }, 200).changed).toBe(true);
    expect(requestAnim(machine, { state: 'death' }, 300).changed).toBe(true);
    expect(requestAnim(machine, { state: 'skill_1', until: 900 }, 400).changed).toBe(false);
  });

  it('timed states expire back to jump/run/idle and never slide', () => {
    const machine = createAnimMachine();
    requestAnim(machine, { state: 'attack', until: 300 }, 0);
    expect(resolveAnim(machine, { moving: true, grounded: true, dead: false }, 100)).toBe('attack');
    expect(resolveAnim(machine, { moving: true, grounded: true, dead: false }, 301)).toBe('run');
    expect(resolveAnim(machine, { moving: false, grounded: false, dead: false }, 302)).toBe('jump');
    expect(resolveAnim(machine, { moving: false, grounded: true, dead: false }, 303)).toBe('idle');
    expect(resolveAnim(machine, { moving: false, grounded: true, dead: true }, 304)).toBe('death');
    expect(resolveAnim(machine, { moving: false, grounded: true, dead: false }, 305)).toBe('idle');
  });
});

describe('continuous walking + slow respawn', () => {
  it('respawn is 90-120s and never while hero nearby', async () => {
    const { ENEMY_RESPAWN_MS, BOSS_RESPAWN_MS, respawnReady } = await import('../src/game/locations');
    expect(ENEMY_RESPAWN_MS).toBeGreaterThanOrEqual(90_000);
    expect(ENEMY_RESPAWN_MS).toBeLessThanOrEqual(120_000);
    expect(BOSS_RESPAWN_MS).toBeLessThanOrEqual(120_000);
    expect(respawnReady(200_000, 105_000, 1000, 1100)).toBe(false);
    expect(respawnReady(200_000, 105_000, 1000, 2000)).toBe(true);
    expect(respawnReady(50_000, 105_000, 1000, 2000)).toBe(false);
  });
  it('sub-locations are contiguous: walking crosses with no gap', async () => {
    const { LOCATIONS } = await import('../src/game/locations');
    for (let i = 1; i < LOCATIONS.length; i += 1) {
      expect(LOCATIONS[i]?.fromX).toBe(LOCATIONS[i - 1]?.toX);
    }
  });
});

describe('running to the end opens the next location', () => {
  const at = (id: string) => {
    const location = LOCATIONS.find((entry) => entry.id === id);
    if (!location) throw new Error(id);
    return location;
  };

  it('needs no quest or level inside a zone', () => {
    const fresh = progress(0, 1);
    for (const id of ['shoketh-1', 'shoketh-2', 'shoketh-3', 'umdul-2', 'nashum-3']) {
      expect(walkStatus(at(id), fresh).open).toBe(true);
    }
  });

  it('a new zone opens only after the previous zone boss', () => {
    expect(walkStatus(at('umdul-1'), progress(0, 1))).toEqual({ open: false, reason: 'nugalėk Orunash' });
    expect(walkStatus(at('umdul-1'), progress(0, 1, ['orunash'])).open).toBe(true);
    expect(walkStatus(at('nashum-1'), progress(0, 1, ['orunash'])).reason).toContain('Gradul');
    expect(walkStatus(at('veinash-1'), progress(0, 1, ['nashvei'])).open).toBe(true);
  });

  it('reached locations stay open for fast travel, old saves keep theirs', () => {
    const open = (stage: number, level: number, reached: string[]): string[] =>
      travelStatuses(progress(stage, level), reached).filter((entry) => entry.unlocked).map((entry) => entry.location.id);
    expect(open(0, 1, [])).toEqual(['orutar']);
    expect(open(0, 1, ['shoketh-1'])).toEqual(['orutar', 'shoketh-1']);
    expect(open(10, 5, [])).toContain('umdul-3');
    expect(parseReachedLocations('["shoketh-1","nera",4,"shoketh-1"]')).toEqual(['shoketh-1', 'nera']); // unknown ids preserved
    expect(parseReachedLocations('broken')).toEqual([]);
  });

  it('the first location has only weak enemies of level 1-2', () => {
    const first = at('shoketh-1');
    const mobs = MOB_PLACEMENTS.filter(([, x]) => x >= first.fromX && x < first.toX);
    expect(mobs.length).toBeGreaterThanOrEqual(5);
    for (const [kind, x] of mobs) {
      expect(['shoilk', 'kethilk']).toContain(kind);
      expect(mobStats(kind, x).level).toBeLessThanOrEqual(2);
      expect(mobStats(kind, x).maxHp).toBeLessThanOrEqual(75);
    }
  });

  it('no enemy waits on top of a location entrance', () => {
    for (const [, x] of ALL_MOB_PLACEMENTS) {
      expect(x - locationAt(x).fromX).toBeGreaterThanOrEqual(120);
    }
  });
});

describe('respawn and arena bounds', () => {
  it('negative or NaN x respawns in Orutar, never the final zone', () => {
    expect(locationAt(-100).id).toBe('orutar');
    expect(locationAt(Number.NaN).id).toBe('orutar');
    expect(deathRespawnX(-100)).toBe(300);
    expect(deathRespawnX(Number.NaN)).toBe(300);
    expect(locationAt(99999).id).toBe('renum-2');
  });

  it('bosses are clamped inside their gated arena', () => {
    for (const gate of BOSS_LOCATIONS) {
      expect(clampBossArenaX(gate, gate.arenaFromX - 500)).toBe(gate.arenaFromX + 24);
      expect(clampBossArenaX(gate, gate.arenaToX + 500)).toBe(gate.arenaToX - 24);
      const inside = (gate.arenaFromX + gate.arenaToX) / 2;
      expect(clampBossArenaX(gate, inside)).toBe(inside);
    }
  });

  it('unknown defeated/reached ids from a newer save are preserved', () => {
    expect(parseDefeatedBosses('["kethtar","future-boss"]', 0)).toEqual(['kethtar', 'future-boss']);
    expect(parseReachedLocations('["shoketh-1","future-place"]')).toEqual(['shoketh-1', 'future-place']);
  });
});
