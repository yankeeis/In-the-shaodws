import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SKILLS } from '../src/game/skills';
import { CLASS_SKILL_ICON_FILES, skillIconHtml, skillTooltip } from '../src/game/skill-sprites';

describe('menu skill icons', () => {
  it('assassin cards use the new generated icons, files on disk', () => {
    expect(CLASS_SKILL_ICON_FILES.assassin).toEqual([
      'assets/skills/icon-assassin-1.png',
      'assets/skills/icon-assassin-2.png',
      'assets/skills/icon-assassin-3.png',
    ]);
    for (const file of CLASS_SKILL_ICON_FILES.assassin) {
      expect(file).not.toBeNull();
      expect(existsSync(`public/${file}`)).toBe(true);
    }
    SKILLS.assassin.forEach((def, i) => {
      const html = skillIconHtml('assassin', i, def);
      expect(html).toContain(`<img src="assets/skills/icon-assassin-${i + 1}.png"`);
      expect(html).toContain(def.name);
      expect(html).toContain(`nuo lygio ${def.unlockLevel}`);
      expect(html).toContain(def.description);
      expect(html).toContain(`data-skill-class="assassin" data-skill-index="${i}"`);
    });
  });

  it('archer and mage use generated effect-crop icons, files on disk', () => {
    for (const heroClass of ['archer', 'mage'] as const) {
      expect(CLASS_SKILL_ICON_FILES[heroClass]).toEqual([1, 2, 3].map(
        (i) => `assets/skills/icon-${heroClass}-${i}.png`));
      for (const file of CLASS_SKILL_ICON_FILES[heroClass]) {
        expect(file).not.toBeNull();
        expect(existsSync(`public/${file}`)).toBe(true);
      }
      SKILLS[heroClass].forEach((def, i) => {
        const html = skillIconHtml(heroClass, i, def);
        expect(html).toContain(`<img src="assets/skills/icon-${heroClass}-${i + 1}.png"`);
        expect(html).toContain(def.name);
        expect(html).toContain(def.description);
      });
    }
  });
});

describe('skill descriptions', () => {
  it('every class skill has a short Lithuanian description in its tooltip', () => {
    for (const heroClass of ['assassin', 'archer', 'mage'] as const) {
      for (const def of SKILLS[heroClass]) {
        expect(def.description.length).toBeGreaterThan(20);
        expect(def.description.length).toBeLessThanOrEqual(110);
        expect(skillTooltip(def)).toBe(`${def.name} · nuo lygio ${def.unlockLevel} — ${def.description}`);
      }
    }
  });

  it('assassin descriptions match the new Kraujas mechanics', () => {
    const [dash, fan, dance] = SKILLS.assassin;
    expect(dash.description).toContain('200 %');
    expect(dash.description).toContain('Kraujo žymė');
    expect(dash.description).toContain('laukimas dingsta');
    expect(fan.description).toContain('5 kraujo pjūviai po 80 %');
    expect(fan.description).toContain('dar vieną žymę');
    expect(dance.description).toContain('250 %');
    expect(dance.description).toContain('susprogdina Kraują');
    expect(dance.description).toContain('+50 % už žymę');
  });
});

describe('archer/mage descriptions match mark mechanics', () => {
  it('archer: 220% Taikinys, 12x50% rain, 400% detonate', () => {
    const [pierce, rain, boom] = SKILLS.archer;
    expect(pierce.description).toContain('220 %');
    expect(pierce.description).toContain('Taikinio žymė');
    expect(rain.description).toContain('12 strėlių po 50 %');
    expect(boom.description).toContain('400 %');
    expect(boom.description).toContain('susprogdina Taikinį');
  });
  it('mage: 250% flame, freeze 1,5 s, 600% star detonate', () => {
    const [flame, ring, star] = SKILLS.mage;
    expect(flame.description).toContain('250 %');
    expect(flame.description).toContain('100 % daugiau');
    expect(ring.description).toContain('Šaltį');
    expect(ring.description).toContain('1,5 s');
    expect(star.description).toContain('600 %');
    expect(star.description).toContain('susprogdina Šaltį');
  });
});
