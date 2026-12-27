import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { ENEMIES } from '../src/data/enemies';
import type { EnemyKind } from '../src/data/enemies';
import { codexPortrait } from '../src/game/codex-portrait';
describe('monster codex portraits', () => {
  it('every kind points at a real idle sheet with a sane crop', () => {
    for (const kind of Object.keys(ENEMIES) as EnemyKind[]) {
      const p = codexPortrait(kind);
      expect(existsSync(`public/${p.file}`), kind).toBe(true);
      // First frame visible inside the 54px box: offset left of centre, not blank.
      expect(p.posX, kind).toBeLessThan(27);
      expect(p.posX, kind).toBeGreaterThan(-70);
      expect(p.posY, kind).toBeLessThanOrEqual(3);
      expect(p.sheetW, kind).toBeGreaterThan(54 * 3);
    }
  });
});
