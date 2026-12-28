import type { EnemyKind } from './enemies';

export type ShadowSkill =
  | { readonly type: 'pounce'; readonly range: number; readonly multiplier: number; readonly stunMs: number }
  | { readonly type: 'guard'; readonly durationMs: number }
  | { readonly type: 'quake'; readonly range: number; readonly multiplier: number };

export interface ShadowDef {
  readonly id: string;
  readonly kind: EnemyKind;
  readonly rare: boolean;
  readonly name: string;
  readonly skillName: string;
  readonly description: string;
  readonly source: string;
  readonly cooldownMs: number;
  readonly skill: ShadowSkill;
}

export interface RareMob {
  readonly kind: EnemyKind;
  readonly name: string;
  readonly x: number;
  readonly scale: number;
  readonly hpMult: number;
  readonly damageMult: number;
  readonly goldMult: number;
}

export const SHADOWS: readonly ShadowDef[] = [
  {
    id: 'kethzi', kind: 'kethzi', rare: true, name: 'Shokethzi', skillName: 'Vilko šuolis',
    description: 'Virsti vilku ir šoki į priešą: 150 % žalos ir sustabdo 2 s. Bosą tik sulėtina.',
    source: 'Violetinis vilkas Šnabždančių medžių girioje', cooldownMs: 15_000,
    skill: { type: 'pounce', range: 260, multiplier: 1.5, stunMs: 2000 },
  },
  {
    id: 'gradul', kind: 'gradul', rare: false, name: 'Gradul', skillName: 'Akmens siena',
    description: 'Akmens oda visiškai sugeria kitą gautą smūgį. Laukia iki 10 s.',
    source: 'Umdul kasyklos bosas', cooldownMs: 20_000,
    skill: { type: 'guard', durationMs: 10_000 },
  },
  {
    id: 'tarren', kind: 'tarren', rare: false, name: 'Tarren', skillName: 'Paskutinis signalas',
    description: 'Virsti Tarren, ir garso banga trenkia visiems aplink: 500 % žalos.',
    source: 'Pirmas 2 skyriaus bosas', cooldownMs: 40_000,
    skill: { type: 'quake', range: 170, multiplier: 5 },
  },
];

export const RARE_MOBS: readonly RareMob[] = [
  { kind: 'kethzi', name: 'Shokethzi', x: 3395, scale: 1.3, hpMult: 2.5, damageMult: 1.5, goldMult: 5 },
];
