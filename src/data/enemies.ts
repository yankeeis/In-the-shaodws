// Shoketh mobs (Marius balance 2026-12-27): level 1 enemy = 75 HP, 9 damage (normal mob takes 4-6 hero hits).
// HP x1.18^(level-1), damage x1.12^(level-1), then per-enemy multipliers.
// XP per enemy: 6 + 4*level; 4+ levels weaker than hero gives only 25%.
// Mob levels reset/scale to the zone: Shoketh 1 at the gates rising to 5
// deep right, then Umdul 5-10, Nashum 10-15, Veinash 15-20 (see mobLevelAt).
// Multipliers/drops for the later zones come from src/data/flow/enemies.ts;
// ranged kinds reuse the 'pinecone' behaviour for now.
export type EnemyKind =
  | 'shoilk' | 'kethilk' | 'oruilk' | 'kethum' | 'kethzi' | 'kethgra' | 'kethtar' | 'orunash'
  | 'dulilk' | 'shozi' | 'dulzi' | 'umzi' | 'orudul' | 'dultar' | 'dulzigra' | 'gradul'
  | 'umilk' | 'nashzi' | 'nashilk' | 'umketh' | 'nashoru' | 'umtar' | 'umgra' | 'nashvei'
  | 'shotar' | 'tarnash' | 'veizi' | 'shonash' | 'veigra' | 'nashgra' | 'oruzi' | 'shovei'
  | 'umrenzi' | 'renilk' | 'saltar' | 'tarren' | 'veitar' | 'morvena';
