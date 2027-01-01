// Location progression: Orutar + 4 zones x 3 sub-locations over the existing
// continuous world (x ranges unchanged, so saves/quests/placements keep working).
// The world is walked continuously: crossing into the next sub-location
// shows its banner and palette. Stone tablets are landmarks and the death
// respawn point for their location; fast travel (Žemėlapis) is optional and
// only to unlocked locations. Campfires stand in towns.
// Boss locations have a gate at the location edge; the action button there
// loads that boss's separate arena/intro. Main bosses stay dead (grave
// only); mini-bosses return later for repeat/global quests.

export type ZoneKey = 'orutar' | 'shoketh' | 'umdul' | 'nashum' | 'veinash' | 'veikai' | 'renum';

export interface LocationDef {
  id: string;
  zone: ZoneKey;
  zoneName: string;
  name: string;
  subtitle: string;
  fromX: number;
  toX: number;
  /** Hero appears here after travelling. */
  spawnX: number;
  /** Campfire x, or null. Only towns have one; it heals, but death
   *  respawn is always at the current location's travel tablet. */
  campfireX: number | null;
  /** Travel tablet / portal near the location end. */
  tabletX: number;
  secretX: number;
  secretName: string;
  secretLine: string;
  /** Quest stage (index into QUESTS) needed to enter. */
  requiredStage: number;
  requiredLevel: number;
  requirementText: string;
  enemies: readonly string[];
  tint: number;
  ground: number;
  stone: number;
  hazeAlpha: number;
  chapter?: 2;
  walk?: { readonly stage: number; readonly reason: string };
}

export interface ProgressState {
  questStage: number;
  level: number;
  /** Boss kinds defeated at least once (persisted; inferred for old saves). */
  defeatedBosses: readonly string[];
}

const loc = (def: LocationDef): LocationDef => def;

