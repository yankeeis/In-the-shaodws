export type PackStatus = 'downloaded' | 'existing' | 'placeholder';

export interface PackDef {
  readonly key: string;
  readonly title: string;
  readonly author: string;
  readonly url: string;
  readonly status: PackStatus;
  readonly folder: string;
}

export interface AnimationDef {
  readonly name: string;
  readonly row: number;
  readonly frames: number;
  readonly fps: number;
}

export interface SheetDef {
  readonly key: string;
  readonly pack: string;
  readonly title: string;
  readonly file: string;
  readonly frameWidth: number;
  readonly frameHeight: number;
  readonly sheetWidth: number;
  readonly sheetHeight: number;
  readonly placeholder: boolean;
  readonly animations: readonly AnimationDef[];
}

export interface FrameSequenceDef {
  readonly key: string;
  readonly pack: string;
  readonly title: string;
  readonly frameWidth: number;
  readonly frameHeight: number;
  readonly placeholder: boolean;
  readonly animations: readonly { readonly name: string; readonly fps: number; readonly files: readonly string[] }[];
}

export interface ImageDef {
  readonly key: string;
  readonly pack: string;
  readonly file: string;
  readonly width: number;
  readonly height: number;
  readonly placeholder: boolean;
}

export interface LocationLayerDef {
  readonly imageKey: string;
  readonly parallax: number;
  readonly seamless: boolean;
}

export interface LocationDef {
  readonly id: string;
  readonly titleLt: string;
  readonly skyTop: string;
  readonly skyBottom: string;
  readonly ground: string;
  readonly placeholder: boolean;
  readonly layers: readonly LocationLayerDef[];
}

const anim = (name: string, row: number, frames: number, fps: number): AnimationDef => ({ name, row, frames, fps });

export const packs: readonly PackDef[] = [
  { key: 'heroes', title: 'Herojai (Marius pack)', author: 'Marius', url: '', status: 'existing', folder: 'public/assets/heroes' },
  { key: 'fantasy-pixels', title: 'Free Fantasy Pixels Character Pack', author: 'Cryptid Pixel', url: 'https://cryptid-pixel.itch.io/free-fantasy-pixels-character-pack', status: 'existing', folder: 'public/assets/fantasy-pixels' },
  { key: 'skeleton-warrior', title: 'Free Skeleton Warrior', author: 'Penusbmic', url: 'https://penusbmic.itch.io/free-skeleton-warrior', status: 'existing', folder: 'public/assets/skeleton-warrior' },
  { key: 'dark-rat', title: 'Dark Enemies Pack (Rat.zip only)', author: 'WilliamQM', url: 'https://williamqm.itch.io/dark-enemies-pack', status: 'downloaded', folder: 'public/assets/dark-rat' },
  { key: 'stone-golem', title: 'Boss: Mecha-Stone Golem [FREE]', author: 'Kronovi-', url: 'https://darkpixel-kronovi.itch.io/mecha-golem-free', status: 'downloaded', folder: 'public/assets/stone-golem' },
  { key: 'demon-slime', title: 'Boss: Demon Slime (FREE)', author: 'chierit', url: 'https://chierit.itch.io/boss-demon-slime', status: 'existing', folder: 'public/assets/demon-slime' },
  { key: 'undead-executioner', title: 'Boss: Undead Executioner [FREE]', author: 'Kronovi-', url: 'https://darkpixel-kronovi.itch.io/undead-executioner', status: 'downloaded', folder: 'public/assets/undead-executioner' },
  { key: 'town', title: 'Gothicvania Town', author: 'ansimuz (Luis Zuno)', url: 'https://opengameart.org/content/gothicvania-town', status: 'downloaded', folder: 'public/assets/town' },
  { key: 'overworld', title: 'FREE Pixel Art Sidescroller Asset Pack 32x32 Overworld', author: 'GandalfHardcore', url: 'https://gandalfhardcore.itch.io/free-pixel-art-sidescroller-asset-pack-32x32-overworld', status: 'downloaded', folder: 'public/assets/overworld' },
  { key: 'bg-dusk', title: 'Mountain Dusk Parallax Background', author: 'ansimuz', url: 'https://ansimuz.itch.io/mountain-dusk-parallax-background', status: 'downloaded', folder: 'public/assets/bg-dusk' },
  { key: 'bg-sunset-forest', title: 'Pixel Art Forest Background 320x180', author: 'Qarapaiym', url: 'https://qarapaiym.itch.io/pixelforest-sunset-background-320x180', status: 'downloaded', folder: 'public/assets/bg-sunset-forest' },
  { key: 'bg-rocky-pass', title: 'Gothicvania Rocky Pass Environment', author: 'ansimuz (Luis Zuno)', url: 'https://opengameart.org/content/gothicvania-rocky-pass-environment', status: 'downloaded', folder: 'public/assets/bg-rocky-pass' },
  { key: 'bg-cave', title: 'Pixel Art Cave Background (blue)', author: 'lil-cthulhu', url: 'https://lil-cthulhu.itch.io/pixel-art-cave-background', status: 'downloaded', folder: 'public/assets/bg-cave' },
  { key: 'dark-forest', title: 'Pixel Dark Forest', author: 'Szadi art', url: 'https://szadiart.itch.io/pixel-dark-forest', status: 'existing', folder: 'public/assets/dark-forest' },
  { key: 'bg-cemetery', title: 'GothicVania Cemetery Pack', author: 'ansimuz (Luis Zuno)', url: 'https://opengameart.org/content/gothicvania-cemetery-pack', status: 'downloaded', folder: 'public/assets/bg-cemetery' },
];