export type MobBehaviour = 'melee' | 'pinecone' | 'explode' | 'split' | 'boss';
export const ENEMY_BASE = { hp: 75, damage: 9 } as const;
export const ENEMIES: Record<EnemyKind, {
  name: string; hpMult: number; damageMult: number; speed: number;
  height: number; attackRange: number; attackCooldownMs: number; drop: string; gold: number; behaviour: MobBehaviour;
  fixedLevel?: number; xp?: number;
}> = {
  morvena: { name: 'Morvena', hpMult: 1, damageMult: 1, speed: 100, height: 120, attackRange: 80, attackCooldownMs: 1000, drop: 'kandies širdis', gold: 2000, behaviour: 'boss', fixedLevel: 30, xp: 3000 },
  shoilk: { name: 'Shoilk', hpMult: 0.8, damageMult: 0.8, speed: 88, height: 28, attackRange: 46, attackCooldownMs: 1300, drop: 'pelenai', gold: 5, behaviour: 'melee' },
  kethilk: { name: 'Kethilk', hpMult: 0.6, damageMult: 0.8, speed: 58, height: 35, attackRange: 230, attackCooldownMs: 1900, drop: 'kankorėžis', gold: 6, behaviour: 'pinecone' },
  oruilk: { name: 'Oruilk', hpMult: 0.4, damageMult: 1.6, speed: 96, height: 28, attackRange: 44, attackCooldownMs: 700, drop: 'žiežirba', gold: 7, behaviour: 'explode' },
  kethum: { name: 'Kethum', hpMult: 1.2, damageMult: 0.7, speed: 46, height: 40, attackRange: 50, attackCooldownMs: 1500, drop: 'sakai', gold: 9, behaviour: 'split' },
  kethzi: { name: 'Kethzi', hpMult: 1, damageMult: 1.1, speed: 112, height: 48, attackRange: 50, attackCooldownMs: 950, drop: 'kailis', gold: 8, behaviour: 'melee' },
  kethgra: { name: 'Kethgra', hpMult: 2.5, damageMult: 1.6, speed: 40, height: 76, attackRange: 66, attackCooldownMs: 1700, drop: 'kieta mediena', gold: 16, behaviour: 'melee' },
  // Boss HP multipliers tuned so boss HP stays ~394 / ~1164 despite stronger normals
  kethtar: { name: 'Kethtar', hpMult: 3.2, damageMult: 1.8, speed: 46, height: 85, attackRange: 82, attackCooldownMs: 1400, drop: 'laukymės raktas', gold: 90, behaviour: 'boss', fixedLevel: 4, xp: 130 },
  orunash: { name: 'Orunash', hpMult: 17, damageMult: 4.5, speed: 62, height: 140, attackRange: 96, attackCooldownMs: 1600, drop: 'kibirkštis', gold: 150, behaviour: 'boss', fixedLevel: 5, xp: 200 },
  // UMDUL (levels 5-10). Heights: small 20-30, medium 40-55, large 70-80,
  // mini-boss 85, boss 130-145. Gold is the level-1 base; mobStats scales it.
  dulilk: { name: 'Dulilk', hpMult: 2, damageMult: 0.9, speed: 42, height: 44, attackRange: 52, attackCooldownMs: 1500, drop: 'kiautas', gold: 11, behaviour: 'melee' },
  shozi: { name: 'Shozi', hpMult: 0.6, damageMult: 1, speed: 118, height: 26, attackRange: 44, attackCooldownMs: 1000, drop: 'sparnas', gold: 8, behaviour: 'melee' },
  dulzi: { name: 'Dulzi', hpMult: 1, damageMult: 1.3, speed: 104, height: 30, attackRange: 46, attackCooldownMs: 1100, drop: 'dyglys', gold: 9, behaviour: 'melee' },
  umzi: { name: 'Umzi', hpMult: 0.7, damageMult: 1.2, speed: 110, height: 24, attackRange: 44, attackCooldownMs: 950, drop: 'dantis', gold: 8, behaviour: 'melee' },
  orudul: { name: 'Orudul', hpMult: 0.9, damageMult: 1.4, speed: 24, height: 48, attackRange: 240, attackCooldownMs: 2000, drop: 'kristalo šukė', gold: 12, behaviour: 'pinecone' },
  dultar: { name: 'Dultar', hpMult: 1.8, damageMult: 1.3, speed: 50, height: 55, attackRange: 220, attackCooldownMs: 1800, drop: 'rūda', gold: 14, behaviour: 'pinecone' },
  dulzigra: { name: 'Dulzigra', hpMult: 3.2, damageMult: 1.8, speed: 48, height: 85, attackRange: 84, attackCooldownMs: 1400, drop: 'batai', gold: 220, behaviour: 'boss', fixedLevel: 8, xp: 280 },
  gradul: { name: 'Gradul', hpMult: 6, damageMult: 1.7, speed: 44, height: 138, attackRange: 98, attackCooldownMs: 1600, drop: 'sargo ženklas', gold: 350, behaviour: 'boss', fixedLevel: 10, xp: 450 },
  // NASHUM (levels 10-15)
  umilk: { name: 'Umilk', hpMult: 1, damageMult: 1, speed: 54, height: 48, attackRange: 50, attackCooldownMs: 1300, drop: 'skuduras', gold: 10, behaviour: 'melee' },
  nashzi: { name: 'Nashzi', hpMult: 0.6, damageMult: 0.8, speed: 96, height: 22, attackRange: 42, attackCooldownMs: 900, drop: 'kraujas', gold: 8, behaviour: 'melee' },
  nashilk: { name: 'Nashilk', hpMult: 0.8, damageMult: 1.2, speed: 72, height: 50, attackRange: 50, attackCooldownMs: 1200, drop: 'rūkas', gold: 11, behaviour: 'melee' },
  umketh: { name: 'Umketh', hpMult: 1.6, damageMult: 0.9, speed: 38, height: 76, attackRange: 62, attackCooldownMs: 1600, drop: 'dumbliai', gold: 14, behaviour: 'melee' },
  nashoru: { name: 'Nashoru', hpMult: 0.7, damageMult: 1.8, speed: 88, height: 30, attackRange: 46, attackCooldownMs: 1000, drop: 'netikra moneta', gold: 13, behaviour: 'melee' },
  umtar: { name: 'Umtar', hpMult: 2, damageMult: 1.4, speed: 58, height: 55, attackRange: 64, attackCooldownMs: 1400, drop: 'varinė plokštelė', gold: 15, behaviour: 'melee' },
  umgra: { name: 'Umgra', hpMult: 3.2, damageMult: 1.8, speed: 42, height: 85, attackRange: 86, attackCooldownMs: 1500, drop: 'amuletas', gold: 450, behaviour: 'boss', fixedLevel: 13, xp: 800 },
  nashvei: { name: 'Nashvei', hpMult: 6, damageMult: 1.7, speed: 56, height: 140, attackRange: 96, attackCooldownMs: 1500, drop: 'epinis daiktas', gold: 700, behaviour: 'boss', fixedLevel: 15, xp: 1400 },
  // VEINASH (levels 15-20)
  shotar: { name: 'Shotar', hpMult: 1.6, damageMult: 1.4, speed: 62, height: 55, attackRange: 56, attackCooldownMs: 1250, drop: 'juodas plienas', gold: 15, behaviour: 'melee' },
  tarnash: { name: 'Tarnash', hpMult: 0.9, damageMult: 1.4, speed: 66, height: 48, attackRange: 260, attackCooldownMs: 1900, drop: 'templė', gold: 13, behaviour: 'pinecone' },
  veizi: { name: 'Veizi', hpMult: 0.6, damageMult: 0.9, speed: 116, height: 24, attackRange: 44, attackCooldownMs: 950, drop: 'raidė', gold: 10, behaviour: 'melee' },
  shonash: { name: 'Shonash', hpMult: 1, damageMult: 1.8, speed: 102, height: 50, attackRange: 50, attackCooldownMs: 1050, drop: 'šešėlio gija', gold: 14, behaviour: 'melee' },
  veigra: { name: 'Veigra', hpMult: 2.2, damageMult: 1.7, speed: 34, height: 80, attackRange: 68, attackCooldownMs: 1700, drop: 'marmuras', gold: 17, behaviour: 'melee' },
  nashgra: { name: 'Nashgra', hpMult: 3, damageMult: 1.6, speed: 44, height: 78, attackRange: 66, attackCooldownMs: 1600, drop: 'siūlas', gold: 18, behaviour: 'split' },
  oruzi: { name: 'Oruzi', hpMult: 3.2, damageMult: 1.9, speed: 58, height: 85, attackRange: 84, attackCooldownMs: 1350, drop: 'legendinis daiktas', gold: 900, behaviour: 'boss', fixedLevel: 18, xp: 1700 },
  shovei: { name: 'Umbrakh', hpMult: 6, damageMult: 1.9, speed: 78, height: 145, attackRange: 96, attackCooldownMs: 1300, drop: 'vardas', gold: 1500, behaviour: 'boss', fixedLevel: 20, xp: 1500 },
  umrenzi: { name: 'Umrenzi', hpMult: 0.8, damageMult: 1.4, speed: 106, height: 52, attackRange: 58, attackCooldownMs: 1300, drop: 'žuvies dantis', gold: 11, behaviour: 'melee' },
  renilk: { name: 'Renilk', hpMult: 0.6, damageMult: 0.75, speed: 44, height: 44, attackRange: 50, attackCooldownMs: 1500, drop: 'kriauklės šukė', gold: 11, behaviour: 'melee' },
  saltar: { name: 'Saltar', hpMult: 1.5, damageMult: 1.5, speed: 56, height: 50, attackRange: 56, attackCooldownMs: 1400, drop: 'inkaro grandis', gold: 16, behaviour: 'melee' },
  tarren: { name: 'Tarren', hpMult: 4, damageMult: 1.9, speed: 52, height: 95, attackRange: 150, attackCooldownMs: 1200, drop: 'trimitas', gold: 1300, behaviour: 'boss', fixedLevel: 23, xp: 2200 },
  veitar: { name: 'Veitar', hpMult: 7.2, damageMult: 3.3, speed: 62, height: 96, attackRange: 180, attackCooldownMs: 1400, drop: 'vardas', gold: 2000, behaviour: 'boss', fixedLevel: 24, xp: 2500 },
};
export interface MobStats {
  kind: EnemyKind; name: string; level: number; maxHp: number; damage: number;
  speed: number; height: number; attackRange: number; attackCooldownMs: number;
  xp: number; gold: number; drop: string; behaviour: MobBehaviour;
}
export function mobLevelAt(x: number): number {
  // Shoketh (unchanged): 1 at the gates rising to 5 deep right.
  if (x < 1700) return 1;
  if (x < 2267) return 2;
  if (x < 2700) return 3;
  if (x < 3433) return 4;
  if (x < 4600) return 5;
  // Later zones: one level per 600px across the zone span, capped at the
  // zone maximum (Umdul 4600-8200: 5-10, Nashum 8200-11800: 10-15,
  // Veinash 11800+: 15-20).
  if (x < 8200) return Math.min(10, 5 + Math.floor((x - 4600) / 600));
  if (x < 11800) return Math.min(15, 10 + Math.floor((x - 8200) / 600));
  if (x < 15400) return Math.min(20, 15 + Math.floor((x - 11800) / 600));
  return Math.min(25, 20 + Math.floor(Math.max(0, x - 16700) / 700));
}
export const LATE_LEVEL = 20;
const growth = (level: number, early: number, late: number): number =>
  early ** (Math.min(level, LATE_LEVEL) - 1) * late ** Math.max(0, level - LATE_LEVEL);
