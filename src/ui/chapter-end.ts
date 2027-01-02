import { CHAPTER_ONE_RELIT_LINE, CHAPTER_ONE_TITLE, NAME_QUESTION, chapterOneEnding } from '../data/chapter-one';
import { HERO_NAME_MAX, parseHeroName } from '../game/hero-name';
import { reducedMotion } from '../game/settings';
import { sfx } from '../audio/sound';

export interface ChapterStat { readonly label: string; readonly value: string }

export interface ChapterEndOptions {
  readonly heroClass: 'assassin' | 'archer' | 'mage';
  readonly stats: readonly ChapterStat[];
  readonly onNamed: (name: string) => void;
  readonly onClose: () => void;
  readonly replayName?: string;
  readonly umbrakhStayed: boolean;
}

export const showChapterEnd = (parent: HTMLElement, options: ChapterEndOptions): void => {
  const root = document.createElement('div');
  root.className = `intro-overlay chapter-end hero-${options.heroClass}${reducedMotion() ? ' reduced-motion' : ''}`;
  root.dataset['mood'] = 'gate';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', CHAPTER_ONE_TITLE);
  root.innerHTML = `
    <div class="intro-stage" aria-hidden="true">
      <div class="intro-layer intro-sky"></div>
      <div class="intro-layer intro-mountains"></div>
      <div class="intro-ground"></div>
      <div class="chapter-houses">${[0, 1, 2].map(() => '<span class="chapter-house"><img src="assets/interactives/house-dark.png" alt="" /><img class="lit" src="assets/interactives/house.png" alt="" /><i class="chapter-window"></i></span>').join('')}</div>
      <div class="chapter-flare"></div>
      <div class="intro-lamp-glow"></div>
      <div class="intro-lamp"></div>
      <div class="intro-townsfolk">
        <div class="intro-sprite intro-orume"></div>
        <div class="intro-sprite intro-ilme"></div>
      </div>
      <div class="intro-sprite intro-hero"></div>
      <div class="intro-sprite intro-taroth"></div>
      <div class="intro-darkness"></div>
      <div class="intro-vignette"></div>
    </div>
    <form class="chapter-name" novalidate>
      <label for="hero-name">${NAME_QUESTION}</label>
      <input id="hero-name" type="text" maxlength="${HERO_NAME_MAX}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="Tavo vardas" aria-describedby="hero-name-error" />
      <p id="hero-name-error" class="chapter-error" role="alert"></p>
      <div class="chapter-actions">
        <button type="button" class="intro-skip chapter-later">Dar pagalvosiu</button>
        <button type="submit" class="intro-next">Ištarti vardą</button>
      </div>
    </form>`;
  parent.append(root);
  root.addEventListener('keydown', (event) => event.stopPropagation());
  root.addEventListener('keyup', (event) => event.stopPropagation());

  const form = root.querySelector<HTMLFormElement>('.chapter-name');
  const input = root.querySelector<HTMLInputElement>('#hero-name');
  const error = root.querySelector<HTMLParagraphElement>('.chapter-error');
  if (!form || !input || !error) {
    root.remove();
    options.onClose();
    return;
  }
  const close = (): void => {
    root.remove();
    options.onClose();
  };

  const showCard = (name: string): void => {
    root.querySelector('.intro-caption')?.remove();
    root.classList.add('finished');
    const card = document.createElement('div');
    card.className = 'chapter-card';
    card.innerHTML = `
      <p class="chapter-kicker">1 skyrius baigtas</p>
      <h1 class="chapter-hero-name"></h1>
      <dl class="chapter-stats"></dl>
      <button type="button" class="intro-next">Grįžti į Orutar</button>
      <p class="chapter-note">2 skyrius: „Vaistas“. Ilme vis dar kosti.</p>`;
    const title = card.querySelector('.chapter-hero-name');
    if (title) title.textContent = name;
    const list = card.querySelector('.chapter-stats');
    for (const stat of options.stats) {
      const row = document.createElement('div');
      const label = document.createElement('dt');
      const value = document.createElement('dd');
      label.textContent = stat.label;
      value.textContent = stat.value;
      row.append(label, value);
      list?.append(row);
    }
    root.append(card);
    sfx('levelup');
    const button = card.querySelector<HTMLButtonElement>('button');
    button?.addEventListener('click', () => { sfx('click'); close(); });
    button?.focus({ preventScroll: true });
  };

  const showEnding = (name: string): void => {
    form.remove();
    const lines = chapterOneEnding(name, options.umbrakhStayed);
    let index = 0;
    const caption = document.createElement('div');
    caption.className = 'intro-caption';
    caption.innerHTML = `
      <p class="intro-text" aria-live="polite"></p>
      <div class="intro-actions"><span></span><button type="button" class="intro-next">Toliau</button></div>`;
    root.append(caption);
    const text = caption.querySelector('.intro-text');
    const next = caption.querySelector<HTMLButtonElement>('.intro-next');
    const render = (): void => {
      if (text) text.textContent = lines[index] ?? '';
      if (index === CHAPTER_ONE_RELIT_LINE) {
        root.dataset['mood'] = 'lamp-lit';
        root.classList.add('relit');
        sfx('levelup');
      }
    };
    next?.addEventListener('click', () => {
      sfx('click');
      index += 1;
      if (index >= lines.length) showCard(name);
      else render();
    });
    render();
    next?.focus({ preventScroll: true });
  };

  root.querySelector('.chapter-later')?.addEventListener('click', () => { sfx('click'); close(); });
  input.addEventListener('input', () => { error.textContent = ''; });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const result = parseHeroName(input.value);
    if (!result.ok) {
      error.textContent = result.reason;
      input.focus();
      return;
    }
    input.blur();
    options.onNamed(result.name);
    showEnding(result.name);
  });
  if (options.replayName !== undefined) {
    showEnding(options.replayName);
    return;
  }
  input.focus({ preventScroll: true });
};
