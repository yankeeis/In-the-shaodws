import { balance } from '../game/balance';
import type { EnemyType } from '../game/balance';
import { BAG_CAPACITY, GEAR_SLOTS, RARITY_COLOR, STASH_CAPACITY, talentsForClass } from '../game/items';
import type { GearItem, GearSlot, MaterialId, Quest, Rarity, ResourceId, TalentId } from '../game/items';
import { allMaterials, derivedStats, talentRank, unlockedTabs, xpNeededForLevel } from '../game/logic';
import type { PlayerState, TabId } from '../game/logic';
import {
  buyTalent,
  canBuyTalent,
  equipItem,
  moveFromStash,
  moveToStash,
  respecTalents,
  sellItem,
  talentBadge,
  unequipItem,
  useHealthPotion,
  usePowerPotion,
} from '../game/progression';
import { collectOffline } from '../game/session';
import type { Session } from '../game/session';
import { lt } from '../locale/lt';
import { sfx } from '../audio/sound';

export const slotLabel = (slot: GearSlot): string => {
  if (slot === 'weapon') return lt.slotWeapon;
  if (slot === 'helmet') return lt.slotHelmet;
  if (slot === 'armor') return lt.slotArmor;
  if (slot === 'boots') return lt.slotBoots;
  return lt.slotAmulet;
};

export const rarityLabel = (rarity: Rarity): string => {
  if (rarity === 'common') return lt.rarityCommon;
  if (rarity === 'rare') return lt.rarityRare;
  if (rarity === 'epic') return lt.rarityEpic;
  return lt.rarityLegendary;
};

export const materialLabel = (material: MaterialId): string => {
  if (material === 'ore') return lt.ore;
  if (material === 'wood') return lt.wood;
  if (material === 'leather') return lt.leather;
  if (material === 'bone') return lt.bone;
  return lt.essence;
};

export const resourceLabel = (resource: ResourceId): string =>
  resource === 'gold' ? lt.gold : materialLabel(resource);

export const weaponKindLabel = (kind: GearItem['kind']): string =>
  kind === 'bow' ? lt.weaponBow : kind === 'staff' ? lt.weaponStaff : lt.weaponSword;

export const gearName = (item: GearItem): string =>
  lt.gearName(
    rarityLabel(item.rarity),
    item.slot === 'weapon' ? weaponKindLabel(item.kind) : slotLabel(item.slot).toLowerCase(),
  );

export const gearStatsText = (item: GearItem): string => {
  const parts: string[] = [lt.itemLevel(item.itemLevel)];
  if (item.damage > 0) parts.push(`${lt.statDamage} +${item.damage}`);
  if (item.maxHp > 0) parts.push(`${lt.statMaxHp} +${item.maxHp}`);
  if (item.armor > 0) parts.push(`${lt.statArmor} +${item.armor}`);
  if (item.critChance > 0) parts.push(`${lt.statCrit} +${Math.round(item.critChance * 100)}%`);
  return parts.join(' · ');
};

export const questName = (quest: Quest): string => {
  if (quest.id === 'first-blood') return lt.questFirstBlood;
  if (quest.id === 'gather-wood-ore') return lt.questGather;
  if (quest.id === 'forest-cleanup') return lt.questForestCleanup;
  if (quest.id === 'first-craft') return lt.questFirstCraft;
  if (quest.id === 'skeleton-hunter') return lt.questSkeletonHunter;
  if (quest.id === 'reach-level-5') return lt.questReachLevel5;
  if (quest.id === 'cave-rats') return lt.questCaveRats;
  if (quest.id === 'elite-skeleton') return lt.questEliteSkeleton;
  if (quest.id === 'demon-slime-slayer') return lt.questDemonSlime;
  if (quest.id === 'forest-reapers') return lt.questForestReapers;
  if (quest.id === 'reach-level-10') return lt.questReachLevel10;
  if (quest.id === 'executioner-slayer') return lt.questExecutioner;
  return lt.questGolemSlayer;
};

const talentName = (id: TalentId): string => lt.talentText[id].name;

const talentDesc = (id: TalentId): string => lt.talentText[id].desc;

export const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text = ''): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
};

