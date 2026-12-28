import type { SkillClass } from './skills';

export type TalentIcon = 'sword' | 'heart' | 'whirl' | 'moon' | 'star' | 'shield' | 'skull' | 'leaf' | 'coin'
  | 'bow' | 'staff' | 'flame' | 'frost' | 'shadowDash' | 'fan' | 'dance' | 'pierce' | 'rain' | 'starfall' | 'crystal';

export interface TalentEffects {
  damageFlat: number; damagePct: number; skillDamagePct: number;
  critChance: number; critDamagePct: number;
  maxHp: number; armor: number; regenPerSec: number; lifestealPct: number;
  moveSpeedPct: number; attackSpeedPct: number; skillCooldownPct: number;
  rangeBonus: number; slowBonusMs: number; goldPct: number; xpPct: number; farDamagePct: number;
  killHealPct: number; killRushPct: number; killCdMs: number; shatterPct: number; elixirDropChance: number;
  executePct: number; openerPct: number; lowHpDamagePct: number; doubleHitChance: number; critSplashPct: number;
  pierceSharePct: number; slowChance: number; dodgeChance: number; thornsPct: number; secondWindMs: number; elixirBonusPct: number;
}

export const emptyTalentEffects = (): TalentEffects => ({
  damageFlat: 0, damagePct: 0, skillDamagePct: 0, critChance: 0, critDamagePct: 0,
  maxHp: 0, armor: 0, regenPerSec: 0, lifestealPct: 0, moveSpeedPct: 0,
  attackSpeedPct: 0, skillCooldownPct: 0, rangeBonus: 0, slowBonusMs: 0, goldPct: 0, xpPct: 0, farDamagePct: 0,
  killHealPct: 0, killRushPct: 0, killCdMs: 0, shatterPct: 0, elixirDropChance: 0,
  executePct: 0, openerPct: 0, lowHpDamagePct: 0, doubleHitChance: 0, critSplashPct: 0,
  pierceSharePct: 0, slowChance: 0, dodgeChance: 0, thornsPct: 0, secondWindMs: 0, elixirBonusPct: 0,
});

export interface ClassTalent {
  id: string; branch: string; name: string; desc: string; icon: TalentIcon;
  /** Effect granted by ONE rank. */
  perRank: Partial<TalentEffects>;
  legacyPerRank: Partial<TalentEffects>;
  perks: readonly (readonly [string, Partial<TalentEffects>])[];
}

const t = (id: string, branch: string, name: string, desc: string, icon: TalentIcon,
  perRank: Partial<TalentEffects>, legacyPerRank: Partial<TalentEffects>,
  perks: ClassTalent['perks']): ClassTalent => ({ id, branch, name, desc, icon, perRank, legacyPerRank, perks });

