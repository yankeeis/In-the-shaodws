import { emptyTalentEffects } from './talents';
import type { TalentEffects } from './talents';

export type StatId = 'strength' | 'agility' | 'mind' | 'endurance';

export interface StatDef {
  readonly id: StatId;
  readonly name: string;
  readonly desc: string;
}

export const STATS: readonly StatDef[] = [
  { id: 'strength', name: 'Jėga', desc: '+2 katanos žala ir +1,5 % katanos įgūdžių žala' },
  { id: 'agility', name: 'Vikrumas', desc: '+2 lanko žala, +1,5 % lanko įgūdžių žala, +0,5 % kritinio šanso, +0,6 % atakos ir +0,4 % bėgimo greičio' },
  { id: 'mind', name: 'Protas', desc: 'Įgūdžiai atsikrauna 0,6 % greičiau. Vėliau stiprins magiją' },
  { id: 'endurance', name: 'Ištvermė', desc: '+10 gyvybių, +0,5 šarvo, gyvybės pačios atsistato' },
];

export const STAT_POINTS_PER_LEVEL = 2;

export type StatState = Record<StatId, number>;

export const emptyStats = (): StatState => ({ strength: 0, agility: 0, mind: 0, endurance: 0 });

const whole = (value: unknown): number => Math.max(0, Math.floor(Number(value) || 0));

const parseObject = (raw: string | null): Readonly<Record<string, unknown>> => {
  try {
    const parsed: unknown = JSON.parse(raw ?? 'null');
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
};

export const loadStats = (raw: string | null): StatState => {
  const parsed = parseObject(raw);
  return {
    strength: whole(parsed['strength']), agility: whole(parsed['agility']),
    mind: whole(parsed['mind']), endurance: whole(parsed['endurance']),
  };
};

export const talentGoldRefund = (statsRaw: string | null, talentsRaw: string | null): number =>
  statsRaw === null ? whole(parseObject(talentsRaw)['spent']) : 0;

export const freeStatPoints = (stats: StatState, level: number): number =>
  Math.max(0, level * STAT_POINTS_PER_LEVEL - STATS.reduce((total, stat) => total + stats[stat.id], 0));

export const addStatPoint = (stats: StatState, id: StatId, level: number): boolean => {
  if (freeStatPoints(stats, level) <= 0) return false;
  stats[id] += 1;
  return true;
};

export const statEffects = (stats: StatState, bow = false): TalentEffects => ({
  ...emptyTalentEffects(),
  damageFlat: (bow ? stats.agility : stats.strength) * 2,
  skillDamagePct: (bow ? stats.agility : stats.strength) * 0.015,
  critChance: Math.min(0.5, stats.agility * 0.005),
  attackSpeedPct: Math.min(0.4, stats.agility * 0.006),
  moveSpeedPct: Math.min(0.25, stats.agility * 0.004),
  skillCooldownPct: Math.min(0.4, stats.mind * 0.006),
  maxHp: stats.endurance * 10,
  armor: Math.floor(stats.endurance * 0.5),
  regenPerSec: stats.endurance * 0.1,
});