export const makeButton = (label: string, className: string, onClick: () => void, disabled = false): HTMLButtonElement => {
  const button = el('button', className, label);
  button.type = 'button';
  button.disabled = disabled;
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    onClick();
  });
  return button;
};

export interface TabsCallbacks {
  readonly onChange: () => void;
  readonly onOpenChange: (open: boolean) => void;
  readonly toast: (message: string) => void;
}

const TAB_LABELS: Readonly<Record<TabId, string>> = {
  hero: lt.tabHero,
  bag: lt.tabBag,
  talents: lt.tabTalents,
  monsters: lt.tabMonsters,
};

export class TabsUi {
  private readonly root: HTMLDivElement;
  private readonly tabBar: HTMLDivElement;
  private readonly panel: HTMLDivElement;
  private readonly panelTitle: HTMLDivElement;
  private readonly panelBody: HTMLDivElement;
  private openTab: TabId | null = null;
  private bagSection: 'bag' | 'stash' = 'bag';

  constructor(
    parent: HTMLElement,
    private readonly getPlayer: () => PlayerState,
    private readonly callbacks: TabsCallbacks,
  ) {
    this.root = el('div', 'tabs-ui');
    this.tabBar = el('div', 'bottom-tabs');
    this.panel = el('div', 'game-panel hidden');
    const card = el('div', 'hud-panel game-panel-card');
    const header = el('div', 'game-panel-header');
    this.panelTitle = el('div', 'game-panel-title');
    header.append(this.panelTitle, makeButton(lt.close, 'panel-close', () => this.close()));
    this.panelBody = el('div', 'game-panel-body');
    card.append(header, this.panelBody);
    this.panel.append(card);
    this.panel.addEventListener('pointerdown', (event) => {
      if (event.target === this.panel) this.close();
    });
    this.root.append(this.panel, this.tabBar);
    parent.append(this.root);
    this.refresh();
  }

  destroy(): void {
    this.root.remove();
  }

  isOpen(): boolean {
    return this.openTab !== null;
  }

  close(): void {
    if (!this.openTab) return;
    this.openTab = null;
    this.panel.classList.add('hidden');
    this.callbacks.onOpenChange(false);
    this.refresh();
  }

  refresh(): void {
    const player = this.getPlayer();
    const tabs = unlockedTabs(player);
    if (this.openTab && !tabs.includes(this.openTab)) this.openTab = null;
    this.tabBar.replaceChildren();
    for (const tab of tabs) {
      const button = makeButton(TAB_LABELS[tab], `bottom-tab${this.openTab === tab ? ' active' : ''}`, () => {
        if (this.openTab === tab) this.close();
        else this.open(tab);
      });
      if (tab === 'talents' && talentBadge(player) > 0) {
        button.append(el('span', 'tab-badge', String(talentBadge(player))));
      }
      this.tabBar.append(button);
    }
    if (this.openTab) this.renderPanel(this.openTab);
  }

  private open(tab: TabId): void {
    this.openTab = tab;
    this.panel.classList.remove('hidden');
    this.callbacks.onOpenChange(true);
    this.refresh();
  }

  private changed(message?: string): void {
    if (message) this.callbacks.toast(message);
    this.callbacks.onChange();
    this.refresh();
  }

  private renderPanel(tab: TabId): void {
    this.panelTitle.textContent = TAB_LABELS[tab];
    this.panelBody.replaceChildren();
    if (tab === 'hero') this.renderHero();
    else if (tab === 'bag') this.renderBag();
    else if (tab === 'talents') this.renderTalents();
    else this.renderMonsters();
  }

