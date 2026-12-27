import { describe, expect, it } from 'vitest';
import { ELIXIR_BUNDLE, ELIXIR_MAX, ELIXIR_PRICE, buyElixirs } from '../src/game/ziveth-shop';

describe('Ziveth elixir shop', () => {
  it('buys one HP elixir for gold', () => {
    expect(buyElixirs(100, 2, 1, ELIXIR_PRICE)).toEqual({ ok: true, gold: 70, elixirs: 3 });
  });
  it('bundle is cheaper than five singles', () => {
    expect(ELIXIR_BUNDLE.price).toBeLessThan(ELIXIR_PRICE * ELIXIR_BUNDLE.count);
    expect(buyElixirs(200, 0, ELIXIR_BUNDLE.count, ELIXIR_BUNDLE.price)).toEqual({ ok: true, gold: 65, elixirs: 5 });
  });
  it('does not charge without gold or over the cap', () => {
    expect(buyElixirs(29, 0, 1, ELIXIR_PRICE)).toMatchObject({ ok: false, gold: 29, elixirs: 0, reason: 'gold' });
    expect(buyElixirs(999, ELIXIR_MAX, 1, ELIXIR_PRICE)).toMatchObject({ ok: false, gold: 999, reason: 'full' });
  });
});
