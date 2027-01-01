import { describe, expect, it } from 'vitest';
import {
  BOSS_NEARBY_PX, BOSS_REWARDS, ENCOUNTER_BOSS_KINDS, bossRespawnReady,
  bossWeaponId, bossWeaponName, grantBossReward, parseClaimedBossRewards,
  repeatBossAmount, repeatBossOre,
} from '../src/game/boss-encounters';
import type { EncounterBossKind } from '../src/game/boss-encounters';
import {
  bestTierForLevel, buyGear, emptyGearState, equipGear, equippedPiece,
  gearPieceName, gearPieceStats, parseGearState, sellGear, unequipGear,
  upgradeGear,
} from '../src/game/gear';
import {
  BOSS_LOCATIONS, BOSS_RESPAWN_MS, bossLocationFor, bossLocationStatus, locationAt,
  locationById, walkStatus,
} from '../src/game/locations';
import { QUESTS, claimQuest, recordQuestEvent } from '../src/data/quests';

// Boss homes as placed by the scene (BOSS_STATS + ALL_MOB_PLACEMENTS).
const HOME_X: Record<EncounterBossKind, number> = {
  kethtar: 3980, orunash: 4380, dulzigra: 7600, gradul: 8000,
  umgra: 11200, nashvei: 11600, oruzi: 14600, shovei: 15100, tarren: 19310,
};
// Where the hero ends up after leaving the boss sub-location (next
// location's travel spawn, or the previous one for mini-bosses).
const LEAVE_TO: Record<EncounterBossKind, string> = {
  kethtar: 'shoketh-2', orunash: 'umdul-1', dulzigra: 'umdul-2',
  gradul: 'nashum-1', umgra: 'nashum-2', nashvei: 'veinash-1',
  oruzi: 'veinash-2', shovei: 'veinash-2', tarren: 'renum-1',
};

const ready = (kind: EncounterBossKind, heroX: number, now: number): boolean => {
  const gate = bossLocationFor(kind);
  if (!gate) throw new Error(kind);
  return bossRespawnReady({
    now, respawnAt: BOSS_RESPAWN_MS, heroX, homeX: HOME_X[kind],
    arenaFromX: gate.arenaFromX, arenaToX: gate.arenaToX,
    heroLocationId: locationAt(heroX).id,
    bossLocationId: locationAt(HOME_X[kind]).id,
  });
};

describe('defeated bosses reappear (kill once, walk through, come back)', () => {
  it('covers every gated mini/main boss', () => {
    expect(ENCOUNTER_BOSS_KINDS).toEqual(BOSS_LOCATIONS.map((gate) => gate.kind));
    expect(BOSS_RESPAWN_MS).toBe(120_000);
  });

  it('never respawns while the hero is in or near the arena, even after 120 s', () => {
    for (const kind of ENCOUNTER_BOSS_KINDS) {
      const gate = bossLocationFor(kind);
      if (!gate) throw new Error(kind);
      const afterTimer = BOSS_RESPAWN_MS + 60_000;
      // Standing where the boss died / walking through its arena.
      expect(ready(kind, HOME_X[kind], afterTimer)).toBe(false);
      expect(ready(kind, gate.arenaFromX + 10, afterTimer)).toBe(false);
      expect(ready(kind, gate.arenaToX - 10, afterTimer)).toBe(false);
      // Just outside the gate is still nearby.
      expect(ready(kind, gate.arenaFromX - 20, afterTimer)).toBe(false);
      expect(ready(kind, HOME_X[kind] - BOSS_NEARBY_PX, afterTimer)).toBe(false);
    }
  });

  it('respawns on leaving the sub-location, so re-entering finds it alive', () => {
    for (const kind of ENCOUNTER_BOSS_KINDS) {
      const away = locationById(LEAVE_TO[kind]);
      if (!away) throw new Error(LEAVE_TO[kind]);
      // Immediately after the kill (timer nowhere near done): leaving
      // the area is enough, no waiting next to an empty arena.
      expect(ready(kind, away.spawnX, 1_000)).toBe(true);
    }
  });

  it('respawns after 120 s away from the arena within the same sub-location', () => {
    // Mini-boss dead, hero fights the main boss of the same sub-location.
    expect(ready('kethtar', HOME_X.orunash, BOSS_RESPAWN_MS - 1)).toBe(false);
    expect(ready('kethtar', HOME_X.orunash, BOSS_RESPAWN_MS)).toBe(true);
    expect(ready('dulzigra', HOME_X.gradul, BOSS_RESPAWN_MS)).toBe(true);
    expect(ready('umgra', HOME_X.nashvei, BOSS_RESPAWN_MS)).toBe(true);
    expect(ready('oruzi', HOME_X.shovei, BOSS_RESPAWN_MS)).toBe(true);
    // Main boss dead, hero back at the mini-boss arena.
    expect(ready('orunash', HOME_X.kethtar, BOSS_RESPAWN_MS)).toBe(true);
    expect(ready('shovei', HOME_X.oruzi, BOSS_RESPAWN_MS - 1)).toBe(false);
  });

  it('gate stays usable after a defeat and the next zone stays open', () => {
    for (const gate of BOSS_LOCATIONS) {
      const status = bossLocationStatus(gate,
        { questStage: 0, level: 1, defeatedBosses: [gate.kind] });
      expect(status.unlocked).toBe(true);
      expect(status.defeated).toBe(true);
    }
    const umdul = locationById('umdul-1');
    if (!umdul) throw new Error('umdul-1');
    expect(walkStatus(umdul,
      { questStage: 0, level: 1, defeatedBosses: ['orunash'] }).open).toBe(true);
  });
});

