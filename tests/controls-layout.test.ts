import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/style.css', 'utf8');

// First-screenshot proportions Marius asked to restore exactly (390x844):
// tabs bottom 90 (the 90px Muse reserve, never added twice), controls
// bottom 148, small 54px skills row right above jump/action at bottom 246,
// small square elixir left above movement. No host bottom-padding stacking.
describe('phone controls layout', () => {
  it('restores first-screenshot proportions with a single 90px bottom reserve', () => {
    expect(css).toContain('--sa-bottom-offset: 0px;');
    expect(css).not.toContain('bottom: calc(246px + var(--sa-bottom-offset))');
    expect(css).toContain('.sa-tabs { position: absolute; z-index: 20; left: 8px; right: 8px; bottom: 90px;');
    expect(css).toContain('.sa-controls { position: absolute; z-index: 20; left: 10px; right: 10px; bottom: 148px;');
    expect(css).toContain('.sa-skills { position: absolute; z-index: 22; right: 10px; bottom: 246px; display: flex; gap: 8px; }');
    expect(844 - 246 - 54).toBe(544);
    expect(246 - (148 + 88)).toBe(10);
    expect(148 - (90 + 48)).toBe(10);
  });

  it('skills are small 54px squares with square icons, movement/jump/action/tabs as first', () => {
    expect(css).toContain('.sa-skill { position: relative; width: 54px; height: 54px; padding: 0;');
    expect(css).toContain('.sa-skill-icon { display: block; flex: none; width: 44px; height: 44px; max-width: 44px; max-height: 44px; aspect-ratio: 1 / 1; object-fit: contain;');
    expect(css).toContain('.sa-move-btn { width: 72px; height: 72px;');
    expect(css).toContain('.sa-jump { width: 72px; height: 72px;');
    expect(css).toContain('.sa-action { width: 88px; height: 88px;');
    expect(css).toContain('.sa-tabs button { height: 48px;');
  });

  it('every tab row ends 90px above the bottom, controls above tabs', () => {
    // Start-menu bottom bar (was ~9px from the bottom in the probe) and the
    // legacy village/zone tab row use the same 90px reserve as step-a tabs.
    expect(css).toContain('padding: env(safe-area-inset-top) 10px 90px;');
    expect(css).toContain('.bottom-tabs { position: absolute; left: 50%; bottom: 90px;');
    expect(css).toContain('.village-controls { bottom: 148px; }');
    expect(css).toContain('.hud-left-controls, .hud-right-controls { bottom: 148px; }');
    expect(css).not.toContain('bottom: calc(10px + env(safe-area-inset-bottom))');
    expect(css).not.toContain('calc(8px + env(safe-area-inset-bottom))');
  });

  it('elixir is a small square on the left, not a big circle covering the hero', () => {
    expect(css).toContain('.sa-elixir { position: absolute; left: 10px; bottom: 246px; width: 44px; height: 44px; padding: 0; border-radius: 0 !important;');
    const skillsLeft = 390 - 10 - (3 * 54 + 2 * 8);
    expect(skillsLeft - (10 + 44)).toBeGreaterThan(100);
  });
});
