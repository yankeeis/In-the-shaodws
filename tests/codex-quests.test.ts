import { describe, expect, it } from 'vitest';
import { SIDE_QUESTS, acceptSide, claimGlobal, claimSide, emptyCodex, globalTiers, inferCodex, parseCodex, randomNpcLine, recordCodexKill, recordSeen } from '../src/game/codex-quests';

describe('codex and side/global quests', () => {
  it('registers every enemy kind seen/killed separately', () => {
    const s = emptyCodex();
    expect(recordSeen(s, 'dultar')).toBe(true);
    recordCodexKill(s, 'dultar'); recordCodexKill(s, 'shoilk');
    expect(s.seen).toContain('dultar');
    expect(s.killsByKind['dultar']).toBe(1);
    expect(s.killsByKind['shoilk']).toBe(1);
  });
  it('infers old-save codex from quest stage/progress/bosses', () => {
    const s = inferCodex(emptyCodex(), 11, 3, ['kethtar','orunash']);
    expect(s.seen).toContain('dultar');
    expect(s.killsByKind['dultar']).toBe(3);
    expect(s.killsByKind['orunash']).toBe(1);
    expect(s.seen.length).toBeGreaterThanOrEqual(16);
  });
  it('side quests are harder and claim once', () => {
    expect(SIDE_QUESTS.length).toBeGreaterThanOrEqual(15);
    expect(SIDE_QUESTS.every(q => q.total >= 6)).toBe(true);
    const s = emptyCodex(); const q = SIDE_QUESTS[0]!;
    acceptSide(s, q.id);
    for (let i=0;i<q.total;i++) recordCodexKill(s, 'shoilk');
    expect(claimSide(s, q.id)?.id).toBe(q.id);
    expect(claimSide(s, q.id)).toBeNull();
  });
  it('global tiers 500/1000/1500 claim in order once', () => {
    const s = emptyCodex(); s.killsByKind['shoilk'] = 1500;
    expect(globalTiers(s).find(g=>g.kind==='shoilk')?.tier).toBe(500);
    expect(claimGlobal(s,'shoilk',1000)).toBeNull();
    expect(claimGlobal(s,'shoilk',500)).not.toBeNull();
    expect(claimGlobal(s,'shoilk',500)).toBeNull();
    expect(claimGlobal(s,'shoilk',1000)).not.toBeNull();
    expect(claimGlobal(s,'shoilk',1500)).not.toBeNull();
  });
  it('main bosses have no global quest, mini-bosses keep theirs', () => {
    const s = emptyCodex();
    for (const kind of ['orunash', 'gradul', 'nashvei', 'shovei'] as const) {
      s.killsByKind[kind] = 1500;
      expect(globalTiers(s).some(g => g.kind === kind)).toBe(false);
      expect(claimGlobal(s, kind, 500)).toBeNull();
    }
    s.killsByKind['kethtar'] = 500;
    expect(globalTiers(s).some(g => g.kind === 'kethtar')).toBe(true);
    expect(claimGlobal(s, 'kethtar', 500)).not.toBeNull();
  });
  it('parse sanitizes and random lines exist', () => {
    expect(parseCodex('bad').seen).toEqual([]);
    expect(randomNpcLine('Taroth', () => 0).length).toBeGreaterThan(3);
  });
});