/** 3 branches x 3 talents per class, row-major. */
export const CLASS_TALENTS: Record<SkillClass, readonly ClassTalent[]> = {
  assassin: [
    t('blood-edge', 'Kraujas', 'Kraujo ašmenys', '+2 žala už rangą', 'sword', { damageFlat: 2 },
      { damageFlat: 2 }, [['Priešams su mažiau nei 30 % gyvybių +20 % žalos', { executePct: 0.2 }], ['Kritinis smūgis kliudo ir šalia stovinčius (50 %)', { critSplashPct: 0.5 }]]),
    t('mist-step', 'Rūkas', 'Rūko žingsnis', '+1,6 % judėjimo greičio už rangą', 'moon', { moveSpeedPct: 0.016 },
      { moveSpeedPct: 0.04 }, [['Nužudžius 3 sek. bėgi 20 % greičiau', { killRushPct: 0.2 }], ['15 % šansas išvengti smūgio', { dodgeChance: 0.15 }]]),
    t('dagger-hand', 'Durklai', 'Durklo ranka', '+1,2 % atakos greičio už rangą', 'fan', { attackSpeedPct: 0.012 },
      { attackSpeedPct: 0.04 }, [['12 % šansas smogti dvigubai', { doubleHitChance: 0.12 }], ['Nužudžius gebėjimai atsikrauna 1,5 sek. greičiau', { killCdMs: 1500 }]]),
    t('blood-drink', 'Kraujas', 'Kraujo gėrimas', 'Atgauni 0,4 % padarytos žalos gyvybėmis už rangą', 'heart', { lifestealPct: 0.004 },
      { lifestealPct: 0.02 }, [['Nužudžius atgauni 5 % gyvybių', { killHealPct: 0.05 }], ['Mirtiną smūgį išgyveni (kartą per 90 sek.)', { secondWindMs: 90000 }]]),
    t('mist-skin', 'Rūkas', 'Rūko oda', '+1 šarvas už rangą (mažina gaunamą žalą)', 'shield', { armor: 1 },
      { armor: 1 }, [['10 % šansas išvengti smūgio', { dodgeChance: 0.1 }], ['Smūgiavę gauna atgal 100 % tavo žalos', { thornsPct: 1 }]]),
    t('shadow-arts', 'Durklai', 'Šešėlio menas', 'Gebėjimai +2,4 % žalos už rangą', 'shadowDash', { skillDamagePct: 0.024 },
      { skillDamagePct: 0.06 }, [['Sveikiems priešams +25 % žalos', { openerPct: 0.25 }], ['Nužudžius gebėjimai atsikrauna 2 sek. greičiau', { killCdMs: 2000 }]]),
    t('execution', 'Kraujas', 'Mirties pjūvis', '+1 % kritinio šanso ir +2,5 % kritinės žalos už rangą', 'skull', { critChance: 0.01, critDamagePct: 0.025 },
      { critChance: 0.04, critDamagePct: 0.1 }, [['Priešams su mažiau nei 30 % gyvybių +30 % žalos', { executePct: 0.3 }], ['Turint mažiau nei 35 % gyvybių +30 % žalos', { lowHpDamagePct: 0.3 }]]),
    t('vanish', 'Rūkas', 'Išnykimas', 'Gebėjimų atsikrovimas −1,2 % už rangą', 'dance', { skillCooldownPct: 0.012 },
      { skillCooldownPct: 0.05 }, [['8 % šansas išvengti smūgio', { dodgeChance: 0.08 }], ['Nužudžius 3 sek. bėgi 30 % greičiau', { killRushPct: 0.3 }]]),
    t('thousand-cuts', 'Durklai', 'Tūkstantis pjūvių', '+2,4 % visos žalos už rangą', 'whirl', { damagePct: 0.024 },
      { damagePct: 0.05 }, [['10 % šansas smogti dvigubai', { doubleHitChance: 0.1 }], ['Kritinis smūgis kliudo ir šalia stovinčius (40 %)', { critSplashPct: 0.4 }]]),
  ],
  archer: [
    t('keen-eye-2', 'Medžiotojas', 'Aštri akis', '+2 žala už rangą', 'bow', { damageFlat: 2 },
      { damageFlat: 2 }, [['Sveikiems priešams +25 % žalos', { openerPct: 0.25 }], ['Priešams su mažiau nei 30 % gyvybių +25 % žalos', { executePct: 0.25 }]]),
    t('wind-feet', 'Vėjas', 'Vėjo kojos', '+1,6 % judėjimo greičio už rangą', 'whirl', { moveSpeedPct: 0.016 },
      { moveSpeedPct: 0.04 }, [['Nužudžius 3 sek. bėgi 20 % greičiau', { killRushPct: 0.2 }], ['15 % šansas išvengti smūgio', { dodgeChance: 0.15 }]]),
    t('snare-hand', 'Spąstai', 'Spąstų ranka', '+4 % aukso už rangą', 'coin', { goldPct: 0.04 },
      { goldPct: 0.06 }, [['8 % šansas, kad nužudytas priešas paliks eliksyrą', { elixirDropChance: 0.08 }], ['Pataikius 25 % šansas sulėtinti', { slowChance: 0.25 }]]),
    t('long-shot', 'Medžiotojas', 'Tolimas šūvis', '+1,6 % žalos tolimiems priešams už rangą', 'pierce', { farDamagePct: 0.016 },
      { rangeBonus: 25 }, [['Strėlė pramuša antrą priešą (50 % žalos)', { pierceSharePct: 0.5 }], ['Sveikiems priešams +30 % žalos', { openerPct: 0.3 }]]),
    t('swift-draw-2', 'Vėjas', 'Greitas tempimas', '+1,2 % atakos greičio už rangą', 'rain', { attackSpeedPct: 0.012 },
      { attackSpeedPct: 0.04 }, [['12 % šansas šauti dvigubai', { doubleHitChance: 0.12 }], ['Nužudžius gebėjimai atsikrauna 1,5 sek. greičiau', { killCdMs: 1500 }]]),
    t('forest-heart-2', 'Spąstai', 'Miško širdis', '+12 gyvybių už rangą', 'leaf', { maxHp: 12 },
      { maxHp: 12 }, [['Eliksyrai gydo 30 % daugiau', { elixirBonusPct: 0.3 }], ['Mirtiną smūgį išgyveni (kartą per 90 sek.)', { secondWindMs: 90000 }]]),
    t('deadeye-2', 'Medžiotojas', 'Taiklioji akis', '+1 % kritinio šanso ir +2,5 % kritinės žalos už rangą', 'star', { critChance: 0.01, critDamagePct: 0.025 },
      { critChance: 0.04, critDamagePct: 0.1 }, [['Kritinis šūvis kliudo ir šalia stovinčius (40 %)', { critSplashPct: 0.4 }], ['Priešams su mažiau nei 30 % gyvybių +30 % žalos', { executePct: 0.3 }]]),
    t('storm-wind', 'Vėjas', 'Audros vėjas', 'Gebėjimai +2,4 % žalos už rangą', 'rain', { skillDamagePct: 0.024 },
      { skillDamagePct: 0.06 }, [['Nužudžius gebėjimai atsikrauna 1,5 sek. greičiau', { killCdMs: 1500 }], ['Turint mažiau nei 35 % gyvybių +30 % žalos', { lowHpDamagePct: 0.3 }]]),
    t('tracker-2', 'Spąstai', 'Pėdsekys', '+4 % patirties už rangą', 'leaf', { xpPct: 0.04 },
      { xpPct: 0.06 }, [['Nužudžius atgauni 4 % gyvybių', { killHealPct: 0.04 }], ['Sulėtintas priešas mirdamas sprogsta (80 % žalos)', { shatterPct: 0.8 }]]),
  ],
  mage: [
    t('ember-power', 'Ugnis', 'Žarijos galia', '+2 žala už rangą', 'flame', { damageFlat: 2 },
      { damageFlat: 2 }, [['Priešams su mažiau nei 30 % gyvybių +25 % žalos', { executePct: 0.25 }], ['Kritinis smūgis kliudo ir šalia stovinčius (50 %)', { critSplashPct: 0.5 }]]),
    t('frost-touch', 'Šaltis', 'Šalčio prisilietimas', 'Sulėtinimas +0,12 sek. už rangą', 'frost', { slowBonusMs: 120 },
      { slowBonusMs: 400 }, [['Sulėtintas priešas mirdamas sprogsta (80 % žalos)', { shatterPct: 0.8 }], ['Pataikius 30 % šansas sulėtinti', { slowChance: 0.3 }]]),
    t('star-mind', 'Žvaigždės', 'Žvaigždžių protas', '+4 % patirties už rangą', 'starfall', { xpPct: 0.04 },
      { xpPct: 0.06 }, [['Nužudžius gebėjimai atsikrauna 1,5 sek. greičiau', { killCdMs: 1500 }], ['8 % šansas, kad nužudytas priešas paliks eliksyrą', { elixirDropChance: 0.08 }]]),
    t('burning-core', 'Ugnis', 'Degantis branduolys', 'Gebėjimai +2,4 % žalos už rangą', 'flame', { skillDamagePct: 0.024 },
      { skillDamagePct: 0.06 }, [['Sveikiems priešams +25 % žalos', { openerPct: 0.25 }], ['Turint mažiau nei 35 % gyvybių +30 % žalos', { lowHpDamagePct: 0.3 }]]),
    t('ice-armor', 'Šaltis', 'Ledo šarvas', '+1 šarvas ir +6 gyvybės už rangą', 'shield', { armor: 1, maxHp: 6 },
      { armor: 1, maxHp: 6 }, [['Smūgiavę gauna atgal 100 % tavo žalos', { thornsPct: 1 }], ['Mirtiną smūgį išgyveni (kartą per 90 sek.)', { secondWindMs: 90000 }]]),
    t('arcane-flow', 'Žvaigždės', 'Slaptoji tėkmė', 'Gebėjimų atsikrovimas −1,2 % už rangą', 'crystal', { skillCooldownPct: 0.012 },
      { skillCooldownPct: 0.05 }, [['Eliksyrai gydo 30 % daugiau', { elixirBonusPct: 0.3 }], ['Nužudžius gebėjimai atsikrauna 2 sek. greičiau', { killCdMs: 2000 }]]),
    t('inferno', 'Ugnis', 'Pragaro liepsna', '+2,4 % visos žalos už rangą', 'flame', { damagePct: 0.024 },
      { damagePct: 0.05 }, [['10 % šansas smogti dvigubai', { doubleHitChance: 0.1 }], ['Sulėtintas priešas mirdamas sprogsta (100 % žalos)', { shatterPct: 1 }]]),
    t('deep-freeze', 'Šaltis', 'Gilus šaltis', '+1 % kritinio šanso už rangą', 'frost', { critChance: 0.01 },
      { critChance: 0.03 }, [['Pataikius 20 % šansas sulėtinti', { slowChance: 0.2 }], ['10 % šansas išvengti smūgio', { dodgeChance: 0.1 }]]),
    t('sage-heart', 'Žvaigždės', 'Išminčiaus širdis', '+0,4 gyvybės atsinaujinimo per sek. už rangą', 'heart', { regenPerSec: 0.4 },
      { regenPerSec: 0.6 }, [['Nužudžius atgauni 4 % gyvybių', { killHealPct: 0.04 }], ['Kerai pramuša antrą priešą (40 % žalos)', { pierceSharePct: 0.4 }]]),
  ],
};

