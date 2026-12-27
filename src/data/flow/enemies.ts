import type { ZoneId } from './zones';
// Enemy balance (Marius, 2026-12-27): level 1 enemy = 75 HP, 9 damage.
// HP x1.18^(level-1), damage x1.12^(level-1), then per-enemy multipliers.
// XP per enemy: 6 + 4*level; an enemy 4+ levels weaker gives only 25%.
export const ENEMY_BASE = { hp: 75, damage: 9, hpGrowth: 1.18, damageGrowth: 1.12 } as const;
export interface EnemyDef {
  id: string; name: string; zone: ZoneId;
  kind: 'normal' | 'mini-boss' | 'boss';
  /** Fixed level for mini-bosses/bosses; null = scales inside the zone range. */
  level: number | null;
  hpMult: number | null; damageMult: number | null; // null for bosses: not specified yet
  behaviour: string; drop: string | null;
}
const n = (id: string, name: string, zone: ZoneId, hpMult: number, damageMult: number, behaviour: string, drop: string): EnemyDef =>
  ({ id, name, zone, kind: 'normal', level: null, hpMult, damageMult, behaviour, drop });
const b = (id: string, name: string, zone: ZoneId, kind: 'mini-boss' | 'boss', level: number, behaviour: string): EnemyDef =>
  ({ id, name, zone, kind, level, hpMult: null, damageMult: null, behaviour, drop: null });

export const FLOW_ENEMIES: readonly EnemyDef[] = [
  // SHOKETH 1-5
  n('shoilk', 'Shoilk', 'shoketh', 0.8, 0.8, 'šešėlio vaikas, puola šuoliu', 'pelenai'),
  n('kethilk', 'Kethilk', 'shoketh', 0.6, 0.8, 'slepiasi lapuose, mėto kankorėžius', 'kankorėžis'),
  n('oruilk', 'Oruilk', 'shoketh', 0.4, 1.6, 'žiburėlis, priartėja ir sprogsta', 'žiežirba'),
  n('kethum', 'Kethum', 'shoketh', 1.2, 0.7, 'sakų gleivė, skyla į dvi', 'sakai'),
  n('kethzi', 'Kethzi', 'shoketh', 1, 1.1, 'vilkas su šakų ragais, puola poromis', 'kailis'),
  n('kethgra', 'Kethgra', 'shoketh', 2.5, 1.6, 'medis žmogus, smogia į žemę', 'kieta mediena'),
  b('kethtar', 'Kethtar', 'shoketh', 'mini-boss', 4, 'trys kirčiai kirviu, po jų 2 s pavargęs'),
  b('orunash', 'Orunash', 'shoketh', 'boss', 5, 'elnias su žibintais: įsibėgėja, mėto žibintus, nuo 50% užgesina ekraną'),
  // UMDUL 5-10
  n('dulilk', 'Dulilk', 'umdul', 1.4, 0.9, 'krabas, iš priekio nepažeidžiamas', 'kiautas'),
  n('shozi', 'Shozi', 'umdul', 0.6, 1, 'šikšnosparnis, neria iš viršaus', 'sparnas'),
  n('dulzi', 'Dulzi', 'umdul', 1, 1.3, 'ežys, rieda, reikia peršokti', 'dyglys'),
  n('umzi', 'Umzi', 'umdul', 0.7, 1.2, 'žuvis, iššoka iš vandens', 'dantis'),
  n('orudul', 'Orudul', 'umdul', 0.9, 1.4, 'kristalas ant sienos, šaudo spinduliu', 'kristalo šukė'),
  n('dultar', 'Dultar', 'umdul', 1.8, 1.3, 'suakmenėjęs kasėjas, meta kirtiklį', 'rūda'),
  b('dulzigra', 'Dulzigra', 'umdul', 'mini-boss', 8, 'kirmėlė, lenda ten, kur dreba žemė'),
  b('gradul', 'Gradul', 'umdul', 'boss', 10, 'smūgis su banga, krentantys akmenys, spindulys; nuo 50% trupa grindys'),
  // NASHUM 10-15
  n('umilk', 'Umilk', 'nashum', 1, 1, 'skenduolis, sulėtina', 'skuduras'),
  n('nashzi', 'Nashzi', 'nashum', 0.6, 0.8, 'dėlė, siurbia gyvybes', 'kraujas'),
  n('nashilk', 'Nashilk', 'nashum', 0.8, 1.2, 'vaiduoklis, eina per sienas', 'rūkas'),
  n('umketh', 'Umketh', 'nashum', 1.6, 0.9, 'dumblių krūmas, traukia prie savęs', 'dumbliai'),
  n('nashoru', 'Nashoru', 'nashum', 0.7, 1.8, 'apsimeta auksu, tada puola', 'netikra moneta'),
  n('umtar', 'Umtar', 'nashum', 2, 1.4, 'sargas su ietimi ir skydu', 'varinė plokštelė'),
  b('umgra', 'Umgra', 'nashum', 'mini-boss', 13, 'rupūžė, praryja — greitai spausk veiksmą'),
  b('nashvei', 'Nashvei', 'nashum', 'boss', 15, 'garso bangos, kviečia skenduolius; nuo 50% 3 kopijos, tikroji turi šešėlį'),
  // VEINASH 15-20
  n('shotar', 'Shotar', 'veinash', 1.6, 1.4, 'blokuoja ir atsako smūgiu', 'juodas plienas'),
  n('tarnash', 'Tarnash', 'veinash', 0.9, 1.4, 'šaudo iš lanko', 'templė'),
  n('veizi', 'Veizi', 'veinash', 0.6, 0.9, 'kandis, 5 s pavagia gebėjimą', 'raidė'),
  n('shonash', 'Shonash', 'veinash', 1, 1.8, 'nematomas, matosi akys ir pėdsakai', 'šešėlio gija'),
  n('veigra', 'Veigra', 'veinash', 2.2, 1.7, 'statula, juda tik kai nusisuki', 'marmuras'),
  n('nashgra', 'Nashgra', 'veinash', 3, 1.6, 'žuvęs skyla į du Shoilk', 'siūlas'),
  b('oruzi', 'Oruzi', 'veinash', 'mini-boss', 18, 'gesina fakelus, pažeidžiamas, kol dega bent vienas'),
  b('shovei', 'Shovei', 'veinash', 'boss', 20, 'tavo šešėlis, 3 fazės: tavo gebėjimai, buvusių bosų šešėliai, greitas puolimas su dialogais'),
];
export const enemyById = (id: string): EnemyDef | undefined => FLOW_ENEMIES.find((e) => e.id === id);
export function enemyStatsAt(enemy: EnemyDef, level: number): { hp: number; damage: number } {
  return {
    hp: Math.round(ENEMY_BASE.hp * ENEMY_BASE.hpGrowth ** (level - 1) * (enemy.hpMult ?? 1)),
    damage: Math.round(ENEMY_BASE.damage * ENEMY_BASE.damageGrowth ** (level - 1) * (enemy.damageMult ?? 1)),
  };
}
export function enemyXp(enemyLevel: number, heroLevel: number): number {
  const base = 6 + 4 * enemyLevel;
  return heroLevel - enemyLevel >= 4 ? Math.floor(base * 0.25) : base;
}