describe('boss class weapon rewards', () => {
  it('every boss drops a distinct weapon per class at its level tier', () => {
    for (const kind of ENCOUNTER_BOSS_KINDS) {
      const def = BOSS_REWARDS[kind];
      expect(def.tier).toBe(bestTierForLevel('weapon', def.level));
      const names = (['assassin', 'archer', 'mage'] as const)
        .map((heroClass) => bossWeaponName(kind, heroClass));
      expect(new Set(names).size).toBe(3);
      expect(names[0]).toContain('katana');
      expect(names[1]).toContain('lankas');
      expect(names[2]).toContain('lazda');
      expect(names.every((name) => name.startsWith(def.name))).toBe(true);
    }
    // Weapon power grows through the zones.
    const damage = ENCOUNTER_BOSS_KINDS.map((kind) =>
      gearPieceStats({ id: 'x', slot: 'weapon', tier: BOSS_REWARDS[kind].tier, upgrade: 0 }).damage);
    expect(damage[damage.length - 1]).toBeGreaterThan(damage[0] ?? 0);
  });

  it('first kill grants + equips the unique; repeat kills give ore, no duplicate', () => {
    const gear = emptyGearState();
    const claimed: string[] = [];
    const first = grantBossReward(gear, claimed, 'orunash', 'archer', false);
    expect(first.type).toBe('unique');
    if (first.type !== 'unique') throw new Error('unique');
    expect(first.name).toBe('Orunash žibinto lankas');
    expect(first.piece).toMatchObject({ id: bossWeaponId('orunash'), slot: 'weapon', tier: 3 });
    expect(equippedPiece(gear, 'weapon')?.id).toBe(first.piece.id);
    expect(claimed).toEqual(['orunash']);

    const repeat = grantBossReward(gear, claimed, 'orunash', 'archer', false);
    expect(repeat).toEqual({ type: 'repeat', ore: repeatBossOre('orunash') });
    expect(gear.owned.filter((piece) => piece.id === first.piece.id)).toHaveLength(1);

    // Selling the unique does not let a repeat kill re-grant it.
    expect(unequipGear(gear, 'weapon')).toBe(true);
    expect(sellGear(gear, first.piece.id)).toBeGreaterThan(0);
    expect(grantBossReward(gear, claimed, 'orunash', 'archer', false).type).toBe('repeat');
    expect(gear.owned).toHaveLength(0);
  });

  it('does not replace a stronger equipped weapon; mini-boss ore is lesser', () => {
    const gear = emptyGearState();
    gear.owned.push({ id: 'weapon-t7', slot: 'weapon', tier: 7, upgrade: 0 });
    gear.equipped.weapon = 'weapon-t7';
    const claimed: string[] = [];
    expect(grantBossReward(gear, claimed, 'kethtar', 'mage', false).type).toBe('unique');
    expect(equippedPiece(gear, 'weapon')?.id).toBe('weapon-t7');
    expect(repeatBossOre('kethtar')).toBeLessThan(repeatBossOre('orunash'));
    expect(repeatBossAmount(150)).toBe(38);
    expect(repeatBossAmount(1)).toBe(1);
  });

  it('a full bag defers the unique instead of losing it', () => {
    const gear = emptyGearState();
    const claimed: string[] = [];
    expect(grantBossReward(gear, claimed, 'gradul', 'assassin', true).type).toBe('bag-full');
    expect(claimed).toEqual([]);
    expect(gear.owned).toHaveLength(0);
    const later = grantBossReward(gear, claimed, 'gradul', 'assassin', false);
    expect(later.type).toBe('unique');
    expect(claimed).toEqual(['gradul']);
  });

  it('unique is inventory/smith compatible and survives the gear save', () => {
    const gear = emptyGearState();
    const claimed: string[] = [];
    const granted = grantBossReward(gear, claimed, 'shovei', 'mage', false);
    if (granted.type !== 'unique') throw new Error('unique');
    // Smith: same tier is already owned, upgrades cost gold + ore.
    expect(buyGear(gear, 'weapon', 7, 20, 999_999)).toEqual({ ok: false, reason: 'owned' });
    expect(upgradeGear(gear, granted.piece.id, 999_999, 99).ok).toBe(true);
    expect(granted.piece.upgrade).toBe(1);
    expect(equipGear(gear, granted.piece.id)).toBe(true);
    // Save round-trip keeps the unique name (old saves without it parse too).
    const parsed = parseGearState(JSON.stringify(gear),
      { hasWeapon: false, weaponEquipped: false, hasHood: false });
    const piece = parsed.owned.find((entry) => entry.id === granted.piece.id);
    if (!piece) throw new Error('piece lost');
    expect(gearPieceName(piece, 'assassin')).toBe('Umbrakh šešėlio lazda');
    expect(piece.upgrade).toBe(1);
    const legacy = parseGearState('{"owned":[{"id":"weapon-t1","slot":"weapon","tier":1,"upgrade":0}],"equipped":{"weapon":"weapon-t1"}}',
      { hasWeapon: false, weaponEquipped: false, hasHood: false });
    expect(gearPieceName(legacy.owned[0]!, 'archer')).toBe('Medinis lankas');
  });

  it('claimed list parses safely; old saves (no list) still earn the unique', () => {
    expect(parseClaimedBossRewards(null)).toEqual([]);
    expect(parseClaimedBossRewards('not json')).toEqual([]);
    expect(parseClaimedBossRewards('["kethtar","bogus","kethtar"]')).toEqual(['kethtar']);
    // Boss defeated before this feature: defeated list has it, claimed
    // list is empty, so the next kill grants the weapon.
    const gear = emptyGearState();
    expect(grantBossReward(gear, [], 'kethtar', 'assassin', false).type).toBe('unique');
  });

  it('quest reward for a boss kill is still claimed exactly once', () => {
    const stage = QUESTS.findIndex((quest) => quest.id === 'misko-sargas');
    const killed = recordQuestEvent(
      { stage, kills: 0, progress: 0, claimed: [], pending: [] }, 'kill', 'kethtar');
    expect(killed.pending).toContain('misko-sargas');
    const claim = claimQuest(killed.pending, killed.claimed, 'misko-sargas');
    expect(claim.reward).toMatchObject({ gold: 90, xp: 130 });
    // Repeat kill after respawn: no new pending, no second reward.
    const again = recordQuestEvent(
      { stage: killed.stage, kills: 0, progress: 0, claimed: claim.claimed, pending: claim.pending },
      'kill', 'kethtar');
    expect(again.pending).not.toContain('misko-sargas');
    expect(claimQuest(again.pending, again.claimed, 'misko-sargas').reward).toBeNull();
  });
});