export const LOCATIONS: readonly LocationDef[] = [
  loc({ id: 'orutar', zone: 'orutar', zoneName: 'Orutar', name: 'Orutar', subtitle: 'kaimas prie vartų',
    fromX: 0, toX: 1100, spawnX: 300, campfireX: 180, tabletX: 1040,
    secretX: 880, secretName: 'Senas šulinys', secretLine: 'Šulinyje atspindi Lempa, nors ji užgesusi.',
    requiredStage: 0, requiredLevel: 1, requirementText: '', enemies: [],
    tint: 0x8a5a44, ground: 0x17181c, stone: 0x23242a, hazeAlpha: 1 }),
  // SHOKETH — šešėlių miškas
  loc({ id: 'shoketh-1', zone: 'shoketh', zoneName: 'Shoketh', name: 'Pelenų takas', subtitle: 'šešėlių miškas',
    fromX: 1100, toX: 2267, spawnX: 1180, campfireX: null, tabletX: 2200,
    secretX: 2050, secretName: 'Pelenų duobė', secretLine: 'Pelenai dar šilti. Kažkas čia degino daiktus, kurie nebeturėjo šeimininkų.',
    requiredStage: 3, requiredLevel: 1, requirementText: 'pasiimk ginklą iš Dulkan (užduotis „Pirmas plienas“)',
    enemies: ['Shoilk', 'Kethilk', 'Oruilk', 'Kethzi', 'Kethum', 'Kethgra'],
    tint: 0x8a5a44, ground: 0x17181c, stone: 0x23242a, hazeAlpha: 1 }),
  loc({ id: 'shoketh-2', zone: 'shoketh', zoneName: 'Shoketh', name: 'Šnabždančių medžių giria', subtitle: 'šešėlių miškas',
    fromX: 2267, toX: 3433, spawnX: 2340, campfireX: null, tabletX: 3370,
    secretX: 3260, secretName: 'Šnabždantis kelmas', secretLine: 'Kelmas šnabžda: „tar… tar…“',
    requiredStage: 5, requiredLevel: 2, requirementText: 'atlik užduotį „Tuščios lovos“ ir eik ieškoti medkirčių žibintų',
    enemies: ['Oruilk', 'Kethzi', 'Kethum', 'Shoilk', 'Kethilk', 'Kethgra'],
    tint: 0x7a4a52, ground: 0x14131e, stone: 0x201e2c, hazeAlpha: 0.85 }),
  loc({ id: 'shoketh-3', zone: 'shoketh', zoneName: 'Shoketh', name: 'Elnių kaukolių laukymė', subtitle: 'Kethtar ir Orunash lokacijos',
    fromX: 3433, toX: 4600, spawnX: 3500, campfireX: null, tabletX: 3700,
    secretX: 3780, secretName: 'Kaukolių ratas', secretLine: 'Elnių kaukolės visos žiūri į laukymės vidurį.',
    requiredStage: 6, requiredLevel: 3, requirementText: 'atlik užduotį „Dingę medkirčiai“',
    enemies: ['Kethzi', 'Oruilk', 'Kethum', 'Kethtar', 'Orunash'],
    tint: 0x6a3d4e, ground: 0x120f1a, stone: 0x1e1a28, hazeAlpha: 0.7 }),
  // UMDUL — akmuo po vandeniu (all three open together: quest 9 crystals span the zone)
  loc({ id: 'umdul-1', zone: 'umdul', zoneName: 'Umdul', name: 'Užlieta šachta', subtitle: 'akmuo po vandeniu',
    fromX: 4600, toX: 5800, spawnX: 4680, campfireX: null, tabletX: 5730,
    secretX: 5550, secretName: 'Nuskendęs vežimėlis', secretLine: 'Vežimėlyje rūda, kurios niekas neišvežė.',
    requiredStage: 10, requiredLevel: 5, requirementText: 'nugalėk Orunash ir parnešk kibirkštį',
    enemies: ['Dulilk', 'Shozi', 'Dultar', 'Dulzi', 'Umzi', 'Orudul'],
    tint: 0x9fc4e8, ground: 0x0d1622, stone: 0x1d2c3d, hazeAlpha: 0.12 }),
  loc({ id: 'umdul-2', zone: 'umdul', zoneName: 'Umdul', name: 'Kristalų urvas', subtitle: 'akmuo po vandeniu',
    fromX: 5800, toX: 7000, spawnX: 5880, campfireX: null, tabletX: 6930,
    secretX: 6750, secretName: 'Dainuojantis kristalas', secretLine: 'Kristalas skamba, kai prie jo sustoji.',
    requiredStage: 10, requiredLevel: 5, requirementText: 'nugalėk Orunash ir parnešk kibirkštį',
    enemies: ['Orudul', 'Dulilk', 'Dultar', 'Shozi', 'Dulzi', 'Umzi'],
    tint: 0x8fb8e0, ground: 0x0b1420, stone: 0x1a2838, hazeAlpha: 0.1 }),
  loc({ id: 'umdul-3', zone: 'umdul', zoneName: 'Umdul', name: 'Nuskendusių vartų slėnis', subtitle: 'Dulzigra ir Gradul lokacijos',
    fromX: 7000, toX: 8200, spawnX: 7080, campfireX: null, tabletX: 7330,
    secretX: 7350, secretName: 'Vartų varpas', secretLine: 'Varpas po vandeniu tyli jau metus.',
    requiredStage: 10, requiredLevel: 5, requirementText: 'nugalėk Orunash ir parnešk kibirkštį',
    enemies: ['Dultar', 'Umzi', 'Dulzigra', 'Gradul'],
    tint: 0x7aa8d8, ground: 0x0a121e, stone: 0x16242f, hazeAlpha: 0.08 }),
  // NASHUM — mirę vandenys (bridges/song parts span the zone)
  loc({ id: 'nashum-1', zone: 'nashum', zoneName: 'Nashum', name: 'Skenduolių pelkė', subtitle: 'mirę vandenys',
    fromX: 8200, toX: 9533, spawnX: 8280, campfireX: null, tabletX: 9460,
    secretX: 9250, secretName: 'Skenduolio valtis', secretLine: 'Valtis pilna vandens, bet neskęsta.',
    requiredStage: 17, requiredLevel: 10, requirementText: 'nugalėk Gradul ir išklausyk Taroth tiesą',
    enemies: ['Umtar', 'Umilk', 'Nashoru', 'Nashzi', 'Nashilk', 'Umketh'],
    tint: 0x7fae7a, ground: 0x101d14, stone: 0x1d2b20, hazeAlpha: 0.35 }),
  loc({ id: 'nashum-2', zone: 'nashum', zoneName: 'Nashum', name: 'Varpų kapinės', subtitle: 'mirę vandenys',
    fromX: 9533, toX: 10867, spawnX: 9610, campfireX: null, tabletX: 10800,
    secretX: 10450, secretName: 'Bevardis kapas', secretLine: 'Ant akmens tik data. Ta pati naktis.',
    requiredStage: 17, requiredLevel: 10, requirementText: 'nugalėk Gradul ir išklausyk Taroth tiesą',
    enemies: ['Umtar', 'Nashoru', 'Umilk', 'Nashzi', 'Nashilk', 'Umketh'],
    tint: 0x74a06e, ground: 0x0e1a12, stone: 0x1a281e, hazeAlpha: 0.4 }),
  loc({ id: 'nashum-3', zone: 'nashum', zoneName: 'Nashum', name: 'Juodojo vandens šventykla', subtitle: 'Umgra ir Nashvei lokacijos',
    fromX: 10867, toX: 11800, spawnX: 10940, campfireX: null, tabletX: 10960,
    secretX: 11020, secretName: 'Juodasis veidrodis', secretLine: 'Vandenyje matai save — be veido.',
    requiredStage: 17, requiredLevel: 10, requirementText: 'nugalėk Gradul ir išklausyk Taroth tiesą',
    enemies: ['Umtar', 'Nashoru', 'Umgra', 'Nashvei'],
    tint: 0x68925f, ground: 0x0c1710, stone: 0x17241b, hazeAlpha: 0.45 }),
  // VEINASH — pavogtų šešėlių miestas
  loc({ id: 'veinash-1', zone: 'veinash', zoneName: 'Veinash', name: 'Apverstos gatvės', subtitle: 'pavogtų šešėlių miestas',
    fromX: 11800, toX: 13033, spawnX: 11880, campfireX: null, tabletX: 12960,
    secretX: 12700, secretName: 'Apverstas namas', secretLine: 'Durys viršuje, langai apačioje. Viduje tamsu.',
    requiredStage: 24, requiredLevel: 15, requirementText: 'nugalėk Nashvei ir pereik Veinash vartus',
    enemies: ['Shotar', 'Veizi', 'Tarnash', 'Shonash', 'Veigra', 'Nashgra'],
    tint: 0xb08a8a, ground: 0x1a1014, stone: 0x2b2026, hazeAlpha: 0.2 }),
  loc({ id: 'veinash-2', zone: 'veinash', zoneName: 'Veinash', name: 'Tuščių sargų kvartalas', subtitle: 'pavogtų šešėlių miestas',
    fromX: 13033, toX: 14267, spawnX: 13110, campfireX: null, tabletX: 14190,
    secretX: 13950, secretName: 'Sargų būdelė', secretLine: 'Būdelėje dar kabo tuščias šarvas.',
    requiredStage: 24, requiredLevel: 15, requirementText: 'nugalėk Nashvei ir pereik Veinash vartus',
    enemies: ['Tarnash', 'Veizi', 'Shotar', 'Nashgra', 'Shonash', 'Veigra'],
    tint: 0xa67c7c, ground: 0x180e12, stone: 0x281c22, hazeAlpha: 0.22 }),
  loc({ id: 'veinash-3', zone: 'veinash', zoneName: 'Veinash', name: 'Lempos šešėlių rūmai', subtitle: 'Oruzi ir Umbrakh lokacijos',
    fromX: 14267, toX: 15400, spawnX: 14340, campfireX: null, tabletX: 14355,
    secretX: 14380, secretName: 'Šešėlių salė', secretLine: 'Salėje stovi tavo šešėlis. Jis laukia.',
    requiredStage: 24, requiredLevel: 15, requirementText: 'nugalėk Nashvei ir pereik Veinash vartus',
    enemies: ['Shonash', 'Veigra', 'Oruzi', 'Umbrakh'],
    tint: 0x9c6e6e, ground: 0x160c10, stone: 0x24181e, hazeAlpha: 0.25 }),
  loc({ id: 'veikai', zone: 'veikai', zoneName: 'Veikai', name: 'Veikai', subtitle: 'vardų namai', chapter: 2,
    walk: { stage: Infinity, reason: 'į Veikai vyksta tik laivas ant ratų – jis laukia prie Orutar vartų' },
    fromX: 15400, toX: 16700, spawnX: 15500, campfireX: 16080, tabletX: 16640,
    secretX: 16150, secretName: 'Vaiko piešinys', secretLine: 'Trys žmonės prie namo. Vieno veidas ištrintas.',
    requiredStage: 34, requiredLevel: 1, requirementText: 'pakalbėk su žmogumi prie Orutar vartų', enemies: [],
    tint: 0xffe2b8, ground: 0x2a1c22, stone: 0x40302e, hazeAlpha: 0.25 }),
  loc({ id: 'renum-1', zone: 'renum', zoneName: 'Renum', name: 'Druskos krantas', subtitle: 'balso vanduo', chapter: 2,
    walk: { stage: 35, reason: 'pakalbėk su Tarkai' },
    fromX: 16700, toX: 18000, spawnX: 16780, campfireX: null, tabletX: 17940,
    secretX: 17880, secretName: 'Kalbanti kriauklė', secretLine: 'Pridėjai prie ausies. Ji pasakė tavo vardą ir užsičiaupė.',
    requiredStage: 35, requiredLevel: 1, requirementText: 'pakalbėk su Tarkai prie Veikai vartų',
    enemies: ['Umrenzi', 'Renilk'],
    tint: 0xffffff, ground: 0x39403a, stone: 0x565c4c, hazeAlpha: 0 }),
  loc({ id: 'renum-2', zone: 'renum', zoneName: 'Renum', name: 'Gulinčių laivų laukas', subtitle: 'Tarren lokacija', chapter: 2,
    fromX: 18000, toX: 19500, spawnX: 18070, campfireX: null, tabletX: 19050,
    secretX: 18720, secretName: 'Kapitono žurnalas', secretLine: 'Paskutinis įrašas: jūra neišdžiūvo. Ji išėjo.',
    requiredStage: 36, requiredLevel: 1, requirementText: 'nugalėk dešimt Umrenzi',
    enemies: ['Saltar', 'Umrenzi', 'Renilk', 'Tarren'],
    tint: 0xdce8dc, ground: 0x2f3834, stone: 0x4a5247, hazeAlpha: 0 }),
];