  private renderHero(): void {
    const player = this.getPlayer();
    const stats = derivedStats(player);
    const grid = el('div', 'stat-grid');
    const rows: readonly (readonly [string, string])[] = [
      [lt.chooseHero, player.heroClass === 'archer' ? lt.classArcher : player.heroClass === 'mage' ? lt.classMage : lt.classAssassin],
      [lt.statLevel, String(player.level)],
      [lt.hp, `${Math.ceil(player.hp)}/${stats.maxHp}`],
      [lt.xp, `${player.xp}/${xpNeededForLevel(player.level)}`],
      [lt.statDamage, String(stats.damage)],
      [lt.statArmor, String(stats.armor)],
      [lt.statCrit, `${Math.round(stats.critChance * 100)}%`],
      [lt.gold, String(player.gold)],
      [lt.statKills, String(player.kills)],
    ];
    for (const [label, value] of rows) {
      const cell = el('div', 'stat-cell');
      cell.append(el('span', 'stat-label', label), el('span', 'stat-value', value));
      grid.append(cell);
    }
    this.panelBody.append(grid);
    for (const slot of GEAR_SLOTS) {
      const item = player.equipped[slot];
      const row = el('div', 'item-row');
      const info = el('div', 'item-info');
      const name = el('div', 'item-name', item ? gearName(item) : lt.emptySlot);
      if (item) name.style.color = RARITY_COLOR[item.rarity];
      info.append(el('div', 'item-slot', slotLabel(slot)), name);
      if (item) info.append(el('div', 'item-stats', gearStatsText(item)));
      row.append(info);
      if (item) {
        row.append(
          makeButton(lt.unequip, 'small-button', () => {
            if (unequipItem(player, slot)) this.changed();
          }),
        );
      }
      this.panelBody.append(row);
    }
  }

  private itemRow(item: GearItem, from: 'bag' | 'stash'): HTMLDivElement {
    const player = this.getPlayer();
    const row = el('div', 'item-row');
    const info = el('div', 'item-info');
    const name = el('div', 'item-name', gearName(item));
    name.style.color = RARITY_COLOR[item.rarity];
    info.append(name, el('div', 'item-stats', `${slotLabel(item.slot)} · ${gearStatsText(item)}`));
    row.append(info);
    const actions = el('div', 'item-actions');
    if (from === 'bag') {
      actions.append(
        makeButton(lt.equip, 'small-button primary', () => {
          if (equipItem(player, item.id)) this.changed(gearName(item));
        }),
        makeButton(lt.toStash, 'small-button', () => {
          if (moveToStash(player, item.id)) this.changed();
        }),
      );
    } else {
      actions.append(
        makeButton(lt.fromStash, 'small-button primary', () => {
          if (moveFromStash(player, item.id)) this.changed();
        }),
      );
    }
    actions.append(
      makeButton(lt.sellFor(item.sellValue), 'small-button', () => {
        const gold = sellItem(player, item.id, from);
        if (gold > 0) this.changed(lt.soldItem(gold));
      }),
    );
    row.append(actions);
    return row;
  }

  private renderBag(): void {
    const player = this.getPlayer();
    const switcher = el('div', 'section-switcher');
    switcher.append(
      makeButton(lt.bagCount(player.inventory.length, BAG_CAPACITY), `section-button${this.bagSection === 'bag' ? ' active' : ''}`, () => {
        this.bagSection = 'bag';
        this.refresh();
      }),
      makeButton(lt.stashCount(player.stash.length, STASH_CAPACITY), `section-button${this.bagSection === 'stash' ? ' active' : ''}`, () => {
        this.bagSection = 'stash';
        this.refresh();
      }),
    );
    this.panelBody.append(switcher);
    const items = this.bagSection === 'bag' ? player.inventory : player.stash;
    if (items.length === 0) {
      this.panelBody.append(el('div', 'panel-empty', this.bagSection === 'bag' ? lt.bagEmpty : lt.stashEmpty));
    }
    for (const item of items) this.panelBody.append(this.itemRow(item, this.bagSection));
    this.panelBody.append(el('div', 'panel-subtitle', lt.materialsTitle));
    const materials = el('div', 'material-row');
    for (const material of allMaterials(player)) {
      materials.append(el('span', 'material-chip', `${materialLabel(material.id)} ${material.count}`));
    }
    materials.append(el('span', 'material-chip gold', `${lt.gold} ${player.gold}`));
    this.panelBody.append(materials);
    this.panelBody.append(el('div', 'panel-subtitle', lt.potionsTitle));
    const potionRow = el('div', 'item-row');
    const potionInfo = el('div', 'item-info');
    potionInfo.append(
      el('div', 'item-name', lt.healthPotion),
      el('div', 'item-stats', lt.potionCount(player.healthPotions)),
    );
    potionRow.append(
      potionInfo,
      makeButton(lt.usePotion, 'small-button primary', () => {
        const healed = useHealthPotion(player);
        if (healed > 0) this.changed(lt.healed(healed));
      }, player.healthPotions <= 0),
    );
    const powerRow = el('div', 'item-row');
    const powerInfo = el('div', 'item-info');
    powerInfo.append(
      el('div', 'item-name', lt.powerPotion),
      el('div', 'item-stats', lt.potionCount(player.powerPotions)),
    );
    powerRow.append(
      powerInfo,
      makeButton(lt.usePotion, 'small-button primary', () => {
        if (usePowerPotion(player)) this.changed(lt.powerPotionUsed);
      }, player.powerPotions <= 0),
    );
    this.panelBody.append(potionRow, powerRow);
  }

