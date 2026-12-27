import { BAG_CAPACITY, POTION_PRICES, QUESTS, RARITY_COLOR, RECIPES, STASH_CAPACITY } from '../game/items';
import type { Recipe } from '../game/items';
import type { PlayerState } from '../game/logic';
import {
  availableQuest,
  buyPotion,
  canCraft,
  craftRecipe,
  missingForRecipe,
  moveFromStash,
  moveToStash,
  pinRecipe,
  pinnedMissing,
  questProgress,
  questUnlocked,
  readyQuest,
  sellAllCommon,
  sellItem,
  takeQuest,
  turnInQuest,
} from '../game/progression';
import { lt } from '../locale/lt';
import { sfx } from '../audio/sound';
import { el, gearName, gearStatsText, makeButton, questName, rarityLabel, resourceLabel, slotLabel, weaponKindLabel } from './panels';
import { weaponKindForClass } from '../game/items';

export type VillagePanelKind = 'forge' | 'quests' | 'shop';

export interface VillagePanelsCallbacks {
  readonly onChange: () => void;
  readonly onOpenChange: (open: boolean) => void;
  readonly toast: (message: string) => void;
}

export class VillagePanels {
  private readonly root: HTMLDivElement;
  private readonly title: HTMLDivElement;
  private readonly body: HTMLDivElement;
  private kind: VillagePanelKind | null = null;

  constructor(
    parent: HTMLElement,
    private readonly getPlayer: () => PlayerState,
    private readonly callbacks: VillagePanelsCallbacks,
  ) {
    this.root = el('div', 'game-panel hidden');
    const card = el('div', 'hud-panel game-panel-card village-panel-card');
    const header = el('div', 'game-panel-header');
    this.title = el('div', 'game-panel-title');
    header.append(this.title, makeButton(lt.close, 'panel-close', () => this.close()));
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
    return this.kind !== null;
  }

  open(kind: VillagePanelKind): void {
    this.kind = kind;
    this.root.classList.remove('hidden');
    this.callbacks.onOpenChange(true);
    this.render();
  }

  close(): void {
    if (!this.kind) return;
    this.kind = null;
    this.root.classList.add('hidden');
    this.callbacks.onOpenChange(false);
  }

  refresh(): void {
    if (this.kind) this.render();
  }

  private changed(message?: string): void {
    if (message) this.callbacks.toast(message);
    this.callbacks.onChange();
    this.render();
  }

  private render(): void {
    if (!this.kind) return;
    this.body.replaceChildren();
    if (this.kind === 'forge') {
      this.title.textContent = lt.forgeTitle;
      this.renderForge();
    } else if (this.kind === 'quests') {
      this.title.textContent = lt.questsTitle;
      this.renderQuests();
    } else {
      this.title.textContent = lt.shopTitle;
      this.renderShop();
    }
  }

  private costText(recipe: Recipe): string {
    return (Object.entries(recipe.cost) as [keyof typeof recipe.cost, number][])
      .map(([resource, amount]) => `${resourceLabel(resource)} ${amount}`)
      .join(' · ');
  }

