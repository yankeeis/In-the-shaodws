import type { EnemyKind } from '../data/enemies';
import { ENEMIES } from '../data/enemies';

const SHOKETH = new Set(['shoilk', 'kethilk', 'oruilk', 'kethum', 'kethzi', 'kethgra', 'kethtar', 'orunash', 'gradul', 'nashvei']);
/** Idle-sheet geometry per kind: frame size, creature centre x, feet y. */
export function codexPortrait(kind: EnemyKind): { file: string; sheetW: number; posX: number; posY: number } {
  const boss = ENEMIES[kind].behaviour === 'boss';
  const frames = kind === 'shovei' ? 4 : 6;
  const geo = kind === 'shovei' ? { frameW: 384, frameH: 272, cx: 192, feet: 258 }
    : kind === 'morvena' ? { frameW: 192, frameH: 208, cx: 96, feet: 180 }
    : kind === 'orunash' || kind === 'gradul' || kind === 'nashvei' ? { frameW: 336, frameH: 232, cx: 150, feet: 220 }
    : kind === 'kethtar' ? { frameW: 144, frameH: 112, cx: 64, feet: 104 }
    : boss ? { frameW: 192, frameH: 160, cx: 96, feet: 150 }
    : { frameW: 112, frameH: 96, cx: 48, feet: 90 };
  // Scale by the creature's own height so small mobs fill the 54px box
  // instead of shrinking with their mostly-empty frame; centred, feet 3px
  // above the box bottom.
  const scale = Math.min(1.7, 46 / Math.max(20, ENEMIES[kind].height));
  return {
    file: kind === 'shovei' ? 'assets/stage1/umbrakh_idle.webp' : kind === 'morvena' ? 'assets/stage1/morvena_hover.png' : SHOKETH.has(kind) ? `assets/stage1/${kind}_idle.png` : `assets/zones/${kind}_idle.png`,
    sheetW: Math.round(geo.frameW * frames * scale),
    posX: Math.round(27 - geo.cx * scale),
    posY: Math.round(51 - geo.feet * scale),
  };
}
