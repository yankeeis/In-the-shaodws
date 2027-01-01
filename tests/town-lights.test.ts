import { describe, expect, it } from 'vitest';
import { questStageOf } from '../src/data/quests';
import { TOWN_HOUSES, houseLit } from '../src/game/town-lights';

const litAt = (stage: number): number => TOWN_HOUSES.filter((house) => houseLit(house, stage)).length;

describe('town lights', () => {
  it('lights one window for each returning townsperson', () => {
    expect(litAt(0)).toBe(0);
    expect(litAt(questStageOf('kuo-maitinasi-sviesa'))).toBe(1);
    expect(litAt(questStageOf('taroth-tiesa'))).toBe(2);
    expect(litAt(questStageOf('apverstas-miestas'))).toBe(3);
  });
});