  private renderTalents(): void {
    const player = this.getPlayer();
    this.panelTitle.textContent =
      player.heroClass === 'archer' ? lt.talentsTitleArcher : player.heroClass === 'mage' ? lt.talentsTitleMage : lt.talentsTitle;
    const header = el('div', 'talent-header');
    header.append(
      el('span', 'talent-points', lt.talentPoints(player.talentPoints)),
      makeButton(lt.respec(50), 'small-button', () => {
        if (respecTalents(player)) this.changed(lt.respecDone);
        else this.callbacks.toast(lt.notEnoughGold);
      }),
    );
    this.panelBody.append(header);
    const grid = el('div', 'talent-grid');
    for (let row = 0; row < 4; row += 1) {
      for (let column = 0; column < 3; column += 1) {
        const talent = talentsForClass(player.heroClass).find((entry) => entry.row === row && entry.column === column);
        if (!talent) continue;
        const rank = talentRank(player, talent.id);
        const canBuy = canBuyTalent(player, talent.id);
        const cell = el('div', `talent-cell${rank > 0 ? ' learned' : ''}${canBuy ? ' available' : ''}`);
        cell.append(
          el('div', 'talent-name', talentName(talent.id)),
          el('div', 'talent-rank', lt.talentRank(rank, talent.maxRank)),
          el('div', 'talent-desc', talentDesc(talent.id)),
        );
        if (rank >= talent.maxRank) cell.append(el('div', 'talent-state', lt.talentMaxed));
        else if (canBuy) {
          cell.append(
            makeButton(lt.talentBuy, 'small-button primary', () => {
              if (buyTalent(player, talent.id)) { sfx('levelup'); this.changed(lt.talentLearned(talentName(talent.id))); }
            }),
          );
        } else cell.append(el('div', 'talent-state', lt.talentLocked));
        grid.append(cell);
      }
    }
    this.panelBody.append(grid);
  }

  private renderMonsters(): void {
    const player = this.getPlayer();
    const names: Readonly<Record<EnemyType, string>> = {
      goblin: lt.enemyGoblin,
      slime: lt.enemySlime,
      skeleton: lt.enemySkeleton,
      eye: lt.enemyEye,
      rat: lt.enemyRat,
      caveSlime: lt.enemyCaveSlime,
      warlock: lt.enemyWarlock,
      skeletonWarrior: `${lt.enemySkeletonWarrior} (${lt.eliteLabel})`,
      advancedGoblin: lt.enemyAdvancedGoblin,
      forestWarlock: lt.enemyForestWarlock,
      reaper: lt.enemyReaper,
      eliteGoblin: `${lt.enemyEliteGoblin} (${lt.eliteLabel})`,
    };
    for (const type of Object.keys(names) as EnemyType[]) {
      const stats = balance.enemies[type];
      const kills = player.killsByType[type];
      const row = el('div', 'item-row');
      const info = el('div', 'item-info');
      info.append(
        el('div', 'item-name', kills > 0 ? names[type] : lt.monsterUnknown),
        el('div', 'item-stats', kills > 0 ? lt.monsterStats(stats.maxHp, stats.damage, stats.xp) : lt.monsterUnknown),
      );
      row.append(info, el('div', 'monster-kills', lt.monsterKills(kills)));
      this.panelBody.append(row);
    }
    const bossRows: readonly (readonly [string, number, number, number, boolean])[] = [
      [lt.bossName, balance.bosses[1].maxHp, balance.bosses[1].attacks.slam?.damage ?? 0, balance.bosses[1].xp, player.bossDefeated],
      [lt.boss2Name, balance.bosses[2].maxHp, balance.bosses[2].attacks.cleave?.damage ?? 0, balance.bosses[2].xp, player.boss2Defeated],
      [lt.boss3Name, balance.bosses[3].maxHp, balance.bosses[3].attacks.axeCleave?.damage ?? 0, balance.bosses[3].xp, player.boss3Defeated],
    ];
    for (const [name, hp, damage, xp, done] of bossRows) {
      const bossRow = el('div', 'item-row boss-row');
      const bossInfo = el('div', 'item-info');
      bossInfo.append(
        el('div', 'item-name', name),
        el('div', 'item-stats', lt.monsterStats(hp, damage, xp)),
        el('div', 'item-stats', lt.monsterBossNote),
      );
      bossRow.append(bossInfo, el('div', 'monster-kills', lt.monsterKills(done ? 1 : 0)));
      this.panelBody.append(bossRow);
    }
  }
}