export const talentBranches = (heroClass: SkillClass): string[] =>
  [...new Set(CLASS_TALENTS[heroClass].map((talent) => talent.branch))];

export const TALENT_MAX_RANK = 25;
export const TALENT_PERK_RANKS = [10, 25] as const;
export const TALENT_POINTS_PER_LEVEL = 2;
export const TALENT_LEVEL_HEADROOM = 2;
const LEGACY_MAX_RANK = 5;

export interface TalentState {
  ranks: number[];
  paid: number[];
  bonus: number;
  spent: number;
}

const nine = (raw: unknown, max: number): number[] => Array.from({ length: 9 }, (_, i) =>
  Math.max(0, Math.min(max, Math.floor(Number(Array.isArray(raw) ? raw[i] : 0) || 0))));

const sum = (values: readonly number[]): number => values.reduce((a, b) => a + b, 0);

export const emptyTalentState = (): TalentState => ({ ranks: nine([], 0), paid: nine([], 0), bonus: 0, spent: 0 });

const migrate = (heroClass: SkillClass, legacy: readonly number[]): TalentState => {
  const ranks = CLASS_TALENTS[heroClass].map((talent, index) => {
    const old = legacy[index] ?? 0;
    const needed = (Object.entries(talent.legacyPerRank) as [keyof TalentEffects, number][]).map(([key, value]) => {
      const now = talent.perRank[key] ?? talent.perRank.farDamagePct ?? value;
      return key === 'rangeBonus' ? old * 4 : Math.ceil((old * value) / now - 1e-9);
    });
    return Math.min(TALENT_MAX_RANK, Math.max(0, ...needed));
  });
  return { ...emptyTalentState(), ranks, bonus: Math.max(0, sum(ranks) - sum(legacy) * TALENT_POINTS_PER_LEVEL) };
};