export function xpForKill(enemyLevel: number, heroLevel: number): number {
  const base = 6 + 4 * enemyLevel;
  return heroLevel - enemyLevel >= 4 ? Math.floor(base * 0.25) : base;
}
export function mobStats(kind: EnemyKind, x: number): MobStats {
  const def = ENEMIES[kind];
  const level = def.fixedLevel ?? mobLevelAt(x);
  return {
    kind,
    name: def.name,
    level,
    maxHp: Math.round(ENEMY_BASE.hp * def.hpMult * growth(level, 1.18, 1.1)),
    damage: Math.max(1, Math.round(ENEMY_BASE.damage * def.damageMult * growth(level, 1.12, 1.07))),
    speed: def.speed,
    height: def.height,
    attackRange: def.attackRange,
    attackCooldownMs: def.attackCooldownMs,
    xp: def.xp ?? xpForKill(level, level),
    gold: def.fixedLevel ? def.gold : Math.round(def.gold * growth(level, 1.15, 1.08)),
    drop: def.drop,
    behaviour: def.behaviour,
  };
}
// Mixed groups of 2-3 different kinds spread over the whole level, none in
// Orutar itself. The first location holds only weak Shoilk and Kethilk;
// Kethzi, Kethum and Oruilk start in the second, Kethgra guards the third.
export const MOB_PLACEMENTS: readonly (readonly [EnemyKind, number])[] = [
  ['shoilk', 1300],
  ['shoilk', 1430],
  ['kethilk', 1570],
  ['shoilk', 1720],
  ['shoilk', 1850],
  ['kethilk', 1980],
  ['shoilk', 2100],
  ['kethzi', 2440],
  ['kethum', 2540],
  ['kethzi', 2630],
  ['oruilk', 2730],
  ['kethum', 2830],
  ['kethzi', 2930],
  ['kethilk', 3030],
  ['kethum', 3120],
  ['kethzi', 3215],
  ['oruilk', 3310],
  ['kethzi', 3580],
  ['kethum', 3660],
  ['kethzi', 3730],
  ['kethgra', 3790],
];

