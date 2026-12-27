import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { INTERACTIVE_SPRITES, INTERACT_SPRITES, PROP_HEIGHTS, WORLD_PROPS, endingSprite, interactVisible, interactiveFile, oreDisplaySize, secretSprite } from '../src/game/interactives';
import { QUESTS } from '../src/data/quests';
describe('interactive sprite pack', () => {
  it('has a generated PNG for every sprite', () => {
    expect(INTERACTIVE_SPRITES.length).toBe(34);
    for (const name of INTERACTIVE_SPRITES) expect(existsSync(`public/${interactiveFile(name)}`), name).toBe(true);
  });
  it('covers every quest interact target', () => {
    for (const q of QUESTS.filter((q) => q.event === 'interact')) expect(INTERACT_SPRITES[q.target], q.target).toBeDefined();
  });
  it('state sprites differ where the object changes', () => {
    expect(INTERACT_SPRITES['sklende']!.before).not.toBe(INTERACT_SPRITES['sklende']!.after);
    expect(INTERACT_SPRITES['tiltas']!.before).not.toBe(INTERACT_SPRITES['tiltas']!.after);
    expect(INTERACT_SPRITES['fakelas']!.before).not.toBe(INTERACT_SPRITES['fakelas']!.after);
    expect(endingSprite(15230)).toBe('lamp-weak'); expect(endingSprite(15330)).toBe('lamp-bright');
    for (const [name] of WORLD_PROPS) expect(INTERACTIVE_SPRITES).toContain(name);
    expect(secretSprite(0)).toBe('well');
  });
  it('keeps props sensibly sized against the 57px hero', () => {
    for (const name of INTERACTIVE_SPRITES) expect(PROP_HEIGHTS[name], name).toBeGreaterThan(0);
    // The sap stump Marius flagged: no taller than the hero.
    expect(PROP_HEIGHTS['sap-tree']).toBeLessThanOrEqual(57);
    expect(PROP_HEIGHTS['ore-rock']).toBeLessThan(57);
    expect(PROP_HEIGHTS['crystal-cluster']).toBeLessThan(57);
    expect(INTERACT_SPRITES['kristalas']!.height).toBeLessThan(57);
    expect(PROP_HEIGHTS.crate).toBeLessThan(40);
    for (const [, , height] of WORLD_PROPS) expect(height).toBeLessThanOrEqual(96);
    for (const def of Object.values(INTERACT_SPRITES)) expect(def.height).toBeLessThanOrEqual(96);
    expect(WORLD_PROPS.length).toBeLessThanOrEqual(2); // decorative props minimal
    expect(WORLD_PROPS.some(([name]) => name === 'sap-tree')).toBe(false);
  });
  it('every current quest object is visible while its quest is active', () => {
    for (const q of QUESTS.filter((quest) => quest.event === 'interact')) {
      expect(interactVisible(q.target, false, q.target, q.event), q.id).toBe(true);
      // ...and hidden under any other quest.
      expect(interactVisible(q.target, false, 'kita', 'interact'), q.id).toBe(false);
    }
    // Sap trees belong to the collect quest 'Gyvi sakai'.
    const sap = QUESTS.find((q) => q.id === 'gyvi-sakai')!;
    expect(interactVisible('sakai', false, sap.target, sap.event)).toBe(true);
    expect(interactVisible('sakai', false, 'kethzi', 'kill')).toBe(false);
    expect(INTERACT_SPRITES['sakai']!.before).toBe('sap-tree');
  });
  it('quest objects appear only after taking their quest', () => {
    expect(interactVisible('sklende', false, 'keltuvas', 'interact')).toBe(false);
    expect(interactVisible('sklende', false, undefined, undefined)).toBe(false);
    expect(interactVisible('sklende', false, 'sklende', 'kill')).toBe(false);
    expect(interactVisible('sklende', false, 'sklende', 'interact')).toBe(true);
    expect(interactVisible('sklende', true, 'tiltas', 'interact')).toBe(false);
    expect(interactVisible('sklende', true, 'sklende', 'interact')).toBe(false);
    expect(interactVisible('žibintas', true, 'tiltas', 'interact')).toBe(false); // collected, gone
  });
});

describe('ore rock size', () => {
  it('full/respawned rock is 44px, never native PNG size, and shrinks per hit', () => {
    // ore-rock.png is 178x224 natively; a raw scale restore made it gigantic.
    expect(oreDisplaySize(3, 3, 178, 224)).toEqual({ width: 35, height: 44 });
    expect(oreDisplaySize(2, 3, 178, 224).height).toBe(38);
    expect(oreDisplaySize(1, 3, 178, 224).height).toBe(32);
    expect(oreDisplaySize(0, 3, 178, 224).height).toBe(26);
  });
});