export const locationAt = (x: number): LocationDef => {
  // Negative/NaN x must not fall through to the last location (death respawn
  // would teleport the hero to the Veinash tablet).
  if (!Number.isFinite(x) || x < (LOCATIONS[0]?.fromX ?? 0)) return LOCATIONS[0] as LocationDef;
  return LOCATIONS.find((entry) => x >= entry.fromX && x < entry.toX) ?? LOCATIONS[LOCATIONS.length - 1] as LocationDef;
};

export const locationById = (id: string): LocationDef | undefined =>
  LOCATIONS.find((entry) => entry.id === id);

/** The starting location. */
export const STARTING_LOCATION_ID = 'orutar';
export const hasCampfire = (location: LocationDef): boolean =>
  location.campfireX !== null;
export const campfireLocations = (): LocationDef[] => LOCATIONS.filter(hasCampfire);

/** Death respawn: START of the sub-location where the hero died. The tablet
 *  sits at the location END, beyond the bosses — respawning there skipped
 *  bosses (Marius: dying in 3rd location woke beyond all bosses). */
export const deathRespawnLocation = (heroX: number): LocationDef => locationAt(heroX);
export const deathRespawnX = (heroX: number): number => deathRespawnLocation(heroX).spawnX;

export interface LocationStatus {
  location: LocationDef;
  unlocked: boolean;
  /** Concrete Lithuanian requirements still missing (empty when unlocked). */
  missing: readonly string[];
}