export const sheets: readonly SheetDef[] = [
  { key: 'assassin-idle', pack: 'heroes', title: 'assassin idle', file: 'assets/heroes/assassin_tall_idle.png', frameWidth: 160, frameHeight: 104, sheetWidth: 960, sheetHeight: 104, placeholder: false, animations: [anim('idle', 0, 6, 6)] },
  { key: 'assassin-run', pack: 'heroes', title: 'assassin run', file: 'assets/heroes/assassin_tall_run.png', frameWidth: 160, frameHeight: 104, sheetWidth: 960, sheetHeight: 104, placeholder: false, animations: [anim('run', 0, 6, 12)] },
  { key: 'assassin-attack', pack: 'heroes', title: 'assassin attack', file: 'assets/heroes/assassin_tall_attack.png', frameWidth: 160, frameHeight: 104, sheetWidth: 960, sheetHeight: 104, placeholder: false, animations: [anim('attack', 0, 6, 16)] },
  { key: 'archer-idle', pack: 'heroes', title: 'archer idle', file: 'assets/heroes/archer_idle.png', frameWidth: 112, frameHeight: 72, sheetWidth: 672, sheetHeight: 72, placeholder: false, animations: [anim('idle', 0, 6, 6)] },
  { key: 'archer-run', pack: 'heroes', title: 'archer run', file: 'assets/heroes/archer_run.png', frameWidth: 112, frameHeight: 72, sheetWidth: 672, sheetHeight: 72, placeholder: false, animations: [anim('run', 0, 6, 12)] },
  { key: 'archer-attack', pack: 'heroes', title: 'archer attack', file: 'assets/heroes/archer_attack.png', frameWidth: 112, frameHeight: 72, sheetWidth: 672, sheetHeight: 72, placeholder: false, animations: [anim('attack', 0, 6, 16)] },
  { key: 'archer-release', pack: 'heroes', title: 'archer release', file: 'assets/heroes/archer_release.png', frameWidth: 112, frameHeight: 72, sheetWidth: 336, sheetHeight: 72, placeholder: false, animations: [anim('release', 0, 3, 14)] },
  { key: 'mage-idle', pack: 'heroes', title: 'mage idle', file: 'assets/heroes/mage_idle.png', frameWidth: 112, frameHeight: 72, sheetWidth: 672, sheetHeight: 72, placeholder: false, animations: [anim('idle', 0, 6, 6)] },
  { key: 'mage-run', pack: 'heroes', title: 'mage run', file: 'assets/heroes/mage_run.png', frameWidth: 112, frameHeight: 72, sheetWidth: 672, sheetHeight: 72, placeholder: false, animations: [anim('run', 0, 6, 12)] },
  { key: 'mage-attack', pack: 'heroes', title: 'mage attack', file: 'assets/heroes/mage_attack.png', frameWidth: 112, frameHeight: 72, sheetWidth: 672, sheetHeight: 72, placeholder: false, animations: [anim('attack', 0, 6, 16)] },
  { key: 'fantasy-knight', pack: 'fantasy-pixels', title: 'Knight', file: 'assets/fantasy-pixels/Tiny Fantasy/Assets/Knight/Knight-Sheet.png', frameWidth: 64, frameHeight: 32, sheetWidth: 544, sheetHeight: 288, placeholder: false, animations: [anim('idle', 0, 4, 8), anim('run', 1, 8, 12), anim('jump', 2, 3, 8), anim('attack-1', 3, 7, 12), anim('attack-2', 4, 6, 12), anim('shield-up', 5, 5, 8), anim('deflect', 6, 5, 8), anim('hurt', 7, 4, 8), anim('death', 8, 4, 8)] },
  { key: 'fantasy-basic-goblin', pack: 'fantasy-pixels', title: 'BasicGoblin', file: 'assets/fantasy-pixels/Tiny Fantasy/Assets/BasicGoblin/BasicGoblin-Sheet.png', frameWidth: 64, frameHeight: 32, sheetWidth: 544, sheetHeight: 224, placeholder: false, animations: [anim('idle', 0, 6, 8), anim('run', 1, 8, 12), anim('jump', 2, 3, 8), anim('attack-1', 3, 6, 12), anim('attack-2', 4, 6, 12), anim('hurt', 5, 4, 8), anim('death', 6, 5, 8)] },
  { key: 'fantasy-advanced-goblin', pack: 'fantasy-pixels', title: 'AdvancedGoblin', file: 'assets/fantasy-pixels/Tiny Fantasy/Assets/AdvancedGoblin/AdvancedGoblin-Sheet.png', frameWidth: 64, frameHeight: 32, sheetWidth: 672, sheetHeight: 224, placeholder: false, animations: [anim('idle', 0, 6, 8), anim('run', 1, 8, 12), anim('jump', 2, 3, 8), anim('attack-1', 3, 5, 12), anim('attack-2', 4, 6, 12), anim('hurt', 5, 4, 8), anim('death', 6, 10, 8)] },
  { key: 'fantasy-elite-goblin', pack: 'fantasy-pixels', title: 'EliteGoblin', file: 'assets/fantasy-pixels/Tiny Fantasy/Assets/EliteGoblin/EliteGoblin-Sheet.png', frameWidth: 64, frameHeight: 32, sheetWidth: 752, sheetHeight: 224, placeholder: false, animations: [anim('idle', 0, 6, 8), anim('run', 1, 8, 12), anim('jump', 2, 3, 8), anim('attack-1', 3, 11, 12), anim('attack-2', 4, 9, 12), anim('hurt', 5, 4, 8), anim('death', 6, 8, 8)] },
  { key: 'fantasy-evil-eye', pack: 'fantasy-pixels', title: 'Eye', file: 'assets/fantasy-pixels/Tiny Fantasy/Assets/Eye/Eye-Sheet.png', frameWidth: 64, frameHeight: 32, sheetWidth: 816, sheetHeight: 224, placeholder: false, animations: [anim('idle', 0, 4, 8), anim('run', 1, 6, 12), anim('attack-1', 2, 7, 12), anim('attack-2', 3, 12, 12), anim('hurt', 4, 4, 8), anim('death', 5, 10, 8), anim('magic-bullet', 6, 4, 8)] },
  { key: 'fantasy-reaper', pack: 'fantasy-pixels', title: 'Reaper', file: 'assets/fantasy-pixels/Tiny Fantasy/Assets/Reaper/Reaper-Sheet.png', frameWidth: 64, frameHeight: 32, sheetWidth: 1008, sheetHeight: 224, placeholder: false, animations: [anim('idle', 0, 4, 8), anim('run', 1, 8, 12), anim('jump', 2, 3, 8), anim('attack-1', 3, 15, 12), anim('attack-2', 4, 13, 12), anim('hurt', 5, 4, 8), anim('death', 6, 14, 8)] },
  { key: 'fantasy-skeleton', pack: 'fantasy-pixels', title: 'Skeleton', file: 'assets/fantasy-pixels/Tiny Fantasy/Assets/Skeleton/Skeleton-Sheet.png', frameWidth: 64, frameHeight: 32, sheetWidth: 864, sheetHeight: 224, placeholder: false, animations: [anim('idle', 0, 4, 8), anim('run', 1, 8, 12), anim('jump', 2, 3, 8), anim('attack-1', 3, 5, 12), anim('attack-2', 4, 7, 12), anim('hurt', 5, 4, 8), anim('death', 6, 13, 8)] },
  { key: 'fantasy-slime', pack: 'fantasy-pixels', title: 'Slime', file: 'assets/fantasy-pixels/Tiny Fantasy/Assets/Slime/Slime-Sheet.png', frameWidth: 64, frameHeight: 32, sheetWidth: 624, sheetHeight: 224, placeholder: false, animations: [anim('idle', 0, 4, 8), anim('run', 1, 6, 12), anim('jump', 2, 3, 8), anim('attack-1', 3, 9, 12), anim('attack-2', 4, 7, 12), anim('hurt', 5, 4, 8), anim('death', 6, 8, 8)] },
  { key: 'fantasy-warlock', pack: 'fantasy-pixels', title: 'Warlock', file: 'assets/fantasy-pixels/Tiny Fantasy/Assets/Warlock/Warlock-Sheet.png', frameWidth: 64, frameHeight: 32, sheetWidth: 752, sheetHeight: 256, placeholder: false, animations: [anim('idle', 0, 4, 8), anim('run', 1, 4, 12), anim('jump', 2, 3, 8), anim('attack-1', 3, 5, 12), anim('attack-2', 4, 11, 12), anim('hurt', 5, 4, 8), anim('death', 6, 11, 8), anim('magic-bullet', 7, 4, 8)] },
  { key: 'skeleton-warrior', pack: 'skeleton-warrior', title: 'Skeleton Warrior (Skull Boy)', file: 'assets/skeleton-warrior/Skull Boy 99x46.png', frameWidth: 99, frameHeight: 46, sheetWidth: 1386, sheetHeight: 230, placeholder: false, animations: [anim('idle', 0, 8, 8), anim('run', 1, 8, 12), anim('attack', 2, 13, 12), anim('hit', 3, 2, 8), anim('death', 4, 14, 8)] },
  { key: 'dark-rat', pack: 'dark-rat', title: 'Dark rat (outlined)', file: 'assets/dark-rat/rat-sheet.png', frameWidth: 32, frameHeight: 32, sheetWidth: 192, sheetHeight: 160, placeholder: false, animations: [anim('idle', 0, 6, 8), anim('run', 1, 6, 12), anim('attack-1', 2, 6, 12), anim('hurt', 3, 1, 8), anim('death', 4, 6, 8)] },
  { key: 'stone-golem', pack: 'stone-golem', title: 'Mecha-Stone Golem', file: 'assets/stone-golem/Character_sheet.png', frameWidth: 100, frameHeight: 100, sheetWidth: 1000, sheetHeight: 1000, placeholder: false, animations: [anim('idle-move', 0, 4, 8), anim('glowing', 1, 8, 8), anim('ranged-attack', 2, 9, 8), anim('block', 3, 8, 8), anim('melee-attack', 4, 7, 8), anim('laser-cast', 5, 7, 8), anim('armor-buff', 6, 10, 8), anim('defeated-appearance', 7, 10, 8), anim('death', 8, 4, 8)] },
  { key: 'demon-slime', pack: 'demon-slime', title: 'Demon Slime boss', file: 'assets/demon-slime/boss_demon_slime_FREE_v1.0/spritesheets/demon_slime_FREE_v1.0_288x160_spritesheet.png', frameWidth: 288, frameHeight: 160, sheetWidth: 6336, sheetHeight: 800, placeholder: false, animations: [anim('idle', 0, 6, 8), anim('walk', 1, 12, 12), anim('cleave', 2, 15, 12), anim('take-hit', 3, 5, 8), anim('death', 4, 22, 8)] },
  { key: 'undead-executioner', pack: 'undead-executioner', title: 'Undead Executioner', file: 'assets/undead-executioner/executioner-sheet.png', frameWidth: 100, frameHeight: 100, sheetWidth: 1800, sheetHeight: 600, placeholder: false, animations: [anim('attack', 0, 13, 12), anim('idle', 1, 4, 8), anim('idle-2', 2, 8, 8), anim('summoning', 3, 8, 8), anim('skill-1', 4, 12, 8), anim('death', 5, 18, 8)] },
  { key: 'undead-executioner-spirit', pack: 'undead-executioner', title: 'Summoned spirit', file: 'assets/undead-executioner/spirit-sheet.png', frameWidth: 50, frameHeight: 50, sheetWidth: 300, sheetHeight: 150, placeholder: false, animations: [anim('idle', 0, 4, 8), anim('appearing', 1, 6, 8), anim('death', 2, 6, 8)] },
  { key: 'overworld-character', pack: 'overworld', title: 'Overworld character (Male Skin1)', file: 'assets/overworld/Male Skin1.png', frameWidth: 64, frameHeight: 64, sheetWidth: 800, sheetHeight: 448, placeholder: false, animations: [anim('idle', 0, 6, 8), anim('walk', 1, 8, 12), anim('run', 2, 8, 12), anim('jump', 3, 4, 8), anim('fall', 4, 4, 8), anim('attack', 5, 6, 12), anim('death', 6, 12, 8)] },
  { key: 'town-bearded-idle', pack: 'town', title: 'Bearded NPC idle', file: 'assets/town/PNG/spritesheets/bearded-idle.png', frameWidth: 40, frameHeight: 47, sheetWidth: 200, sheetHeight: 47, placeholder: false, animations: [anim('idle', 0, 5, 8)] },
  { key: 'town-bearded-walk', pack: 'town', title: 'Bearded NPC walk', file: 'assets/town/PNG/spritesheets/bearded-walk.png', frameWidth: 40, frameHeight: 47, sheetWidth: 240, sheetHeight: 47, placeholder: false, animations: [anim('walk', 0, 6, 12)] },
  { key: 'town-hat-man-idle', pack: 'town', title: 'Hat man NPC idle', file: 'assets/town/PNG/spritesheets/hat-man-idle.png', frameWidth: 39, frameHeight: 52, sheetWidth: 156, sheetHeight: 52, placeholder: false, animations: [anim('idle', 0, 4, 8)] },
  { key: 'town-hat-man-walk', pack: 'town', title: 'Hat man NPC walk', file: 'assets/town/PNG/spritesheets/hat-man-walk.png', frameWidth: 39, frameHeight: 52, sheetWidth: 234, sheetHeight: 52, placeholder: false, animations: [anim('walk', 0, 6, 12)] },
  { key: 'town-oldman-idle', pack: 'town', title: 'Old man NPC idle', file: 'assets/town/PNG/spritesheets/oldman-idle.png', frameWidth: 34, frameHeight: 42, sheetWidth: 272, sheetHeight: 42, placeholder: false, animations: [anim('idle', 0, 8, 8)] },
  { key: 'town-oldman-walk', pack: 'town', title: 'Old man NPC walk', file: 'assets/town/PNG/spritesheets/oldman-walk.png', frameWidth: 34, frameHeight: 42, sheetWidth: 408, sheetHeight: 42, placeholder: false, animations: [anim('walk', 0, 12, 12)] },
  { key: 'town-woman-idle', pack: 'town', title: 'Woman NPC idle', file: 'assets/town/PNG/spritesheets/woman-idle.png', frameWidth: 37, frameHeight: 46, sheetWidth: 259, sheetHeight: 46, placeholder: false, animations: [anim('idle', 0, 7, 8)] },
  { key: 'town-woman-walk', pack: 'town', title: 'Woman NPC walk', file: 'assets/town/PNG/spritesheets/woman-walk.png', frameWidth: 37, frameHeight: 46, sheetWidth: 222, sheetHeight: 46, placeholder: false, animations: [anim('walk', 0, 6, 12)] },
];

