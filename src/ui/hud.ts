import { lt } from '../locale/lt';
import { sfx, toggleMute } from '../audio/sound';
import { loadSettings } from '../game/settings';
import type { ContextAction } from '../game/logic';

export interface HudView {
  readonly level: number;
  readonly hp: number;
  readonly maxHp: number;
  readonly xp: number;
  readonly xpNeeded: number;
  readonly gold: number;
  readonly ore: number;
  readonly wood: number;
  readonly goalText: string;
  readonly autoMode: boolean;
  readonly action: ContextAction;
  readonly skills: readonly { readonly name: string; readonly locked: boolean; readonly unlockLevel: number; readonly cooldownFraction: number }[];
  readonly healthPotions?: number;
}

export interface HudCallbacks {
  readonly onDirection: (direction: number, held: boolean) => void;
  readonly onDirectionTap: (direction: number) => void;
  readonly onJump: () => void;
  readonly onAction: () => void;
  readonly onSkill: (index: number) => void;
  readonly onAutoToggle: () => void;
  readonly onExport: () => string;
  readonly onImport: (raw: string) => boolean;
  readonly onPotion?: () => void;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text = ''): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
};

const actionLabel = (action: ContextAction): string => {
  if (action === 'mine') return lt.actionMine;
  if (action === 'chop') return lt.actionChop;
  if (action === 'talk') return lt.actionTalk;
  if (action === 'enter') return lt.enterGate;
  return lt.actionAttack;
};

export interface HudOptions {
  readonly zoneLabel?: string;
  readonly autoLocked?: boolean;
}

export class Hud {
  private readonly root: HTMLDivElement;
  private readonly levelBadge: HTMLDivElement;
  private readonly hpFill: HTMLDivElement;
  private readonly hpText: HTMLSpanElement;
  private readonly xpFill: HTMLDivElement;
  private readonly xpText: HTMLSpanElement;
  private readonly goldText: HTMLSpanElement;
  private readonly oreText: HTMLSpanElement;
  private readonly woodText: HTMLSpanElement;
  private readonly goalText: HTMLDivElement;
  private readonly autoButton: HTMLButtonElement;
  private readonly actionButton: HTMLButtonElement;
  private readonly actionLabelNode: HTMLSpanElement;
  private readonly skillButtons: HTMLButtonElement[] = [];
  private readonly skillCooldowns: HTMLDivElement[] = [];
  private readonly skillLocks: HTMLDivElement[] = [];
  private readonly potionButton: HTMLButtonElement;
  private readonly toastNode: HTMLDivElement;
  private toastTimer = 0;
  private readonly menuPanel: HTMLDivElement;
  private readonly saveArea: HTMLTextAreaElement;
  private readonly saveMessage: HTMLDivElement;

