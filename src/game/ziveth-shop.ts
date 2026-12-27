export const ELIXIR_PRICE = 30;
export const ELIXIR_BUNDLE = { count: 5, price: 135 } as const;
export const ELIXIR_MAX = 99;

export interface ElixirPurchase { readonly ok: boolean; readonly gold: number; readonly elixirs: number; readonly reason?: 'gold' | 'full' }

/** Pure purchase rule for Ziveth's HP elixirs; scene owns saving/UI. */
export const buyElixirs = (gold: number, elixirs: number, count: number, price: number): ElixirPurchase => {
  if (elixirs + count > ELIXIR_MAX) return { ok: false, gold, elixirs, reason: 'full' };
  if (gold < price) return { ok: false, gold, elixirs, reason: 'gold' };
  return { ok: true, gold: gold - price, elixirs: elixirs + count };
};