export const frameSequences: readonly FrameSequenceDef[] = [
  { key: 'cemetery-hero', pack: 'bg-cemetery', title: 'Cemetery hero', frameWidth: 100, frameHeight: 59, placeholder: false, animations: [{ name: 'idle', fps: 8, files: ['assets/bg-cemetery/PNG/Sprites/hero/hero-idle/hero-idle-1.png', 'assets/bg-cemetery/PNG/Sprites/hero/hero-idle/hero-idle-2.png', 'assets/bg-cemetery/PNG/Sprites/hero/hero-idle/hero-idle-3.png', 'assets/bg-cemetery/PNG/Sprites/hero/hero-idle/hero-idle-4.png'] }, { name: 'run', fps: 12, files: ['assets/bg-cemetery/PNG/Sprites/hero/hero-run/hero-run-1.png', 'assets/bg-cemetery/PNG/Sprites/hero/hero-run/hero-run-2.png', 'assets/bg-cemetery/PNG/Sprites/hero/hero-run/hero-run-3.png', 'assets/bg-cemetery/PNG/Sprites/hero/hero-run/hero-run-4.png', 'assets/bg-cemetery/PNG/Sprites/hero/hero-run/hero-run-5.png', 'assets/bg-cemetery/PNG/Sprites/hero/hero-run/hero-run-6.png'] }, { name: 'attack', fps: 12, files: ['assets/bg-cemetery/PNG/Sprites/hero/hero-attack/hero-attack-1.png', 'assets/bg-cemetery/PNG/Sprites/hero/hero-attack/hero-attack-2.png', 'assets/bg-cemetery/PNG/Sprites/hero/hero-attack/hero-attack-3.png', 'assets/bg-cemetery/PNG/Sprites/hero/hero-attack/hero-attack-4.png', 'assets/bg-cemetery/PNG/Sprites/hero/hero-attack/hero-attack-5.png'] }, { name: 'jump', fps: 8, files: ['assets/bg-cemetery/PNG/Sprites/hero/hero-jump/hero-jump-1.png', 'assets/bg-cemetery/PNG/Sprites/hero/hero-jump/hero-jump-2.png', 'assets/bg-cemetery/PNG/Sprites/hero/hero-jump/hero-jump-3.png', 'assets/bg-cemetery/PNG/Sprites/hero/hero-jump/hero-jump-4.png'] }] },
  { key: 'cemetery-ghost', pack: 'bg-cemetery', title: 'Ghost', frameWidth: 37, frameHeight: 65, placeholder: false, animations: [{ name: 'idle', fps: 8, files: ['assets/bg-cemetery/PNG/Sprites/ghost/ghost-1.png', 'assets/bg-cemetery/PNG/Sprites/ghost/ghost-2.png', 'assets/bg-cemetery/PNG/Sprites/ghost/ghost-3.png', 'assets/bg-cemetery/PNG/Sprites/ghost/ghost-4.png'] }] },
  { key: 'cemetery-ghost-halo', pack: 'bg-cemetery', title: 'Ghost halo', frameWidth: 37, frameHeight: 65, placeholder: false, animations: [{ name: 'idle', fps: 8, files: ['assets/bg-cemetery/PNG/Sprites/ghost-halo/ghost-halo-1.png', 'assets/bg-cemetery/PNG/Sprites/ghost-halo/ghost-halo-2.png', 'assets/bg-cemetery/PNG/Sprites/ghost-halo/ghost-halo-3.png', 'assets/bg-cemetery/PNG/Sprites/ghost-halo/ghost-halo-4.png'] }] },
  { key: 'cemetery-hell-gato', pack: 'bg-cemetery', title: 'Hell gato', frameWidth: 96, frameHeight: 53, placeholder: false, animations: [{ name: 'idle', fps: 8, files: ['assets/bg-cemetery/PNG/Sprites/hell-gato/hell-gato-1.png', 'assets/bg-cemetery/PNG/Sprites/hell-gato/hell-gato-2.png', 'assets/bg-cemetery/PNG/Sprites/hell-gato/hell-gato-3.png', 'assets/bg-cemetery/PNG/Sprites/hell-gato/hell-gato-4.png'] }] },
  { key: 'cemetery-skeleton', pack: 'bg-cemetery', title: 'Cemetery skeleton', frameWidth: 44, frameHeight: 52, placeholder: false, animations: [{ name: 'walk', fps: 12, files: ['assets/bg-cemetery/PNG/Sprites/skeleton/skeleton-1.png', 'assets/bg-cemetery/PNG/Sprites/skeleton/skeleton-2.png', 'assets/bg-cemetery/PNG/Sprites/skeleton/skeleton-3.png', 'assets/bg-cemetery/PNG/Sprites/skeleton/skeleton-4.png', 'assets/bg-cemetery/PNG/Sprites/skeleton/skeleton-5.png', 'assets/bg-cemetery/PNG/Sprites/skeleton/skeleton-6.png', 'assets/bg-cemetery/PNG/Sprites/skeleton/skeleton-7.png', 'assets/bg-cemetery/PNG/Sprites/skeleton/skeleton-8.png'] }, { name: 'rise', fps: 8, files: ['assets/bg-cemetery/PNG/Sprites/skeleton-rise/skeleton-rise-1.png', 'assets/bg-cemetery/PNG/Sprites/skeleton-rise/skeleton-rise-2.png', 'assets/bg-cemetery/PNG/Sprites/skeleton-rise/skeleton-rise-3.png', 'assets/bg-cemetery/PNG/Sprites/skeleton-rise/skeleton-rise-4.png', 'assets/bg-cemetery/PNG/Sprites/skeleton-rise/skeleton-rise-5.png', 'assets/bg-cemetery/PNG/Sprites/skeleton-rise/skeleton-rise-6.png'] }] },
  { key: 'cemetery-skeleton-clothed', pack: 'bg-cemetery', title: 'Cemetery skeleton clothed', frameWidth: 44, frameHeight: 52, placeholder: false, animations: [{ name: 'walk', fps: 12, files: ['assets/bg-cemetery/PNG/Sprites/skeleton-clothed/skeleton-clothed-1.png', 'assets/bg-cemetery/PNG/Sprites/skeleton-clothed/skeleton-clothed-2.png', 'assets/bg-cemetery/PNG/Sprites/skeleton-clothed/skeleton-clothed-3.png', 'assets/bg-cemetery/PNG/Sprites/skeleton-clothed/skeleton-clothed-4.png', 'assets/bg-cemetery/PNG/Sprites/skeleton-clothed/skeleton-clothed-5.png', 'assets/bg-cemetery/PNG/Sprites/skeleton-clothed/skeleton-clothed-6.png', 'assets/bg-cemetery/PNG/Sprites/skeleton-clothed/skeleton-clothed-7.png', 'assets/bg-cemetery/PNG/Sprites/skeleton-clothed/skeleton-clothed-8.png'] }, { name: 'rise', fps: 8, files: ['assets/bg-cemetery/PNG/Sprites/skeleton-rise-clothed/skeleton-rise-clothed-1.png', 'assets/bg-cemetery/PNG/Sprites/skeleton-rise-clothed/skeleton-rise-clothed-2.png', 'assets/bg-cemetery/PNG/Sprites/skeleton-rise-clothed/skeleton-rise-clothed-3.png', 'assets/bg-cemetery/PNG/Sprites/skeleton-rise-clothed/skeleton-rise-clothed-4.png', 'assets/bg-cemetery/PNG/Sprites/skeleton-rise-clothed/skeleton-rise-clothed-5.png', 'assets/bg-cemetery/PNG/Sprites/skeleton-rise-clothed/skeleton-rise-clothed-6.png'] }] },
  { key: 'cemetery-enemy-death', pack: 'bg-cemetery', title: 'Enemy death', frameWidth: 44, frameHeight: 52, placeholder: false, animations: [{ name: 'death', fps: 8, files: ['assets/bg-cemetery/PNG/Sprites/enemy-death/enemy-death-1.png', 'assets/bg-cemetery/PNG/Sprites/enemy-death/enemy-death-2.png', 'assets/bg-cemetery/PNG/Sprites/enemy-death/enemy-death-3.png', 'assets/bg-cemetery/PNG/Sprites/enemy-death/enemy-death-4.png', 'assets/bg-cemetery/PNG/Sprites/enemy-death/enemy-death-5.png'] }] },
];