  constructor(parent: HTMLElement, callbacks: HudCallbacks, options: HudOptions = {}) {
    this.root = el('div', 'hud');

    const top = el('div', 'hud-top');
    const identity = el('div', 'hud-panel hud-identity');
    const portrait = el('div', 'hud-portrait');
    this.levelBadge = el('div', 'hud-level', '1');
    portrait.append(this.levelBadge);
    const bars = el('div', 'hud-bars');
    const hpBar = el('div', 'hud-bar hud-bar-hp');
    this.hpFill = el('div', 'hud-bar-fill');
    this.hpText = el('span', 'hud-bar-text');
    hpBar.append(this.hpFill, this.hpText);
    const xpBar = el('div', 'hud-bar hud-bar-xp');
    this.xpFill = el('div', 'hud-bar-fill');
    this.xpText = el('span', 'hud-bar-text');
    xpBar.append(this.xpFill, this.xpText);
    bars.append(hpBar, xpBar);
    identity.append(portrait, bars);

    const resources = el('div', 'hud-panel hud-resources');
    const makeChip = (kind: string, label: string): HTMLSpanElement => {
      const chip = el('div', 'hud-chip');
      chip.append(el('span', `hud-dot hud-dot-${kind}`));
      const value = el('span', 'hud-chip-value', '0');
      chip.append(value, el('span', 'hud-chip-label', label));
      resources.append(chip);
      return value;
    };
    this.goldText = makeChip('gold', lt.gold);
    this.oreText = makeChip('ore', lt.ore);
    this.woodText = makeChip('wood', lt.wood);

    this.goalText = el('div', 'hud-panel hud-goal');
    const zoneLabel = el('div', 'hud-zone', options.zoneLabel ?? lt.zone1);
    this.goalText.append(zoneLabel, el('div', 'hud-goal-line'));

    const topRight = el('div', 'hud-top-right');
    this.autoButton = el('button', 'hud-panel hud-icon-button', options.autoLocked ? lt.manualLabel : 'AUTO');
    if (options.autoLocked) this.autoButton.classList.add('locked-auto');
    this.autoButton.type = 'button';
    this.autoButton.addEventListener('click', () => callbacks.onAutoToggle());
    const soundButton = el('button', 'hud-panel hud-icon-button hud-sound-button');
    soundButton.type = 'button';
    soundButton.setAttribute('aria-label', lt.soundButton);
    const renderSound = (): void => {
      soundButton.textContent = loadSettings().muted ? '♪✕' : '♪';
      soundButton.classList.toggle('active', !loadSettings().muted);
    };
    renderSound();
    soundButton.addEventListener('click', () => {
      toggleMute();
      renderSound();
      sfx('click');
    });
    topRight.append(soundButton);
    const menuButton = el('button', 'hud-panel hud-icon-button', lt.menu);
    menuButton.type = 'button';
    menuButton.addEventListener('click', () => this.toggleMenu(true));
    topRight.append(this.autoButton, menuButton);
    top.append(identity, resources, this.goalText, topRight);

    const hint = el('div', 'hud-hint', lt.controlsHint);
    this.toastNode = el('div', 'hud-toast');

    const leftControls = el('div', 'hud-left-controls');
    const makeDirection = (direction: number, className: string): HTMLButtonElement => {
      const button = el('button', `hud-touch-button ${className}`);
      button.type = 'button';
      button.append(el('span', 'hud-triangle'));
      const press = (event: PointerEvent): void => {
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        button.classList.add('pressed');
        callbacks.onDirectionTap(direction);
        callbacks.onDirection(direction, true);
      };
      const release = (event: PointerEvent): void => {
        event.preventDefault();
        button.classList.remove('pressed');
        callbacks.onDirection(direction, false);
      };
      button.addEventListener('pointerdown', press);
      button.addEventListener('pointerup', release);
      button.addEventListener('pointercancel', release);
      button.addEventListener('contextmenu', (event) => event.preventDefault());
      return button;
    };
    leftControls.append(makeDirection(-1, 'hud-dir-left'), makeDirection(1, 'hud-dir-right'));

    const rightControls = el('div', 'hud-right-controls');
    const skillRow = el('div', 'hud-skill-row');
    for (let index = 0; index < 3; index += 1) {
      const button = el('button', 'hud-skill-button');
      button.type = 'button';
      const key = el('span', 'hud-skill-key', String(index + 1));
      const name = el('span', 'hud-skill-name');
      const cooldown = el('div', 'hud-skill-cooldown');
      const lock = el('div', 'hud-skill-lock');
      const lockBody = el('span', 'hud-lock-body');
      const lockText = el('span', 'hud-lock-text');
      lock.append(lockBody, lockText);
      button.append(key, name, cooldown, lock);
      button.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        callbacks.onSkill(index);
      });
      this.skillButtons.push(button);
      this.skillCooldowns.push(cooldown);
      this.skillLocks.push(lock);
      skillRow.append(button);
    }
    const actionRow = el('div', 'hud-action-row');
    const jumpButton = el('button', 'hud-touch-button hud-jump-button');
    jumpButton.type = 'button';
    jumpButton.append(el('span', 'hud-triangle hud-triangle-up'), el('span', 'hud-button-label', lt.jump));
    jumpButton.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      callbacks.onJump();
    });
    this.actionButton = el('button', 'hud-action-button');
    this.actionButton.type = 'button';
    this.actionLabelNode = el('span', 'hud-action-label', lt.actionAttack);
    this.actionButton.append(el('span', 'hud-sword-icon'), this.actionLabelNode);
    this.actionButton.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      callbacks.onAction();
    });
    this.potionButton = el('button', 'hud-potion-button');
    this.potionButton.type = 'button';
    this.potionButton.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      callbacks.onPotion?.();
    });
    actionRow.append(this.potionButton, jumpButton, this.actionButton);
    rightControls.append(skillRow, actionRow);

    this.menuPanel = el('div', 'hud-menu hidden');
    const menuCard = el('div', 'hud-panel hud-menu-card');
    menuCard.append(el('div', 'hud-menu-title', lt.saveTitle), el('div', 'hud-menu-hint', lt.saveHint));
    this.saveArea = el('textarea', 'hud-save-area');
    this.saveArea.rows = 6;
    this.saveArea.spellcheck = false;
    this.saveMessage = el('div', 'hud-save-message');
    const menuButtons = el('div', 'hud-menu-buttons');
    const exportButton = el('button', 'hud-menu-button', lt.exportSave);
    exportButton.type = 'button';
    exportButton.addEventListener('click', () => {
      this.saveArea.value = callbacks.onExport();
      this.saveArea.select();
      this.saveMessage.textContent = lt.saveExported;
    });
    const importButton = el('button', 'hud-menu-button', lt.importSave);
    importButton.type = 'button';
    importButton.addEventListener('click', () => {
      const ok = callbacks.onImport(this.saveArea.value);
      this.saveMessage.textContent = ok ? lt.saveImported : lt.saveInvalid;
      if (ok) this.toast(lt.saveImported);
    });
    const closeButton = el('button', 'hud-menu-button', lt.close);
    closeButton.type = 'button';
    closeButton.addEventListener('click', () => this.toggleMenu(false));
    menuButtons.append(exportButton, importButton, closeButton);
    menuCard.append(this.saveArea, this.saveMessage, menuButtons);
    this.menuPanel.append(menuCard);
    this.menuPanel.addEventListener('pointerdown', (event) => {
      if (event.target === this.menuPanel) this.toggleMenu(false);
    });

    this.root.append(top, hint, this.toastNode, leftControls, rightControls, this.menuPanel);
    parent.append(this.root);
  }

  private toggleMenu(open: boolean): void {
    this.menuPanel.classList.toggle('hidden', !open);
  }

  destroy(): void {
    window.clearTimeout(this.toastTimer);
    this.root.remove();
  }

  toast(message: string): void {
    this.toastNode.textContent = message;
    this.toastNode.classList.add('visible');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastNode.classList.remove('visible'), 2400);
  }

  update(view: HudView): void {
    this.levelBadge.textContent = String(view.level);
    this.hpFill.style.width = `${Math.max(0, Math.min(100, (view.hp / view.maxHp) * 100))}%`;
    this.hpText.textContent = `${lt.hp} ${Math.ceil(view.hp)}/${view.maxHp}`;
    this.xpFill.style.width = `${Math.max(0, Math.min(100, (view.xp / view.xpNeeded) * 100))}%`;
    this.xpText.textContent = `${lt.xp} ${view.xp}/${view.xpNeeded}`;
    this.goldText.textContent = String(view.gold);
    this.oreText.textContent = String(view.ore);
    this.woodText.textContent = String(view.wood);
    const goalLine = this.goalText.querySelector<HTMLDivElement>('.hud-goal-line');
    if (goalLine) goalLine.textContent = view.goalText;
    this.autoButton.classList.toggle('active', view.autoMode);
    this.potionButton.textContent = `${lt.healthPotion} ×${view.healthPotions ?? 0}`;
    this.potionButton.style.display = view.healthPotions === undefined ? 'none' : '';
    this.actionLabelNode.textContent = actionLabel(view.action);
    this.actionButton.dataset['action'] = view.action;
    view.skills.forEach((skill, index) => {
      const button = this.skillButtons[index];
      const cooldown = this.skillCooldowns[index];
      const lock = this.skillLocks[index];
      if (!button || !cooldown || !lock) return;
      const name = button.querySelector<HTMLSpanElement>('.hud-skill-name');
      if (name) name.textContent = skill.name;
      button.classList.toggle('locked', skill.locked);
      cooldown.style.height = `${Math.round(skill.cooldownFraction * 100)}%`;
      lock.classList.toggle('visible', skill.locked);
      const lockText = lock.querySelector<HTMLSpanElement>('.hud-lock-text');
      if (lockText) lockText.textContent = lt.skillLocked(skill.unlockLevel);
    });
  }
}
