import { sfx } from '../audio/sound';
import { PATH_OPTIONS } from '../game/hero-path';
import type { HeroPath } from '../game/hero-path';

export const showPathChoice = (parent: HTMLElement, onChosen: (path: HeroPath) => void): void => {
  const root = document.createElement('div');
  root.className = 'path-choice';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', 'Kas tu esi?');
  const title = document.createElement('h2');
  title.textContent = 'Kas tu esi?';
  const hint = document.createElement('p');
  hint.textContent = 'Šešėlis prisimena, kaip kovojo.';
  root.append(title, hint);
  for (const option of PATH_OPTIONS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.disabled = !option.open;
    const name = document.createElement('b');
    name.textContent = option.name;
    const note = document.createElement('small');
    note.textContent = option.note;
    button.append(name, note);
    button.addEventListener('click', () => {
      if (option.id !== 'samurai') return;
      sfx('door');
      root.remove();
      onChosen(option.id);
    });
    root.append(button);
  }
  parent.append(root);
};
