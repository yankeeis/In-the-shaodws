export const BOW_PRICE = 100;

export interface BowState { readonly owned: boolean; readonly equipped: boolean }

export const parseBow = (raw: string | null): BowState => ({ owned: raw === 'owned' || raw === 'equipped', equipped: raw === 'equipped' });

export const bowRaw = (state: BowState): string => state.equipped ? 'equipped' : state.owned ? 'owned' : '';

export type BowPurchase =
  | { readonly ok: true; readonly gold: number; readonly bow: BowState }
  | { readonly ok: false; readonly reason: 'owned' | 'gold' };

export const buyBow = (bow: BowState, gold: number): BowPurchase => {
  if (bow.owned) return { ok: false, reason: 'owned' };
  if (gold < BOW_PRICE) return { ok: false, reason: 'gold' };
  return { ok: true, gold: gold - BOW_PRICE, bow: { owned: true, equipped: true } };
};