export const locationStatus = (location: LocationDef, progress: ProgressState): LocationStatus => {
  const missing: string[] = [];
  if (progress.questStage < location.requiredStage) missing.push(location.requirementText);
  if (progress.level < location.requiredLevel) missing.push(`pasiek ${location.requiredLevel} lygį (dabar ${progress.level})`);
  return { location, unlocked: missing.length === 0, missing };
};

export const allLocationStatuses = (progress: ProgressState): LocationStatus[] =>
  LOCATIONS.map((location) => locationStatus(location, progress));

/** Travel is only ever to an unlocked location — progression cannot be skipped. */
export const canTravelTo = (id: string, progress: ProgressState): boolean => {
  const location = locationById(id);
  return location !== undefined && locationStatus(location, progress).unlocked;
};

// --- Boss locations (gate at the edge) ----------------------

export interface BossLocationDef {
  kind: string;
  name: string;
  mini: boolean;
  /** Invisible trigger / left edge of the separate boss location. */
  arenaFromX: number;
  arenaToX: number;
  requiredStage: number;
  requiredLevel: number;
  /** Mini-boss that must be defeated first (main bosses only). */
  requiresDefeated: string | null;
  requirementText: string;
  unlocksText: string;
}

export const BOSS_LOCATIONS: BossLocationDef[] = [
  { kind: 'kethtar', name: 'Kethtar', mini: true, arenaFromX: 3820, arenaToX: 4160,
    requiredStage: 8, requiredLevel: 3, requiresDefeated: null,
    requirementText: 'atlik užduotis „Ragai tarp šakų“ ir „Gyvi sakai“', unlocksText: 'Orunash lokacija' },
  { kind: 'orunash', name: 'Orunash', mini: false, arenaFromX: 4200, arenaToX: 4600,
    requiredStage: 9, requiredLevel: 4, requiresDefeated: 'kethtar',
    requirementText: 'nugalėk Kethtar ir atlik užduotį „Ragai tarp šakų“', unlocksText: 'Umdul' },
  { kind: 'dulzigra', name: 'Dulzigra', mini: true, arenaFromX: 7450, arenaToX: 7820,
    requiredStage: 13, requiredLevel: 7, requiresDefeated: null,
    requirementText: 'atlik užduotis „Akmens kasėjai“ ir „Balsai šachtoje“', unlocksText: 'Gradul lokacija' },
  { kind: 'gradul', name: 'Gradul', mini: false, arenaFromX: 7840, arenaToX: 8200,
    requiredStage: 15, requiredLevel: 9, requiresDefeated: 'dulzigra',
    requirementText: 'nugalėk Dulzigra ir atidaryk sklendes („Skęstanti šachta“)', unlocksText: 'Nashum' },
  { kind: 'umgra', name: 'Umgra', mini: true, arenaFromX: 11080, arenaToX: 11420,
    requiredStage: 21, requiredLevel: 12, requiresDefeated: null,
    requirementText: 'atlik užduotis „Skenduolių giesmė“ ir „Varpas be garso“', unlocksText: 'Nashvei lokacija' },
  { kind: 'nashvei', name: 'Nashvei', mini: false, arenaFromX: 11440, arenaToX: 11800,
    requiredStage: 23, requiredLevel: 14, requiresDefeated: 'umgra',
    requirementText: 'nugalėk Umgra ir išsklaidyk Nashoru („Netikros šviesos“)', unlocksText: 'Veinash' },
  { kind: 'oruzi', name: 'Oruzi', mini: true, arenaFromX: 14480, arenaToX: 14860,
    requiredStage: 29, requiredLevel: 17, requiresDefeated: null,
    requirementText: 'uždek 5 fakelus („Šviesos rijikas“)', unlocksText: 'Umbrakh lokacija' },
  { kind: 'shovei', name: 'Umbrakh', mini: false, arenaFromX: 14880, arenaToX: 15400,
    requiredStage: 31, requiredLevel: 19, requiresDefeated: 'oruzi',
    requirementText: 'nugalėk Oruzi ir surink sargų ženklus („Lempos kambarys“)', unlocksText: 'tiesą apie tave' },
  { kind: 'tarren', name: 'Tarren', mini: true, arenaFromX: 19080, arenaToX: 19500,
    requiredStage: 38, requiredLevel: 20, requiresDefeated: null,
    requirementText: 'atlik užduotį „Laivas be įgulos“', unlocksText: 'kelias prie švyturio' },
];