// Later zones, same mixed-group idea: no identical neighbours, quest kinds
// present in at least the quest count before the zone boss (8 Dultar,
// 10 Umtar, 8 Nashoru, 5 Shotar, 5 Tarnash), mini-boss then boss near each
// zone end. Kept separate from MOB_PLACEMENTS (Shoketh) until the scene's
// world spans these x ranges; ALL_MOB_PLACEMENTS is the combined list.
export type EnemyZoneId = 'umdul' | 'nashum' | 'veinash' | 'renum';
export const ZONE_PLACEMENTS: Record<EnemyZoneId, readonly (readonly [EnemyKind, number])[]> = {
  umdul: [
    ['dulilk', 4730], ['shozi', 4785], ['dultar', 4890], ['dulzi', 4995],
    ['umzi', 5100], ['orudul', 5205], ['dultar', 5310], ['dulilk', 5415],
    ['shozi', 5520], ['dulzi', 5625], ['dultar', 5730], ['umzi', 5930],
    ['orudul', 5940], ['dulilk', 6045], ['dultar', 6150], ['shozi', 6255],
    ['dulzi', 6360], ['umzi', 6465], ['dultar', 6570], ['orudul', 6675],
    ['dulilk', 6780], ['dultar', 6885], ['shozi', 6990], ['dulzi', 7130],
    ['dultar', 7200], ['umzi', 7305], ['dultar', 7410],
    ['dulzigra', 7600], ['gradul', 8000],
  ],
  nashum: [
    ['umtar', 8330], ['umilk', 8375], ['nashoru', 8470], ['nashzi', 8565],
    ['umtar', 8660], ['nashoru', 8755], ['umtar', 8850], ['nashilk', 8945],
    ['nashoru', 9040], ['umketh', 9135], ['umtar', 9230], ['nashoru', 9325],
    ['umtar', 9420], ['umilk', 9515], ['nashoru', 9663], ['nashzi', 9705],
    ['umtar', 9800], ['nashoru', 9895], ['umtar', 9990], ['nashilk', 10085],
    ['nashoru', 10180], ['umketh', 10275], ['umtar', 10370], ['nashoru', 10465],
    ['umtar', 10560], ['umilk', 10655], ['nashoru', 10750], ['nashzi', 10845],
    ['umtar', 10997], ['nashoru', 11035],
    ['umgra', 11200], ['nashvei', 11600],
  ],
  veinash: [
    ['shotar', 11930], ['veizi', 11990], ['tarnash', 12100], ['shonash', 12210],
    ['veigra', 12320], ['shotar', 12430], ['tarnash', 12540], ['nashgra', 12650],
    ['veizi', 12760], ['shotar', 12870], ['shonash', 12980], ['tarnash', 13163],
    ['veigra', 13200], ['shotar', 13310], ['veizi', 13420], ['tarnash', 13530],
    ['nashgra', 13640], ['shonash', 13750], ['shotar', 13860], ['veigra', 13970],
    ['tarnash', 14080], ['veizi', 14190], ['nashgra', 14397], ['shonash', 14410],
    ['oruzi', 14600], ['shovei', 15100],
  ],
  renum: [
    ['renilk', 16962], ['umrenzi', 17074], ['umrenzi', 17186],
    ['renilk', 17298], ['umrenzi', 17410], ['umrenzi', 17522], ['umrenzi', 17634],
    ['renilk', 17746], ['umrenzi', 17858], ['umrenzi', 17970], ['saltar', 18130], ['umrenzi', 18228],
    ['saltar', 18326], ['renilk', 18424], ['saltar', 18522], ['umrenzi', 18620],
    ['saltar', 18718], ['saltar', 18816], ['umrenzi', 18914], ['saltar', 19012],
    ['tarren', 19310],
  ],
};
export const ALL_MOB_PLACEMENTS: readonly (readonly [EnemyKind, number])[] = [
  ...MOB_PLACEMENTS,
  ...ZONE_PLACEMENTS.umdul,
  ...ZONE_PLACEMENTS.nashum,
  ...ZONE_PLACEMENTS.veinash,
  ...ZONE_PLACEMENTS.renum,
];

