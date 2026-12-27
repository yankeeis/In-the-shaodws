import type { PlayerState } from '../game/logic';
import { travelNodes } from '../game/zones';
import type { TravelNodeId } from '../game/zones';
import { lt } from '../locale/lt';
import { el, makeButton } from './panels';

export interface TravelMapCallbacks {
  readonly onTravel: (node: TravelNodeId) => void;
  readonly onOpenChange: (open: boolean) => void;
}

const NODE_TEXT: Readonly<Record<TravelNodeId, { readonly name: string; readonly desc: string; readonly icon: string }>> = {
  village: { name: lt.travelVillage, desc: lt.travelVillageDesc, icon: '⌂' },
  zone1: { name: lt.zone1, desc: lt.travelZone1Desc, icon: '☀' },
  boss1: { name: lt.bossName, desc: lt.travelBoss1Desc, icon: '♜' },
  zone2: { name: lt.zone2, desc: lt.travelZone2Desc, icon: '◆' },
  boss2: { name: lt.boss2Name, desc: lt.travelBoss2Desc, icon: '♜' },
  zone3: { name: lt.zone3, desc: lt.travelZone3Desc, icon: '☾' },
  boss3: { name: lt.boss3Name, desc: lt.travelBoss3Desc, icon: '♜' },
};

const LOCK_TEXT: Readonly<Record<string, string>> = {
  boss1: lt.travelLockedBoss1,
  zone2: lt.travelLockedZone2,
  boss2: lt.travelLockedBoss2,
  zone3: lt.travelLockedZone3,
  boss3: lt.travelLockedBoss3,
};

export class TravelMapUi {
  private readonly root: HTMLDivElement;
  private readonly body: HTMLDivElement;
  private open = false;

  constructor(
    parent: HTMLElement,
    private readonly getPlayer: () => PlayerState,
    private readonly current: TravelNodeId,
    private readonly callbacks: TravelMapCallbacks,
  ) {
    this.root = el('div', 'game-panel travel-map hidden');
    const card = el('div', 'hud-panel game-panel-card travel-card');
    const header = el('div', 'game-panel-header');
    header.append(el('div', 'game-panel-title', lt.travelMap), makeButton(lt.close, 'panel-close', () => this.close()));
    this.body = el('div', 'game-panel-body');
    card.append(header, this.body);
    this.root.append(card);
    this.root.addEventListener('pointerdown', (event) => {
      if (event.target === this.root) this.close();
    });
    parent.append(this.root);
  }

  destroy(): void {
    this.root.remove();
  }

  isOpen(): boolean {
    return this.open;
  }

  show(): void {
    this.open = true;
    this.root.classList.remove('hidden');
    this.callbacks.onOpenChange(true);
    this.render();
  }

  close(): void {
    if (!this.open) return;
    this.open = false;
    this.root.classList.add('hidden');
    this.callbacks.onOpenChange(false);
  }

  private render(): void {
    const player = this.getPlayer();
    this.body.replaceChildren(el('div', 'panel-hint', lt.travelHint));
    const path = el('div', 'travel-path');
    for (const node of travelNodes(player)) {
      const text = NODE_TEXT[node.id];
      const isCurrent = node.id === this.current;
      const item = el(
        'div',
        `travel-node${node.unlocked ? '' : ' locked'}${isCurrent ? ' current' : ''}${node.done ? ' done' : ''}`,
      );
      const icon = el('div', 'travel-icon', node.unlocked ? text.icon : '🔒');
      const info = el('div', 'item-info');
      info.append(el('div', 'item-name', text.name));
      info.append(
        el(
          'div',
          node.unlocked ? 'item-stats' : 'missing-text',
          node.unlocked ? text.desc : (LOCK_TEXT[node.lockReason ?? ''] ?? text.desc),
        ),
      );
      item.append(icon, info);
      if (isCurrent) {
        item.append(el('div', 'travel-state', lt.travelHere));
      } else if (node.unlocked) {
        item.append(
          makeButton(lt.travelGo, 'small-button primary', () => {
            this.close();
            this.callbacks.onTravel(node.id);
          }),
        );
      }
      path.append(item);
    }
    this.body.append(path);
  }
}