export const VEITAR_GATE: BossLocationDef = {
  kind: 'veitar', name: 'Veitar', mini: true, arenaFromX: 1700, arenaToX: 2140,
  requiredStage: 0, requiredLevel: 1, requiresDefeated: null, requirementText: '', unlocksText: '',
};

export const setVeitarGate = (active: boolean): void => {
  const index = BOSS_LOCATIONS.indexOf(VEITAR_GATE);
  if (active && index < 0) BOSS_LOCATIONS.push(VEITAR_GATE);
  else if (!active && index >= 0) BOSS_LOCATIONS.splice(index, 1);
};

export const bossLocationFor = (kind: string): BossLocationDef | undefined =>
  BOSS_LOCATIONS.find((gate) => gate.kind === kind);

export interface BossLocationStatus {
  gate: BossLocationDef;
  unlocked: boolean;
  defeated: boolean;
  missing: readonly string[];
}

export const bossLocationStatus = (gate: BossLocationDef, progress: ProgressState): BossLocationStatus => {
  const defeated = progress.defeatedBosses.includes(gate.kind);
  // A defeated mini-boss can be fought again after it returns; a defeated
  // main boss never returns, so its location stays walkable (grave only).
  if (defeated) return { gate, unlocked: true, defeated, missing: [] };
  const missing: string[] = [];
  if (progress.questStage < gate.requiredStage) missing.push(gate.requirementText);
  if (gate.requiresDefeated && !progress.defeatedBosses.includes(gate.requiresDefeated)
    && !missing.includes(gate.requirementText)) missing.push(gate.requirementText);
  if (progress.level < gate.requiredLevel) missing.push(`pasiek ${gate.requiredLevel} lygį (dabar ${progress.level})`);
  return { gate, unlocked: missing.length === 0, defeated, missing };
};

