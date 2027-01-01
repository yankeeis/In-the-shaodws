import type { GearSlotId } from './gear';
import type { SkillClass } from './skills';
const uniqueKey = (pieceId: string): string | undefined =>
  pieceId === 'veitar-spear' ? 'veitar' : /^boss-([a-z]+)-weapon$/.exec(pieceId)?.[1];

export const itemIconFile = (slot: GearSlotId, tier: number, heroClass: SkillClass, unique = false, pieceId = ''): string => {
  if (pieceId === 'moth-heart') return 'moth-heart.png';
  const t = Math.min(6, Math.max(1, tier));
  if (slot === 'weapon') {
    const key = uniqueKey(pieceId);
    if (key) return `unique-${key}-${heroClass === 'assassin' ? 'samurai' : heroClass}.png`;
    if (unique) return `boss-weapon-${t}.png`;
    return `${heroClass === 'assassin' ? 'katana' : heroClass === 'archer' ? 'bow' : 'staff'}-${t}.png`;
  }
  if (slot === 'ring') return `jewel-${Math.min(3, t)}.png`;
  if (slot === 'amulet') return `jewel-${Math.min(6, t + 3)}.png`;
  return `${slot}-${t}.png`;
};
export const itemIconHtml = (file: string): string =>
  `<img class="item-icon" src="assets/item-icons/${file}" alt="" style="width:44px;height:44px;image-rendering:pixelated" />`;
export const namedItemIcon = (name: string): string => itemIconHtml(`${name}.png`);
