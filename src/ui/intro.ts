import { lt } from '../locale/lt';
import { INTRO_SCENES } from '../data/story';
import { reducedMotion, updateSettings } from '../game/settings';
import { sfx } from '../audio/sound';

// Animated full-screen story intro: parallax background layers, the Lamp,
// floating names, shadow sprites, the hooded hero walking the road and
// Taroth at the gate. All characters are existing generated sprite strips
// (112px frames, steps() animation); nothing is drawn in code.
const NAMES = ['Taroth', 'Orume', 'Dulkan', 'Ziveth', 'Ilme', 'vei', 'oru', 'tar'];

export const INTRO_PANEL_COUNT = INTRO_SCENES.length;

export const showIntro = (parent: HTMLElement, onDone: () => void): void => {
  let index = 0;
  let typing: number | null = null;
  let typed = 0;
  const reduced = reducedMotion();
  const root = document.createElement('div');
  root.className = `intro-overlay${reduced ? ' reduced-motion' : ''}`;
  root.dataset['mood'] = INTRO_SCENES[0]?.mood ?? 'lamp-lit';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', lt.title);
  root.innerHTML = `
    <div class="intro-stage" role="img" aria-label="Orutar">
      <div class="intro-layer intro-sky"></div>
      <div class="intro-layer intro-sun"></div>
      <div class="intro-layer intro-mountains"></div>
      <div class="intro-layer intro-trees-far"></div>
      <div class="intro-layer intro-trees-near"></div>
      <div class="intro-ground"></div>
      <div class="intro-lamp-glow"></div>
      <div class="intro-lamp"></div>
      <div class="intro-names">${NAMES.map((n, i) => `<span class="intro-name" style="--i:${i}">${n}</span>`).join('')}</div>
      <div class="intro-townsfolk">
        <div class="intro-sprite intro-orume"></div>
        <div class="intro-sprite intro-ilme"></div>
      </div>
      <div class="intro-shadows">
        <div class="intro-sprite intro-shoilk s1"></div>
        <div class="intro-sprite intro-shoilk s2"></div>
        <div class="intro-sprite intro-shoilk s3"></div>
      </div>
      <div class="intro-sprite intro-hero"></div>
      <div class="intro-sprite intro-taroth"></div>
      <div class="intro-darkness"></div>
      <div class="intro-vignette"></div>
    </div>
    <div class="intro-caption">
      <p class="intro-text" aria-live="polite"></p>
      <div class="intro-actions">
        <button type="button" class="intro-skip">${lt.introSkip}</button>
        <div class="intro-dots" aria-hidden="true"></div>
        <button type="button" class="intro-next">${lt.introNext}</button>
      </div>
    </div>`;
  parent.append(root);
  const text = root.querySelector<HTMLParagraphElement>('.intro-text');
  const dots = root.querySelector<HTMLDivElement>('.intro-dots');
  const nextButton = root.querySelector<HTMLButtonElement>('.intro-next');
  const skipButton = root.querySelector<HTMLButtonElement>('.intro-skip');
  if (!text || !dots || !nextButton || !skipButton) {
    root.remove();
    onDone();
    return;
  }
  const dotNodes = INTRO_SCENES.map(() => {
    const dot = document.createElement('span');
    dot.className = 'intro-dot';
    dots.append(dot);
    return dot;
  });
  const stopTyping = (): void => {
    if (typing !== null) window.clearInterval(typing);
    typing = null;
  };
  const render = (): void => {
    const scene = INTRO_SCENES[index];
    if (!scene) return;
    root.dataset['mood'] = scene.mood;
    dotNodes.forEach((dot, i) => dot.classList.toggle('active', i === index));
    nextButton.textContent = index === INTRO_SCENES.length - 1 ? lt.introStart : lt.introNext;
    stopTyping();
    typed = 0;
    if (reduced) {
      text.textContent = scene.text;
      typed = scene.text.length;
      return;
    }
    text.textContent = '';
    typing = window.setInterval(() => {
      typed += 1;
      text.textContent = scene.text.slice(0, typed);
      if (typed >= scene.text.length) stopTyping();
    }, 34);
  };
  const finish = (): void => {
    stopTyping();
    updateSettings({ seenIntro: true });
    window.removeEventListener('keydown', onKey);
    root.remove();
    onDone();
  };
  const advance = (): void => {
    sfx('click');
    const scene = INTRO_SCENES[index];
    if (scene && typed < scene.text.length) {
      stopTyping();
      typed = scene.text.length;
      text.textContent = scene.text;
      return;
    }
    if (index >= INTRO_SCENES.length - 1) finish();
    else {
      index += 1;
      render();
    }
  };
  const onKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') finish();
    else if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowRight') {
      event.preventDefault();
      advance();
    }
  };
  nextButton.addEventListener('click', advance);
  skipButton.addEventListener('click', () => { sfx('click'); finish(); });
  root.querySelector('.intro-stage')?.addEventListener('click', advance);
  window.addEventListener('keydown', onKey);
  render();
  nextButton.focus();
};