export const loadTalentState = (heroClass: SkillClass, raw: string | null, legacyRaw: string | null): TalentState => {
  try {
    const parsed = JSON.parse(raw ?? 'null') as Partial<TalentState> | null;
    if (parsed && typeof parsed === 'object') {
      const ranks = nine(parsed.ranks, TALENT_MAX_RANK);
      return {
        ranks, paid: nine(parsed.paid, TALENT_MAX_RANK).map((n, i) => Math.min(n, ranks[i] ?? 0)),
        bonus: Math.max(0, Math.floor(Number(parsed.bonus) || 0)), spent: Math.max(0, Math.floor(Number(parsed.spent) || 0)),
      };
    }
  } catch { /* fall through */ }
  try {
    return migrate(heroClass, nine(JSON.parse(legacyRaw ?? '[]') as unknown, LEGACY_MAX_RANK));
  } catch { return emptyTalentState(); }
};

export const freeTalentPoints = (state: TalentState, level: number): number =>
  Math.max(0, level * TALENT_POINTS_PER_LEVEL + state.bonus - (sum(state.ranks) - sum(state.paid)));

export const talentRankCap = (level: number): number => Math.min(TALENT_MAX_RANK, level + TALENT_LEVEL_HEADROOM);

export const talentRankPrice = (rank: number): number => Math.round(15 * 1.2 ** rank);

