import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { INTRO_SCENES, INTRO_TEXTS } from '../src/data/story';

describe('animated intro', () => {
  it('five scenes with exact texts in order', () => {
    expect(INTRO_TEXTS).toEqual([
      'Orutar naktimis niekas nebijojo tamsos. Miestą saugojo Lempa.',
      'Vieną naktį kažkas ją užpūtė.',
      'Žmonės neteko šešėlių. Paskui dingo ir patys.',
      'Praėjo metai. Tu atsibundi kelyje ir neprisimeni, kas esi.',
      'Prie vartų dega vienas fakelas. Sargas klausia, kas tu, o tu neturi ką atsakyti.',
    ]);
    expect(INTRO_SCENES.map((s) => s.mood)).toEqual([
      'lamp-lit', 'lamp-dies', 'names-fade', 'hero-walks', 'gate',
    ]);
    expect(INTRO_SCENES.map((s) => s.text)).toEqual([...INTRO_TEXTS]);
  });

  it('characters and lamp use loadable paths, each scene a different picture', () => {
    const css = readFileSync('src/style.css', 'utf8');
    const intro = css.slice(css.indexOf('/* Animated full-screen intro'), css.indexOf('/* Travel tablet location select'));
    // Built CSS sits in dist/assets/ and public files in dist/assets/<path>,
    // so an intro url must not repeat the assets/ prefix (assets/assets = 404,
    // which left only the caption text on screen).
    expect(intro).not.toContain("url('assets/");
    for (const file of [
      'stage1/orume_idle.png', 'stage1/ilme_idle.png', 'stage1/shoilk_idle.png',
      'stage1/taroth_idle.png', 'heroes/assassin_idle.png', 'heroes/assassin_run.png',
      'town/PNG/environment/props-sliced/street-lamp.png',
    ]) {
      expect(intro, file).toContain(`url('${file}')`);
      expect(existsSync(join('public', 'assets', file)), file).toBe(true);
    }
    // Each of the 5 scenes shows a different cast (Marius: same lineup
    // standing in every slide read as frozen): townsfolk under the lit
    // Lamp, townsfolk while it dies and names fade, shadows alone spread
    // wide, hero walking alone, hero + Taroth at the gate. Groups start
    // hidden and cross-fade in only for their scene.
    expect(intro).toContain('.intro-townsfolk, .intro-shadows, .intro-hero, .intro-taroth { opacity: 0; visibility: hidden;');
    for (const rule of [
      '.intro-overlay[data-mood="lamp-lit"] .intro-townsfolk,',
      '.intro-overlay[data-mood="lamp-dies"] .intro-townsfolk,',
      '.intro-overlay[data-mood="names-fade"] .intro-shadows,',
      '.intro-overlay[data-mood="hero-walks"] .intro-hero,',
      '.intro-overlay[data-mood="gate"] .intro-hero,',
      '.intro-overlay[data-mood="gate"] .intro-taroth { opacity: 1; visibility: visible; }',
      '.intro-overlay[data-mood="names-fade"] .intro-shoilk.s1 { left: 6px; }',
      '.intro-overlay[data-mood="names-fade"] .intro-shoilk.s3 { left: 272px; }',
    ]) expect(intro, rule).toContain(rule);
    // No scene shows everyone: hero/Taroth/shadows never in scene 1,
    // townsfolk never in scenes 3-5, shadows never at the gate.
    expect(intro).not.toContain('[data-mood="lamp-lit"] .intro-hero');
    expect(intro).not.toContain('[data-mood="lamp-lit"] .intro-shadows');
    expect(intro).not.toContain('[data-mood="lamp-lit"] .intro-taroth');
    expect(intro).not.toContain('[data-mood="names-fade"] .intro-townsfolk');
    expect(intro).not.toContain('[data-mood="hero-walks"] .intro-townsfolk');
    expect(intro).not.toContain('[data-mood="gate"] .intro-townsfolk');
    expect(intro).not.toContain('[data-mood="gate"] .intro-shadows');
    expect(intro).toContain('.intro-townsfolk { position: absolute; left: 0; right: 0; bottom: 292px;');
    expect(intro).toContain('.intro-darkness { position: absolute; z-index: 2;');
    expect(intro).toContain("z-index: 6; background-image: url('heroes/assassin_idle.png')");
    // Slim caption at the bottom; cast feet ~300px from the bottom, full
    // bodies centre-screen well above it (phone screenshot showed only heads
    // when feet were at 214px). Dark violet sky, no sunset tree layers, and
    // floating names only in scene 2 (lamp-dies), small and fading.
    expect(intro).toContain('.intro-caption { position: absolute; z-index: 10; left: 12px; right: 12px; bottom: calc(90px');
    expect(intro).toContain('padding: 6px 10px;');
    expect(intro).toContain('.intro-hero { left: 87px; bottom: 288px;');
    expect(intro).toContain('.intro-lamp { position: absolute; z-index: 3; left: 50%; bottom: 292px; width: 104px; height: 320px;');
    expect(intro).toContain('.intro-sun, .intro-trees-far, .intro-trees-near { display: none; }');
    expect(intro).not.toContain('bg_Layer1_sky.png');
    expect(intro).toContain('.intro-names { display: none;');
    expect(intro).toContain('.intro-overlay[data-mood="lamp-dies"] .intro-names { display: block; }');
    // Whoever is on screen is fully opaque, never half-transparent.
    expect(intro).not.toMatch(/intro-(townsfolk|shadows|hero|taroth|orume|ilme|shoilk)[^}]*opacity:\s*0?\.\d/);
    // No flicker in place: integer scale only (fractional 2.2/1.4/1.6
    // resampled pixels every frame), idle frames at 6fps steps(6), a smooth
    // transform bob/sway for everyone, and scene 4 hero walks across via
    // transform translation (not left:%, which repainted/shimmered).
    expect(intro).not.toMatch(/scale\(-?\d+\.\d+/);
    expect(intro).toContain('--scale: 2;');
    expect(intro).toContain('animation: intro-sprite-play 1s steps(6) infinite, intro-bob 2.4s ease-in-out infinite alternate;');
    expect(intro).toContain('@keyframes intro-bob');
    expect(intro).toContain('animation: intro-sprite-play .5s steps(6) infinite, intro-hero-walk 6.5s linear infinite;');
    expect(intro).toContain('@keyframes intro-hero-walk { from { transform: translateX(-230px) scale(2); } to { transform: translateX(310px) scale(2); } }');
    expect(intro).not.toContain('intro-flicker 1.6s steps(2)');
  });
});
