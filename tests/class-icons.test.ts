import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { CLASS_SKILL_ICON_FILES, talentIconFile } from '../src/game/skill-sprites';
import { CLASS_TALENTS } from '../src/game/talents';
describe('per-class skill+talent icons', () => {
  it('each class has 3 skill + 9 talent generated icons, all distinct files', () => {
    const files: string[] = [];
    for (const cls of ['assassin', 'archer', 'mage'] as const) {
      expect(CLASS_SKILL_ICON_FILES[cls]).toHaveLength(3);
      files.push(...CLASS_SKILL_ICON_FILES[cls].filter((f): f is string => !!f));
      expect(CLASS_TALENTS[cls]).toHaveLength(9);
      files.push(...CLASS_TALENTS[cls].map((t) => talentIconFile(cls, t.id)));
    }
    expect(files).toHaveLength(36);
    expect(new Set(files).size).toBe(36);
    for (const f of files) expect(existsSync(`public/${f}`), f).toBe(true);
  });
});