  private renderForge(): void {
    const player = this.getPlayer();
    this.body.append(el('div', 'panel-hint', lt.forgeHint));
    this.body.append(el('div', 'panel-hint', lt.villageResources(player.gold, player.ore, player.wood)));
    const pinned = RECIPES.find((recipe) => recipe.id === player.pinnedRecipeId);
    if (pinned) {
      const missing = pinnedMissing(player);
      const box = el('div', 'pinned-box');
      box.append(el('div', 'panel-subtitle', lt.pinnedTitle));
      const name = el('div', 'item-name', `${rarityLabel(pinned.rarity)} ${pinned.slot === 'weapon' ? weaponKindLabel(weaponKindForClass(player.heroClass)) : slotLabel(pinned.slot).toLowerCase()}`);
      name.style.color = RARITY_COLOR[pinned.rarity];
      box.append(name);
      if (missing.length === 0 && player.level >= pinned.requiredLevel) {
        box.append(el('div', 'ready-text', lt.pinnedReady));
      } else if (player.level < pinned.requiredLevel) {
        box.append(el('div', 'missing-text', lt.recipeLockedLevel(pinned.requiredLevel)));
      } else {
        box.append(
          el(
            'div',
            'missing-text',
            lt.missingMaterials(
              missing.map((entry) => `${resourceLabel(entry.resource)} ${entry.have}/${entry.needed}`).join(' · '),
            ),
          ),
        );
      }
      this.body.append(box);
    }
    for (const recipe of RECIPES) {
      const missing = missingForRecipe(player, recipe);
      const row = el('div', `item-row recipe-row${player.pinnedRecipeId === recipe.id ? ' pinned' : ''}`);
      const info = el('div', 'item-info');
      const name = el('div', 'item-name', `${rarityLabel(recipe.rarity)} ${recipe.slot === 'weapon' ? weaponKindLabel(weaponKindForClass(player.heroClass)) : slotLabel(recipe.slot).toLowerCase()}`);
      name.style.color = RARITY_COLOR[recipe.rarity];
      info.append(name, el('div', 'item-stats', this.costText(recipe)));
      if (player.level < recipe.requiredLevel) {
        info.append(el('div', 'missing-text', lt.recipeLockedLevel(recipe.requiredLevel)));
      } else if (missing.length > 0) {
        info.append(
          el(
            'div',
            'missing-text',
            lt.missingMaterials(
              missing.map((entry) => `${resourceLabel(entry.resource)} ${entry.have}/${entry.needed}`).join(' · '),
            ),
          ),
        );
      }
      row.append(info);
      const actions = el('div', 'item-actions');
      actions.append(
        makeButton(player.pinnedRecipeId === recipe.id ? lt.unpin : lt.pin, 'small-button', () => {
          pinRecipe(player, recipe.id);
          this.changed();
        }),
        makeButton(lt.craft, 'small-button primary', () => {
          const result = craftRecipe(player, recipe.id);
          if (result.ok) { sfx('craft'); this.changed(lt.craftedItem(gearName(result.item))); }
          else if (result.reason === 'level') this.callbacks.toast(lt.craftFailedLevel);
          else if (result.reason === 'bag-full') this.callbacks.toast(lt.craftFailedBag);
          else this.callbacks.toast(lt.craftFailedMaterials);
        }, !canCraft(player, recipe)),
      );
      row.append(actions);
      this.body.append(row);
    }
  }

  private renderQuests(): void {
    const player = this.getPlayer();
    for (const quest of QUESTS) {
      const status = player.questStatus[quest.id] ?? 'available';
      const unlocked = questUnlocked(player, quest);
      const progress = questProgress(player, quest);
      const row = el('div', `item-row quest-row${progress.ready ? ' ready' : ''}`);
      const info = el('div', 'item-info');
      info.append(
        el('div', 'item-name', questName(quest)),
        el('div', 'item-stats', lt.questReward(quest.rewardGold, quest.rewardXp, quest.rewardPotions)),
      );
      if (status === 'active') {
        info.append(el('div', progress.ready ? 'ready-text' : 'item-stats', lt.questProgress(progress.done, progress.target)));
      } else if (status === 'done') {
        info.append(el('div', 'ready-text', lt.questDone));
      } else if (!unlocked) {
        info.append(el('div', 'missing-text', lt.questLocked));
      }
      row.append(info);
      if (status === 'available' && unlocked) {
        row.append(
          makeButton(lt.questTake, 'small-button primary', () => {
            if (takeQuest(player, quest.id)) this.changed(lt.questTaken);
          }),
        );
      } else if (progress.ready) {
        row.append(
          makeButton(lt.questTurnIn, 'small-button primary', () => {
            const reward = turnInQuest(player, quest.id);
            if (reward) { sfx('quest'); this.changed(lt.questCompleted(reward.gold, reward.xp)); }
          }),
        );
      } else if (status === 'active') {
        row.append(el('div', 'quest-state', lt.questActive));
      }
      this.body.append(row);
    }
  }

