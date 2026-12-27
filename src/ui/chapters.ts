import { CHAPTERS, CHECKPOINTS, chapterOfStage, needsName } from '../game/checkpoints';
import type { Checkpoint } from '../game/checkpoints';
import { cloudStatus } from '../game/cloud-save';
import { HERO_NAME_MAX, loadHeroName, parseHeroName } from '../game/hero-name';
import { describeSave, readBackup } from '../game/save-sync';

export interface ChaptersOptions {
  readonly hasSave: boolean;
  readonly onStart: (checkpoint: Checkpoint, heroName: string) => void;
  readonly onRestore: () => void;
}

const HERO_NAME_KEY = 'in-the-shadows-step-a-v1-hero-name';
const STATUS_TEXT = {
  saved: 'Progresas saugomas tavo Claude paskyroje.',
  waiting: 'Jungiuosi prie progreso saugyklos…',
  error: 'Dabar nepavyksta išsaugoti paskyroje. Progresas lieka tik šiame telefone.',
  off: 'Progresas saugomas tik šioje naršyklėje.',
} as const;

const element = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text = ''): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
};

export const buildChapters = (body: HTMLElement, options: ChaptersOptions): void => {
  const backup = readBackup(window.localStorage);
  const input = element('input', 'chapters-name');
  input.type = 'text';
  input.maxLength = HERO_NAME_MAX;
  input.placeholder = 'Herojaus vardas';
  input.setAttribute('aria-label', 'Herojaus vardas');
  input.autocomplete = 'off';
  input.value = loadHeroName(window.localStorage.getItem(HERO_NAME_KEY)) || loadHeroName(backup?.[HERO_NAME_KEY] ?? null);
  const error = element('p', 'chapters-error');
  error.setAttribute('role', 'alert');
  let armed: HTMLButtonElement | null = null;
  const confirm = (button: HTMLButtonElement, label: string, run: () => void): void => {
    button.addEventListener('click', () => {
      if (options.hasSave && armed !== button) {
        if (armed) armed.textContent = armed.dataset['label'] ?? '';
        armed = button;
        button.dataset['label'] = label;
        button.textContent = 'Spausk dar kartą';
        return;
      }
      run();
    });
  };
  for (const { chapter, name } of CHAPTERS) {
    body.append(element('h3', 'chapters-title', `${chapter} skyrius: ${name}`));
    if (chapter === 2) body.append(input, error);
    const row = element('div', 'chapters-row');
    for (const checkpoint of CHECKPOINTS.filter((entry) => entry.chapter === chapter)) {
      const label = `${checkpoint.name} · ${checkpoint.level} lygis`;
      const button = element('button', 'small-button', label);
      button.type = 'button';
      confirm(button, label, () => {
        const parsed = parseHeroName(input.value);
        if (needsName(checkpoint) && !parsed.ok) {
          error.textContent = parsed.reason;
          input.focus();
          return;
        }
        options.onStart(checkpoint, parsed.ok ? parsed.name : '');
      });
      row.append(button);
    }
    body.append(row);
  }
  if (backup) {
    const { level, stage } = describeSave(backup);
    const label = `Grįžti į ankstesnį žaidimą · ${chapterOfStage(stage)} skyrius, ${level} lygis`;
    const button = element('button', 'small-button chapters-restore', label);
    button.type = 'button';
    confirm(button, label, options.onRestore);
    body.append(button);
  }
  body.append(element('p', 'chapters-note', `${options.hasSave ? 'Dabartinis žaidimas nedings: galėsi į jį grįžti iš čia. ' : ''}${STATUS_TEXT[cloudStatus()]}`));
};