export const images: readonly ImageDef[] = [
  { key: 'overworld-tileset', pack: 'overworld', file: 'assets/overworld/Floor Tiles1.png', width: 288, height: 576, placeholder: false },
  { key: 'bg-dusk-sky', pack: 'bg-dusk', file: 'assets/bg-dusk/sky.png', width: 320, height: 240, placeholder: false },
  { key: 'bg-dusk-mountains', pack: 'bg-dusk', file: 'assets/bg-dusk/middle-mountains.png', width: 320, height: 240, placeholder: false },
  { key: 'bg-dusk-foreground', pack: 'bg-dusk', file: 'assets/bg-dusk/near-trees.png', width: 320, height: 240, placeholder: false },
  { key: 'bg-dusk-far-mountains', pack: 'bg-dusk', file: 'assets/bg-dusk/far-mountains.png', width: 320, height: 240, placeholder: false },
  { key: 'bg-dusk-far-trees', pack: 'bg-dusk', file: 'assets/bg-dusk/far-trees.png', width: 320, height: 240, placeholder: false },
  { key: 'bg-dusk-myst', pack: 'bg-dusk', file: 'assets/bg-dusk/myst.png', width: 320, height: 240, placeholder: false },
  { key: 'overworld-ores', pack: 'overworld', file: 'assets/overworld/Ores.png', width: 128, height: 128, placeholder: false },
  { key: 'overworld-furnace', pack: 'overworld', file: 'assets/overworld/Furnace and Sawmill.png', width: 384, height: 128, placeholder: false },
  { key: 'overworld-pine-trees', pack: 'overworld', file: 'assets/overworld/Pine Trees.png', width: 672, height: 192, placeholder: false },
  { key: 'bg-sunset-forest-layer1', pack: 'bg-sunset-forest', file: 'assets/bg-sunset-forest/bg_Layer1_sky.png', width: 640, height: 360, placeholder: false },
  { key: 'bg-sunset-forest-layer2', pack: 'bg-sunset-forest', file: 'assets/bg-sunset-forest/bg_Layer2_sun.png', width: 320, height: 180, placeholder: false },
  { key: 'bg-sunset-forest-layer3', pack: 'bg-sunset-forest', file: 'assets/bg-sunset-forest/bg_Layer3_mountains.png', width: 320, height: 180, placeholder: false },
  { key: 'bg-sunset-forest-layer4', pack: 'bg-sunset-forest', file: 'assets/bg-sunset-forest/bg_Layer4_forest.png', width: 320, height: 180, placeholder: false },
  { key: 'bg-sunset-forest-layer5', pack: 'bg-sunset-forest', file: 'assets/bg-sunset-forest/bg_layer5_forest.png', width: 320, height: 180, placeholder: false },
  { key: 'bg-sunset-forest-layer6', pack: 'bg-sunset-forest', file: 'assets/bg-sunset-forest/bg_Layer6_forest.png', width: 320, height: 180, placeholder: false },
  { key: 'bg-cave-back', pack: 'bg-cave', file: 'assets/bg-cave/blue_L1.png', width: 640, height: 250, placeholder: false },
  { key: 'bg-cave-mid', pack: 'bg-cave', file: 'assets/bg-cave/blue_L2.png', width: 640, height: 250, placeholder: false },
  { key: 'bg-cave-front', pack: 'bg-cave', file: 'assets/bg-cave/blue_L3.png', width: 640, height: 250, placeholder: false },
  { key: 'bg-cave-ground', pack: 'bg-cave', file: 'assets/bg-cave/blue_L4.png', width: 640, height: 250, placeholder: false },
  { key: 'town-background', pack: 'town', file: 'assets/town/PNG/environment/layers/background.png', width: 384, height: 288, placeholder: false },
  { key: 'town-middleground', pack: 'town', file: 'assets/town/PNG/environment/layers/middleground.png', width: 384, height: 288, placeholder: false },
  { key: 'town-tileset', pack: 'town', file: 'assets/town/PNG/environment/layers/tileset.png', width: 592, height: 192, placeholder: false },
  { key: 'town-houses', pack: 'town', file: 'assets/town/PNG/environment/props/houses.png', width: 688, height: 272, placeholder: false },
  { key: 'town-props', pack: 'town', file: 'assets/town/PNG/environment/props/props.png', width: 352, height: 192, placeholder: false },
  { key: 'bg-rocky-pass-back', pack: 'bg-rocky-pass', file: 'assets/bg-rocky-pass/PNG/back.png', width: 512, height: 240, placeholder: false },
  { key: 'bg-rocky-pass-middle', pack: 'bg-rocky-pass', file: 'assets/bg-rocky-pass/PNG/middle.png', width: 512, height: 240, placeholder: false },
  { key: 'bg-rocky-pass-near', pack: 'bg-rocky-pass', file: 'assets/bg-rocky-pass/PNG/near.png', width: 512, height: 240, placeholder: false },
  { key: 'bg-rocky-pass-tileset', pack: 'bg-rocky-pass', file: 'assets/bg-rocky-pass/PNG/tileset.png', width: 224, height: 128, placeholder: false },
  { key: 'bg-rocky-pass-crystal1', pack: 'bg-rocky-pass', file: 'assets/bg-rocky-pass/PNG/Props/crystal-1.png', width: 25, height: 25, placeholder: false },
  { key: 'bg-rocky-pass-crystal2', pack: 'bg-rocky-pass', file: 'assets/bg-rocky-pass/PNG/Props/crystal-2.png', width: 26, height: 20, placeholder: false },
  { key: 'bg-rocky-pass-plant1', pack: 'bg-rocky-pass', file: 'assets/bg-rocky-pass/PNG/Props/plant-1.png', width: 32, height: 24, placeholder: false },
  { key: 'bg-rocky-pass-plant2', pack: 'bg-rocky-pass', file: 'assets/bg-rocky-pass/PNG/Props/plant-2.png', width: 35, height: 26, placeholder: false },
  { key: 'dark-forest-main', pack: 'dark-forest', file: 'assets/dark-forest/main_background.png', width: 1024, height: 576, placeholder: false },
  { key: 'dark-forest-trees-1', pack: 'dark-forest', file: 'assets/dark-forest/bgrd_tree1.png', width: 816, height: 288, placeholder: false },
  { key: 'dark-forest-trees-2', pack: 'dark-forest', file: 'assets/dark-forest/bgrd_tree2.png', width: 816, height: 288, placeholder: false },
  { key: 'dark-forest-trees-3', pack: 'dark-forest', file: 'assets/dark-forest/bgrd_tree3.png', width: 816, height: 288, placeholder: false },
  { key: 'dark-forest-trees-4', pack: 'dark-forest', file: 'assets/dark-forest/bgrd_tree4.png', width: 816, height: 288, placeholder: false },
  { key: 'dark-forest-trees-5', pack: 'dark-forest', file: 'assets/dark-forest/bgrd_tree5.png', width: 816, height: 288, placeholder: false },
  { key: 'dark-forest-ground', pack: 'dark-forest', file: 'assets/dark-forest/env_ground.png', width: 480, height: 480, placeholder: false },
  { key: 'dark-forest-trees-env', pack: 'dark-forest', file: 'assets/dark-forest/env_trees.png', width: 544, height: 544, placeholder: false },
  { key: 'bg-cemetery-background', pack: 'bg-cemetery', file: 'assets/bg-cemetery/PNG/Environment/background.png', width: 384, height: 224, placeholder: false },
  { key: 'bg-cemetery-mountains', pack: 'bg-cemetery', file: 'assets/bg-cemetery/PNG/Environment/mountains.png', width: 192, height: 179, placeholder: false },
  { key: 'bg-cemetery-graveyard', pack: 'bg-cemetery', file: 'assets/bg-cemetery/PNG/Environment/graveyard.png', width: 384, height: 123, placeholder: false },
  { key: 'bg-cemetery-objects', pack: 'bg-cemetery', file: 'assets/bg-cemetery/PNG/Environment/objects.png', width: 992, height: 224, placeholder: false },
  { key: 'bg-cemetery-tileset', pack: 'bg-cemetery', file: 'assets/bg-cemetery/PNG/Environment/tileset.png', width: 448, height: 160, placeholder: false },
  { key: 'bg-cemetery-stone1', pack: 'bg-cemetery', file: 'assets/bg-cemetery/PNG/Environment/sliced-objects/stone-1.png', width: 27, height: 39, placeholder: false },
  { key: 'bg-cemetery-stone2', pack: 'bg-cemetery', file: 'assets/bg-cemetery/PNG/Environment/sliced-objects/stone-2.png', width: 27, height: 40, placeholder: false },
  { key: 'bg-cemetery-stone3', pack: 'bg-cemetery', file: 'assets/bg-cemetery/PNG/Environment/sliced-objects/stone-3.png', width: 27, height: 33, placeholder: false },
  { key: 'bg-cemetery-statue', pack: 'bg-cemetery', file: 'assets/bg-cemetery/PNG/Environment/sliced-objects/statue.png', width: 63, height: 75, placeholder: false },
  { key: 'bg-cemetery-tree1', pack: 'bg-cemetery', file: 'assets/bg-cemetery/PNG/Environment/sliced-objects/tree-1.png', width: 166, height: 117, placeholder: false },
  { key: 'bg-cemetery-tree3', pack: 'bg-cemetery', file: 'assets/bg-cemetery/PNG/Environment/sliced-objects/tree-3.png', width: 176, height: 171, placeholder: false },
];

