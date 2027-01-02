import { sfx } from '../audio/sound';
import { UMBRAKH_FATE_OPTIONS, UMBRAKH_PLEA } from '../game/umbrakh-fate';
import type { UmbrakhFate } from '../game/umbrakh-fate';

export const showUmbrakhChoice = (parent: HTMLElement, onChosen: (fate: UmbrakhFate, reply: string) => void): void => {
  const root = document.createElement('div');
  root.className = 'path-choice umbrakh-choice';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', 'Umbrakh likimas');
  const plea = document.createElement('p');
  plea.textContent = `Umbrakh: „${UMBRAKH_PLEA}“`;
  root.append(plea);
  for (const option of UMBRAKH_FATE_OPTIONS) {
    const button = document.createElement('button');
    button.type = 'button';
    const name = document.createElement('b');
    name.textContent = option.label;
    const note = document.createElement('small');
    note.textContent = option.note;
    button.append(name, note);
    button.addEventListener('click', () => {
      sfx('door');
      root.remove();
      onChosen(option.fate, option.reply);
    });
    root.append(button);
  }
  parent.append(root);
};