export const lockedBossMessage = (status: BossLocationStatus): string =>
  `Dar neįvykdyta: ${status.missing.join('; ')}.`;

/**
 * Bosses a save has certainly defeated, inferred from quest stage, so old
 * saves (before the defeated-bosses list existed) keep their arenas open.
 */
export const inferredDefeatedBosses = (questStage: number): string[] =>
  BOSS_LOCATIONS.filter((gate) => gate !== VEITAR_GATE && questStage > gate.requiredStage).map((gate) => gate.kind);

export const parseDefeatedBosses = (raw: string | null, questStage: number): string[] => {
  let stored: string[] = [];
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    // Unknown kinds are preserved so a newer save round-trips through this
    // build instead of losing defeated bosses on re-save.
    if (Array.isArray(parsed)) stored = parsed.filter((v): v is string => typeof v === 'string' && v.length > 0);
  } catch { stored = []; }
  return [...new Set([...stored, ...inferredDefeatedBosses(questStage)])].slice(0, 100);
};

/** Keep a boss inside its own location. A home-centred radius let Kethtar /
 *  Orunash chase into the neighbouring boss location/zone,
 *  where the home-location check froze them. */
export const clampBossArenaX = (gate: BossLocationDef, x: number): number => {
  if (!Number.isFinite(x)) return (gate.arenaFromX + gate.arenaToX) / 2;
  return Math.min(gate.arenaToX - 24, Math.max(gate.arenaFromX + 24, x));
};

export interface WalkStatus { open: boolean; reason: string }

export const walkStatus = (location: LocationDef, progress: ProgressState): WalkStatus => {
  if (location.walk && progress.questStage < location.walk.stage) return { open: false, reason: location.walk.reason };
  const previous = LOCATIONS[LOCATIONS.indexOf(location) - 1];
  if (!previous || previous.zone === 'orutar' || previous.zone === location.zone) return { open: true, reason: '' };
  const boss = BOSS_LOCATIONS.find((gate) => !gate.mini && gate.arenaToX === previous.toX);
  if (!boss || progress.defeatedBosses.includes(boss.kind)) return { open: true, reason: '' };
  return { open: false, reason: `nugalėk ${boss.name}` };
};

export const travelStatuses = (progress: ProgressState, reached: readonly string[]): LocationStatus[] =>
  LOCATIONS.map((location, index) => {
    if (locationStatus(location, progress).unlocked || reached.includes(location.id)) {
      return { location, unlocked: true, missing: [] };
    }
    const walk = walkStatus(location, progress);
    const previous = LOCATIONS[index - 1];
    return { location, unlocked: false, missing: [walk.open ? `nubėk iki „${previous?.name ?? ''}“ galo` : walk.reason] };
  });

export const parseReachedLocations = (raw: string | null): string[] => {
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    // Unknown ids preserved for newer-save round-trips; travelStatuses
    // simply never matches them against a known location.
    return [...new Set(parsed.filter((id): id is string => typeof id === 'string' && id.length > 0))].slice(0, 100);
  } catch { return []; }
};

// --- Enemy respawn ----------------------------------------------------------
// Slow: a cleared stretch stays cleared while the hero walks it.
export const ENEMY_RESPAWN_MS = 105_000; // 1 min 45 s
export const BOSS_RESPAWN_MS = 120_000;
/** Respawn only when the timer is done AND the hero is far from home. */
export const respawnReady = (now: number, respawnAt: number, heroX: number, homeX: number): boolean =>
  Number.isFinite(now) && Number.isFinite(respawnAt) && Number.isFinite(heroX) && Number.isFinite(homeX)
  && now >= respawnAt && Math.abs(heroX - homeX) > 520;
