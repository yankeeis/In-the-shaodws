import type { SkillClass } from './skills';

export type TalentIcon = 'sword' | 'heart' | 'whirl' | 'moon' | 'star' | 'shield' | 'skull' | 'leaf' | 'coin'
  | 'bow' | 'staff' | 'flame' | 'frost' | 'shadowDash' | 'fan' | 'dance' | 'pierce' | 'rain' | 'starfall' | 'crystal';

export interface TalentEffects {
  damageFlat: number; damagePct: number; skillDamagePct: number;
  critChance: number; critDamagePct: number;
  maxHp: number; armor: number; regenPerSec: number; lifestealPct: number;
  moveSpeedPct: number; attackSpeedPct: number; skillCooldownPct: number;
  rangeBonus: number; slowBonusMs: number; goldPct: number; xpPct: number;
}

export const emptyTalentEffects = (): TalentEffects => ({
  damageFlat: 0, damagePct: 0, skillDamagePct: 0, critChance: 0, critDamagePct: 0,
  maxHp: 0, armor: 0, regenPerSec: 0, lifestealPct: 0, moveSpeedPct: 0,
  attackSpeedPct: 0, skillCooldownPct: 0, rangeBonus: 0, slowBonusMs: 0, goldPct: 0, xpPct: 0,
});

export interface ClassTalent {
  id: string; branch: string; name: string; desc: string; icon: TalentIcon;
  /** Effect granted by ONE rank. */
  perRank: Partial<TalentEffects>;
}

const t = (id: string, branch: string, name: string, desc: string, icon: TalentIcon,
  perRank: Partial<TalentEffects>): ClassTalent => ({ id, branch, name, desc, icon, perRank });