const formatDuration = (ms: number): string => {
  const totalMinutes = Math.max(1, Math.floor(ms / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? lt.durationHoursMinutes(hours, minutes) : lt.durationMinutes(minutes);
};

export const showWelcomeBack = (
  parent: HTMLElement,
  session: Session,
  onCollected: (message: string) => void,
): boolean => {
  const rewards = session.pendingOffline;
  if (!rewards) return false;
  const overlay = el('div', 'game-panel welcome-panel');
  const card = el('div', 'hud-panel game-panel-card welcome-card');
  const materialParts: string[] = [];
  if (rewards.ore > 0) materialParts.push(`${lt.ore} +${rewards.ore}`);
  if (rewards.wood > 0) materialParts.push(`${lt.wood} +${rewards.wood}`);
  if (rewards.leather > 0) materialParts.push(`${lt.leather} +${rewards.leather}`);
  if (rewards.bone > 0) materialParts.push(`${lt.bone} +${rewards.bone}`);
  if (rewards.essence > 0) materialParts.push(`${lt.essence} +${rewards.essence}`);
  card.append(
    el('div', 'game-panel-title welcome-title', lt.welcomeBack),
    el('div', 'welcome-text', lt.welcomeBackText(formatDuration(rewards.cappedMs))),
    el('div', 'welcome-rewards', lt.offlineRewards(rewards.kills, rewards.gold, rewards.xp)),
  );
  if (materialParts.length > 0) card.append(el('div', 'welcome-text', lt.offlineMaterials(materialParts.join(' · '))));
  if (rewards.elapsedMs > rewards.cappedMs) card.append(el('div', 'welcome-text muted', lt.offlineCapped));
  const collectButton = makeButton(lt.collect, 'welcome-collect', () => {
    collectButton.disabled = true;
    const cardRect = card.getBoundingClientRect();
    for (let index = 0; index < 14; index += 1) {
      const coin = el('div', 'flying-coin');
      coin.style.left = `${cardRect.left + cardRect.width / 2 + (Math.random() - 0.5) * 120}px`;
      coin.style.top = `${cardRect.top + cardRect.height / 2 + (Math.random() - 0.5) * 60}px`;
      coin.style.transitionDelay = `${index * 35}ms`;
      parent.append(coin);
      requestAnimationFrame(() => {
        coin.classList.add('fly');
        window.setTimeout(() => coin.remove(), 1100 + index * 35);
      });
    }
    window.setTimeout(() => {
      const collected = collectOffline();
      overlay.remove();
      sfx('coin');
      onCollected(collected ? lt.collectedOffline(collected.rewards.gold) : lt.welcomeBack);
    }, 620);
  });
  card.append(collectButton);
  overlay.append(card);
  parent.append(overlay);
  return true;
};

export const showSessionNotice = (parent: HTMLElement, session: Session, onClose: () => void): boolean => {
  if (!session.notice || session.noticeShown) return false;
  session.noticeShown = true;
  const overlay = el('div', 'game-panel welcome-panel');
  const card = el('div', 'hud-panel game-panel-card welcome-card');
  card.append(
    el('div', 'game-panel-title welcome-title', lt.saveTitle),
    el('div', 'welcome-text', session.notice === 'corrupt' ? lt.corruptSave : lt.clockSave),
    makeButton(lt.close, 'welcome-collect', () => {
      overlay.remove();
      onClose();
    }),
  );
  overlay.append(card);
  parent.append(overlay);
  return true;
};