/** Buys one rank, using a free point first. Returns the gold paid, or null when not possible. */
export const buyTalentRank = (state: TalentState, index: number, level: number, gold: number): number | null => {
  const rank = state.ranks[index] ?? 0;
  if (rank >= talentRankCap(level)) return null;
  const price = freeTalentPoints(state, level) > 0 ? 0 : talentRankPrice(rank);
  if (price > gold) return null;
  state.ranks[index] = rank + 1;
  if (price > 0) { state.paid[index] = (state.paid[index] ?? 0) + 1; state.spent += price; }
  return price;
};

/** Clears every rank and returns the gold that was spent on them. */
export const resetTalents = (state: TalentState): number => {
  const refund = state.spent;
  state.ranks = nine([], 0); state.paid = nine([], 0); state.spent = 0;
  return refund;
};

export const talentPerks = (heroClass: SkillClass, ranks: readonly number[]): Partial<TalentEffects>[] =>
  CLASS_TALENTS[heroClass].flatMap((talent, index) =>
    talent.perks.filter((_, i) => (ranks[index] ?? 0) >= (TALENT_PERK_RANKS[i] ?? Infinity)).map(([, effect]) => effect));

export const talentEffects = (heroClass: SkillClass, ranks: readonly number[]): TalentEffects => {
  const effects = emptyTalentEffects();
  CLASS_TALENTS[heroClass].forEach((talent, index) => {
    const rank = Math.max(0, Math.min(TALENT_MAX_RANK, ranks[index] ?? 0));
    for (const [key, value] of Object.entries(talent.perRank) as [keyof TalentEffects, number][]) {
      effects[key] += value * rank;
    }
  });
  for (const perk of talentPerks(heroClass, ranks)) {
    for (const [key, value] of Object.entries(perk) as [keyof TalentEffects, number][]) {
      effects[key] = key === 'secondWindMs' ? value : effects[key] + value;
    }
  }
  effects.dodgeChance = Math.min(0.3, effects.dodgeChance);
  effects.doubleHitChance = Math.min(0.3, effects.doubleHitChance);
  // Caps so stacking one stat cannot break combat.
  effects.skillCooldownPct = Math.min(0.4, effects.skillCooldownPct);
  effects.attackSpeedPct = Math.min(0.4, effects.attackSpeedPct);
  effects.critChance = Math.min(0.5, effects.critChance);
  effects.lifestealPct = Math.min(0.2, effects.lifestealPct);
  return effects;
};