// Behaviour decisions (pure, tested).
export type KethilkAction = 'approach' | 'throw' | 'retreat';
export function kethilkAction(distance: number): KethilkAction {
  const d = Math.abs(distance);
  if (d < 130) return 'retreat';
  if (d <= 230) return 'throw';
  return 'approach';
}
export const ORUILK_FUSE_MS = 700;
export const ORUILK_BLAST_RADIUS = 88;
export function oruilkShouldFuse(distance: number): boolean {
  return Math.abs(distance) <= 44;
}
export function oruilkBlastHits(distance: number): boolean {
  return Math.abs(distance) <= ORUILK_BLAST_RADIUS;
}
export interface SplitChild { offsetX: number; hp: number; scale: number }
export function kethumSplit(maxHp: number): SplitChild[] {
  const hp = Math.max(1, Math.round(maxHp * 0.4));
  return [{ offsetX: -30, hp, scale: 0.6 }, { offsetX: 30, hp, scale: 0.6 }];
}
export function pineconeHits(heroX: number, targetX: number): boolean {
  return Math.abs(heroX - targetX) <= 36;
}

// Dulilk is a normal killable enemy: full damage from every side, just more
// HP (hpMult 2). No front invulnerability/reduction — he turns too fast.
export const dulilkDamage = (amount: number, _heroX: number, _enemyX: number, _facing: number): number => amount;