/** 3 branches x 3 talents per class. Order is row-major: row = tier (locked by spent points). */
export const CLASS_TALENTS: Record<SkillClass, readonly ClassTalent[]> = {
  assassin: [
    t('blood-edge', 'Kraujas', 'Kraujo ašmenys', '+2 žala už rangą', 'sword', { damageFlat: 2 }),
    t('mist-step', 'Rūkas', 'Rūko žingsnis', '+4 % judėjimo greičio už rangą', 'moon', { moveSpeedPct: 0.04 }),
    t('dagger-hand', 'Durklai', 'Durklo ranka', '+4 % atakos greičio už rangą', 'fan', { attackSpeedPct: 0.04 }),
    t('blood-drink', 'Kraujas', 'Kraujo gėrimas', 'Atgauni 2 % padarytos žalos gyvybėmis už rangą', 'heart', { lifestealPct: 0.02 }),
    t('mist-skin', 'Rūkas', 'Rūko oda', '+1 šarvas už rangą (mažina gaunamą žalą)', 'shield', { armor: 1 }),
    t('shadow-arts', 'Durklai', 'Šešėlio menas', 'Gebėjimai +6 % žalos už rangą', 'shadowDash', { skillDamagePct: 0.06 }),
    t('execution', 'Kraujas', 'Mirties pjūvis', '+4 % kritinio šanso ir +10 % kritinės žalos už rangą', 'skull', { critChance: 0.04, critDamagePct: 0.1 }),
    t('vanish', 'Rūkas', 'Išnykimas', 'Gebėjimų atsikrovimas −5 % už rangą', 'dance', { skillCooldownPct: 0.05 }),
    t('thousand-cuts', 'Durklai', 'Tūkstantis pjūvių', '+5 % visos žalos už rangą', 'whirl', { damagePct: 0.05 }),
  ],
  archer: [
    t('keen-eye-2', 'Medžiotojas', 'Aštri akis', '+2 žala už rangą', 'bow', { damageFlat: 2 }),
    t('wind-feet', 'Vėjas', 'Vėjo kojos', '+4 % judėjimo greičio už rangą', 'whirl', { moveSpeedPct: 0.04 }),
    t('snare-hand', 'Spąstai', 'Spąstų ranka', '+6 % aukso už rangą', 'coin', { goldPct: 0.06 }),
    t('long-shot', 'Medžiotojas', 'Tolimas šūvis', '+25 šūvio nuotolio už rangą', 'pierce', { rangeBonus: 25 }),
    t('swift-draw-2', 'Vėjas', 'Greitas tempimas', '+4 % atakos greičio už rangą', 'rain', { attackSpeedPct: 0.04 }),
    t('forest-heart-2', 'Spąstai', 'Miško širdis', '+12 gyvybių už rangą', 'leaf', { maxHp: 12 }),
    t('deadeye-2', 'Medžiotojas', 'Taiklioji akis', '+4 % kritinio šanso ir +10 % kritinės žalos už rangą', 'star', { critChance: 0.04, critDamagePct: 0.1 }),
    t('storm-wind', 'Vėjas', 'Audros vėjas', 'Gebėjimai +6 % žalos už rangą', 'rain', { skillDamagePct: 0.06 }),
    t('tracker-2', 'Spąstai', 'Pėdsekys', '+6 % patirties už rangą', 'leaf', { xpPct: 0.06 }),
  ],
  mage: [
    t('ember-power', 'Ugnis', 'Žarijos galia', '+2 žala už rangą', 'flame', { damageFlat: 2 }),
    t('frost-touch', 'Šaltis', 'Šalčio prisilietimas', 'Sulėtinimas +0,4 sek. už rangą', 'frost', { slowBonusMs: 400 }),
    t('star-mind', 'Žvaigždės', 'Žvaigždžių protas', '+6 % patirties už rangą', 'starfall', { xpPct: 0.06 }),
    t('burning-core', 'Ugnis', 'Degantis branduolys', 'Gebėjimai +6 % žalos už rangą', 'flame', { skillDamagePct: 0.06 }),
    t('ice-armor', 'Šaltis', 'Ledo šarvas', '+1 šarvas ir +6 gyvybės už rangą', 'shield', { armor: 1, maxHp: 6 }),
    t('arcane-flow', 'Žvaigždės', 'Slaptoji tėkmė', 'Gebėjimų atsikrovimas −5 % už rangą', 'crystal', { skillCooldownPct: 0.05 }),
    t('inferno', 'Ugnis', 'Pragaro liepsna', '+5 % visos žalos už rangą', 'flame', { damagePct: 0.05 }),
    t('deep-freeze', 'Šaltis', 'Gilus šaltis', '+3 % kritinio šanso už rangą', 'frost', { critChance: 0.03 }),
    t('sage-heart', 'Žvaigždės', 'Išminčiaus širdis', '+0,6 gyvybės atsinaujinimo per sek. už rangą', 'heart', { regenPerSec: 0.6 }),
  ],
};

export const talentBranches = (heroClass: SkillClass): string[] =>
  [...new Set(CLASS_TALENTS[heroClass].map((talent) => talent.branch))];

export const TALENT_MAX_RANK = 5;
export const TALENT_TIER_REQUIREMENTS = [0, 3, 6] as const;

export const parseTalentRanks = (raw: string | null): number[] => {
  try {
    const parsed = JSON.parse(raw ?? '[]') as unknown;
    if (Array.isArray(parsed)) {
      return Array.from({ length: 9 }, (_, i) =>
        Math.max(0, Math.min(TALENT_MAX_RANK, Math.floor(Number(parsed[i]) || 0))));
    }
  } catch { /* fall through */ }
  return [0, 0, 0, 0, 0, 0, 0, 0, 0];
};

export const talentEffects = (heroClass: SkillClass, ranks: readonly number[]): TalentEffects => {
  const effects = emptyTalentEffects();
  CLASS_TALENTS[heroClass].forEach((talent, index) => {
    const rank = Math.max(0, Math.min(TALENT_MAX_RANK, ranks[index] ?? 0));
    for (const [key, value] of Object.entries(talent.perRank) as [keyof TalentEffects, number][]) {
      effects[key] += value * rank;
    }
  });
  // Caps so stacking one stat cannot break combat.
  effects.skillCooldownPct = Math.min(0.4, effects.skillCooldownPct);
  effects.attackSpeedPct = Math.min(0.4, effects.attackSpeedPct);
  effects.critChance = Math.min(0.5, effects.critChance);
  effects.lifestealPct = Math.min(0.2, effects.lifestealPct);
  return effects;
};