describe('main bosses killed once, grave remains', () => {
  it('only Orunash/Gradul/Nashvei/Umbrakh are main, each with own grave sprite', async () => {
    const { MAIN_BOSS_KINDS, isMainBoss, bossGraveFile, mainBossGone } = await import('../src/game/boss-encounters');
    expect(MAIN_BOSS_KINDS).toEqual(['orunash', 'gradul', 'nashvei', 'shovei']);
    expect(isMainBoss('kethtar')).toBe(false);
    const files = MAIN_BOSS_KINDS.map(bossGraveFile);
    expect(new Set(files).size).toBe(4);
    expect(mainBossGone('orunash', ['orunash'])).toBe(true);
    expect(mainBossGone('orunash', [])).toBe(false);
    expect(mainBossGone('kethtar', ['kethtar'])).toBe(false);
  });
  it('defeated main boss gate stays passable', async () => {
    const { bossLocationFor, bossLocationStatus } = await import('../src/game/locations');
    for (const kind of ['orunash', 'gradul', 'nashvei', 'shovei']) {
      const gate = bossLocationFor(kind)!;
      const status = bossLocationStatus(gate, { questStage: 0, level: 1, defeatedBosses: [kind] });
      expect(status.unlocked).toBe(true);
      expect(status.defeated).toBe(true);
    }
  });
});