export const locations: readonly LocationDef[] = [
  { id: 'title-dusk', titleLt: 'Pradžios ekranas – sutemos', skyTop: '#342454', skyBottom: '#7a4a6a', ground: '#1c162e', placeholder: false, layers: [
    { imageKey: 'bg-dusk-sky', parallax: 0.05, seamless: true },
    { imageKey: 'bg-dusk-far-mountains', parallax: 0.15, seamless: true },
    { imageKey: 'bg-dusk-mountains', parallax: 0.3, seamless: true },
    { imageKey: 'bg-dusk-far-trees', parallax: 0.45, seamless: true },
    { imageKey: 'bg-dusk-myst', parallax: 0.6, seamless: true },
    { imageKey: 'bg-dusk-foreground', parallax: 0.8, seamless: true },
  ] },
  { id: 'village', titleLt: 'Kaimas', skyTop: '#854a62', skyBottom: '#c98a6a', ground: '#241b39', placeholder: false, layers: [
    { imageKey: 'town-background', parallax: 0.15, seamless: true },
    { imageKey: 'town-middleground', parallax: 0.55, seamless: true },
  ] },
  { id: 'zone1-sunset-forest', titleLt: '1 zona – saulėlydžio miškas', skyTop: '#c46048', skyBottom: '#e8a05c', ground: '#1e1c2c', placeholder: false, layers: [
    { imageKey: 'bg-sunset-forest-layer1', parallax: 0.05, seamless: true },
    { imageKey: 'bg-sunset-forest-layer2', parallax: 0.08, seamless: true },
    { imageKey: 'bg-sunset-forest-layer3', parallax: 0.25, seamless: true },
    { imageKey: 'bg-sunset-forest-layer4', parallax: 0.45, seamless: true },
    { imageKey: 'bg-sunset-forest-layer5', parallax: 0.65, seamless: true },
    { imageKey: 'bg-sunset-forest-layer6', parallax: 0.85, seamless: true },
  ] },
  { id: 'rocky-pass', titleLt: 'Uolėtas perėjimas', skyTop: '#c06872', skyBottom: '#e0a078', ground: '#2a1e2e', placeholder: false, layers: [
    { imageKey: 'bg-rocky-pass-back', parallax: 0.15, seamless: true },
    { imageKey: 'bg-rocky-pass-middle', parallax: 0.45, seamless: true },
    { imageKey: 'bg-rocky-pass-near', parallax: 0.75, seamless: true },
  ] },
  { id: 'zone2-cave', titleLt: '2 zona – urvas', skyTop: '#182a5c', skyBottom: '#24386e', ground: '#101834', placeholder: false, layers: [
    { imageKey: 'bg-cave-back', parallax: 0.1, seamless: true },
    { imageKey: 'bg-cave-mid', parallax: 0.4, seamless: true },
    { imageKey: 'bg-cave-front', parallax: 0.7, seamless: true },
    { imageKey: 'bg-cave-ground', parallax: 0.9, seamless: true },
  ] },
  { id: 'zone3-dark-forest', titleLt: '3 zona – tamsus miškas', skyTop: '#2e2720', skyBottom: '#4a3a2c', ground: '#17120e', placeholder: false, layers: [
    { imageKey: 'dark-forest-main', parallax: 0.15, seamless: true },
    { imageKey: 'dark-forest-trees-3', parallax: 0.55, seamless: true },
    { imageKey: 'dark-forest-trees-1', parallax: 0.8, seamless: true },
  ] },
  { id: 'cemetery', titleLt: 'Kapinės', skyTop: '#000022', skyBottom: '#2a1e4a', ground: '#120e20', placeholder: false, layers: [
    { imageKey: 'bg-cemetery-background', parallax: 0.1, seamless: true },
    { imageKey: 'bg-cemetery-mountains', parallax: 0.35, seamless: true },
    { imageKey: 'bg-cemetery-graveyard', parallax: 0.7, seamless: true },
  ] },
];

export const imageByKey = (key: string): ImageDef => {
  const found = images.find((image) => image.key === key);
  if (!found) throw new Error(`Unknown image key: ${key}`);
  return found;
};

export const sheetByKey = (key: string): SheetDef => {
  const found = sheets.find((sheet) => sheet.key === key);
  if (!found) throw new Error(`Unknown sheet key: ${key}`);
  return found;
};
