import { questStageOf } from '../data/quests';

export interface TownHouse {
  readonly x: number;
  readonly flip: boolean;
  readonly litFromStage: number;
}

export const TOWN_HOUSES: readonly TownHouse[] = [
  { x: 280, flip: false, litFromStage: questStageOf('apverstas-miestas') },
  { x: 620, flip: true, litFromStage: questStageOf('kuo-maitinasi-sviesa') },
  { x: 940, flip: false, litFromStage: questStageOf('taroth-tiesa') },
];

export const houseLit = (house: TownHouse, stage: number): boolean => stage >= house.litFromStage;