  private renderShop(): void {
    const player = this.getPlayer();
    this.body.append(el('div', 'panel-hint', lt.shopHint));
    this.body.append(el('div', 'panel-hint', `${lt.gold}: ${player.gold}`));
    const potionRows: readonly { readonly kind: 'health' | 'power'; readonly name: string; readonly price: number; readonly count: number }[] = [
      { kind: 'health', name: lt.healthPotion, price: POTION_PRICES.health, count: player.healthPotions },
      { kind: 'power', name: lt.powerPotion, price: POTION_PRICES.power, count: player.powerPotions },
    ];
    for (const potion of potionRows) {
      const row = el('div', 'item-row');
      const info = el('div', 'item-info');
      info.append(el('div', 'item-name', potion.name), el('div', 'item-stats', lt.potionCount(potion.count)));
      row.append(
        info,
        makeButton(lt.buyFor(potion.price), 'small-button primary', () => {
          if (buyPotion(player, potion.kind)) { sfx('coin'); this.changed(lt.boughtPotion(potion.name)); }
          else this.callbacks.toast(lt.notEnoughGold);
        }, player.gold < potion.price),
      );
      this.body.append(row);
    }
    this.body.append(el('div', 'panel-subtitle', lt.bagCount(player.inventory.length, BAG_CAPACITY)));
    this.body.append(
      makeButton(lt.sellAllCommon, 'small-button', () => {
        const sold = sellAllCommon(player);
        this.changed(lt.soldAllCommon(sold.count, sold.gold));
      }),
    );
    if (player.inventory.length === 0) this.body.append(el('div', 'panel-empty', lt.bagEmpty));
    for (const item of player.inventory) {
      const row = el('div', 'item-row');
      const info = el('div', 'item-info');
      const name = el('div', 'item-name', gearName(item));
      name.style.color = RARITY_COLOR[item.rarity];
      info.append(name, el('div', 'item-stats', gearStatsText(item)));
      const actions = el('div', 'item-actions');
      actions.append(
        makeButton(lt.sellFor(item.sellValue), 'small-button', () => {
          const gold = sellItem(player, item.id, 'bag');
          if (gold > 0) this.changed(lt.soldItem(gold));
        }),
        makeButton(lt.toStash, 'small-button', () => {
          if (moveToStash(player, item.id)) this.changed();
        }),
      );
      row.append(info, actions);
      this.body.append(row);
    }
    this.body.append(el('div', 'panel-subtitle', lt.stashCount(player.stash.length, STASH_CAPACITY)));
    if (player.stash.length === 0) this.body.append(el('div', 'panel-empty', lt.stashEmpty));
    for (const item of player.stash) {
      const row = el('div', 'item-row');
      const info = el('div', 'item-info');
      const name = el('div', 'item-name', gearName(item));
      name.style.color = RARITY_COLOR[item.rarity];
      info.append(name, el('div', 'item-stats', gearStatsText(item)));
      const actions = el('div', 'item-actions');
      actions.append(
        makeButton(lt.fromStash, 'small-button', () => {
          if (moveFromStash(player, item.id)) this.changed();
        }),
        makeButton(lt.sellFor(item.sellValue), 'small-button', () => {
          const gold = sellItem(player, item.id, 'stash');
          if (gold > 0) this.changed(lt.soldItem(gold));
        }),
      );
      row.append(info, actions);
      this.body.append(row);
    }
  }
}

export const villageQuestLine = (player: PlayerState): string => {
  const ready = readyQuest(player);
  if (ready) return lt.readyQuestLine(questName(ready));
  const active = QUESTS.find((quest) => player.questStatus[quest.id] === 'active');
  if (active) {
    const progress = questProgress(player, active);
    return lt.activeQuestLine(questName(active), progress.done, progress.target);
  }
  const available = availableQuest(player);
  if (available) return lt.activeQuestLine(questName(available), 0, available.target);
  return lt.noQuestLine;
};
