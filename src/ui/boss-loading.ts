import type Phaser from 'phaser';
import { BOSS_INTRO_TIMING } from '../game/boss-arena';
import type { BossIntro } from '../game/boss-arena';

type Particle = 'leaf' | 'ember' | 'dust' | 'bubble' | 'petal' | 'shard';
type Entrance = 'step' | 'gallop' | 'erupt' | 'drop' | 'rise' | 'float' | 'flare' | 'eyes';

interface BossTheme {
  readonly sky: readonly [string, string, string];
  readonly glow: string;
  readonly far: string;
  readonly near: string;
  readonly ground: string;
  readonly layers: readonly [string, string];
  readonly particle: Particle;
  readonly particleColors: readonly [string, string];
  readonly entrance: Entrance;
  readonly ghosts: boolean;
}

const FOREST = ['bg-sunset-forest-layer4', 'bg-sunset-forest-layer6'] as const;
const CAVE = ['bg-cave-mid', 'bg-cave-front'] as const;
const SWAMP = ['dark-forest-trees-3', 'dark-forest-trees-1'] as const;
const SEABED = ['renum-middle', 'renum-near'] as const;
const GRAVES = ['bg-cemetery-mountains', 'bg-cemetery-graveyard'] as const;

export const BOSS_THEMES: Readonly<Record<string, BossTheme>> = {
  kethtar: { sky: ['#0d1410', '#24331c', '#6d6a2c'], glow: '#c9b04a', far: '#2c3a20', near: '#0f1710', ground: '#0a0f0b', layers: FOREST, particle: 'leaf', particleColors: ['#8fa33c', '#d08a35'], entrance: 'step', ghosts: false },
  orunash: { sky: ['#0e0716', '#3a1430', '#a3402a'], glow: '#ff9a3c', far: '#3d1a35', near: '#150a1c', ground: '#0c0612', layers: FOREST, particle: 'ember', particleColors: ['#ffb84d', '#ff5a3a'], entrance: 'gallop', ghosts: true },
  dulzigra: { sky: ['#0a0c14', '#2a2430', '#6b4a3c'], glow: '#d98a5a', far: '#2f2830', near: '#12101a', ground: '#0d0b12', layers: CAVE, particle: 'dust', particleColors: ['#a08470', '#6d5a55'], entrance: 'erupt', ghosts: false },
  gradul: { sky: ['#050a1a', '#10284f', '#2a6fb0'], glow: '#5ac8ff', far: '#143055', near: '#08132a', ground: '#060d1e', layers: CAVE, particle: 'shard', particleColors: ['#7fdcff', '#3a86d8'], entrance: 'drop', ghosts: false },
  umgra: { sky: ['#070f0a', '#1c3a22', '#5f7d2e'], glow: '#b5d64a', far: '#1f3b24', near: '#0a170e', ground: '#07110a', layers: SWAMP, particle: 'bubble', particleColors: ['#a8d65a', '#5d8f3f'], entrance: 'rise', ghosts: false },
  nashvei: { sky: ['#0b0d1c', '#2c3358', '#8791bf'], glow: '#dfe6ff', far: '#2f365a', near: '#10132a', ground: '#0b0d1e', layers: SWAMP, particle: 'petal', particleColors: ['#eef2ff', '#a7b0dc'], entrance: 'float', ghosts: true },
  oruzi: { sky: ['#0d0508', '#3b0f16', '#a8371c'], glow: '#ff7a2e', far: '#3a141c', near: '#14070c', ground: '#0e0508', layers: GRAVES, particle: 'ember', particleColors: ['#ffd06a', '#ff6a2a'], entrance: 'flare', ghosts: false },
  shovei: { sky: ['#050308', '#1f0c2e', '#6b1d3c'], glow: '#d2365a', far: '#24102f', near: '#0b0512', ground: '#07030c', layers: GRAVES, particle: 'shard', particleColors: ['#8c5ad8', '#d2365a'], entrance: 'eyes', ghosts: true },
  tarren: { sky: ['#0a1618', '#2c4a4a', '#a8b890'], glow: '#d8c878', far: '#304c4c', near: '#0e1c1e', ground: '#0a1416', layers: SEABED, particle: 'bubble', particleColors: ['#d8f0dc', '#7fa89c'], entrance: 'rise', ghosts: true },
  veitar: { sky: ['#07040f', '#1d1030', '#4a2a78'], glow: '#c77dff', far: '#221238', near: '#0c0718', ground: '#07040e', layers: FOREST, particle: 'shard', particleColors: ['#d9b8ff', '#7a3fc0'], entrance: 'eyes', ghosts: true },
};

const REVEAL_MS = 900;
const FRAME_COUNT = 6;
const ANIMATED: ReadonlySet<string> = new Set(['kethtar', 'orunash']);
const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));
const easeOut = (value: number): number => 1 - (1 - clamp01(value)) ** 3;
const noise = (seed: number): number => {
  const value = Math.sin(seed * 127.1) * 43758.5453;
  return value - Math.floor(value);
};

const makeCanvas = (width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('2D canvas unavailable');
  context.imageSmoothingEnabled = false;
  return [canvas, context];
};

const silhouette = (source: CanvasImageSource, width: number, height: number, color: string): HTMLCanvasElement => {
  const [canvas, context] = makeCanvas(width, height);
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  context.globalCompositeOperation = 'source-in';
  context.fillStyle = color;
  context.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
};

interface Bounds { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number }

const contentBounds = (canvas: HTMLCanvasElement): Bounds => {
  const { width, height } = canvas;
  const data = canvas.getContext('2d')?.getImageData(0, 0, width, height).data;
  let left = width; let right = 0; let top = height; let bottom = 0;
  if (data) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if ((data[(y * width + x) * 4 + 3] ?? 0) < 60) continue;
        left = Math.min(left, x); right = Math.max(right, x + 1);
        top = Math.min(top, y); bottom = Math.max(bottom, y + 1);
      }
    }
  }
  return right > left ? { left, right, top, bottom } : { left: 0, right: width, top: 0, bottom: height };
};

export interface BossLoadingOptions {
  readonly kind: string;
  readonly name: string;
  readonly epithet: string;
  readonly place: string;
  readonly level: number;
  readonly mini: boolean;
  readonly intro: BossIntro;
}

export const showBossLoading = (scene: Phaser.Scene, host: HTMLElement, options: BossLoadingOptions): (() => void) => {
  const theme = BOSS_THEMES[options.kind] ?? BOSS_THEMES['kethtar']!;
  const node = document.createElement('div');
  node.className = `boss-loading boss-loading-${options.kind}`;
  node.setAttribute('role', 'status');
  node.style.setProperty('--boss-glow', theme.glow);
  node.innerHTML = `
    <canvas class="boss-loading-art" aria-hidden="true"></canvas>
    <div class="boss-loading-text">
      <div class="boss-loading-tag"></div>
      <div class="boss-loading-name"></div>
      <div class="boss-loading-epithet"></div>
      <div class="boss-loading-track"><span></span></div>
      <div class="boss-loading-place"></div>
    </div>`;
  const text = (selector: string, value: string): void => {
    const target = node.querySelector(selector);
    if (target) target.textContent = value;
  };
  text('.boss-loading-tag', `${options.mini ? 'Mini bosas' : 'Bosas'} · ${options.level} lygis`);
  text('.boss-loading-name', options.name);
  text('.boss-loading-epithet', options.epithet);
  text('.boss-loading-place', options.place);
  host.append(node);

  const art = node.querySelector<HTMLCanvasElement>('.boss-loading-art');
  const bar = node.querySelector<HTMLSpanElement>('.boss-loading-track span');
  const context = art?.getContext('2d');
  const { frameWidth, frameHeight } = options.intro;
  const sheetKey = `${options.kind}-attack`;
  let request = 0;
  let closed = false;
  const reduced = document.body.classList.contains('reduced-motion')
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (art && context && scene.textures.exists(sheetKey)) {
    const sheet = scene.textures.get(sheetKey).getSourceImage() as CanvasImageSource;
    const frames = Array.from({ length: ANIMATED.has(options.kind) ? FRAME_COUNT : 1 }, (_, index) => {
      const [lit, litContext] = makeCanvas(frameWidth, frameHeight);
      litContext.drawImage(sheet, index * frameWidth, 0, frameWidth, frameHeight, 0, 0, frameWidth, frameHeight);
      return { lit, dark: silhouette(lit, frameWidth, frameHeight, '#050308'), rim: silhouette(lit, frameWidth, frameHeight, theme.glow) };
    });
    const first = frames[0]!;
    const bounds = contentBounds(first.lit);
    const viewWidth = host.clientWidth || window.innerWidth;
    const viewHeight = host.clientHeight || window.innerHeight;
    const pixel = Math.max(2, Math.floor(Math.min(viewWidth / (bounds.right - bounds.left + 20), viewHeight * 0.5 / (bounds.bottom - bounds.top))));
    const width = Math.ceil(viewWidth / pixel);
    const height = Math.ceil(viewHeight / pixel);
    art.width = width; art.height = height;
    context.imageSmoothingEnabled = false;
    const groundY = Math.round(height * 0.58);
    const layer = (key: string, color: string, tall: number): HTMLCanvasElement | null => {
      if (!scene.textures.exists(key)) return null;
      const source = scene.textures.get(key).getSourceImage() as HTMLImageElement;
      return silhouette(source, source.width * tall / source.height, tall, color);
    };
    const far = layer(theme.layers[0], theme.far, Math.round(groundY * 0.92));
    const near = layer(theme.layers[1], theme.near, Math.round(groundY * 1.05));
    const [backdrop, back] = makeCanvas(width, height);
    const bands = 14;
    for (let index = 0; index < bands; index += 1) {
      const share = index / (bands - 1);
      back.globalAlpha = 1;
      back.fillStyle = share < 0.5 ? theme.sky[0] : theme.sky[1];
      back.fillRect(0, Math.floor(groundY * index / bands), width, Math.ceil(groundY / bands) + 1);
      back.globalAlpha = share < 0.5 ? share * 2 : (share - 0.5) * 2;
      back.fillStyle = share < 0.5 ? theme.sky[1] : theme.sky[2];
      back.fillRect(0, Math.floor(groundY * index / bands), width, Math.ceil(groundY / bands) + 1);
    }
    back.globalAlpha = 1;
    const tile = (image: HTMLCanvasElement | null, offset: number, bottom: number): void => {
      if (!image) return;
      const start = -(((Math.round(offset) % image.width) + image.width) % image.width);
      for (let x = start; x < width; x += image.width) context.drawImage(image, x, bottom - image.height);
    };
    const centreX = Math.round(width / 2);
    const middle = (bounds.left + bounds.right) / 2;
    const tallness = bounds.bottom - bounds.top;

    const boss = (image: HTMLCanvasElement, x: number, y: number, scaleX = 1, scaleY = 1, alpha = 1): void => {
      context.save();
      context.globalAlpha = alpha;
      context.translate(Math.round(centreX + x), Math.round(groundY + 3 + y));
      context.scale(-scaleX, scaleY);
      context.drawImage(image, -Math.round(middle), -bounds.bottom);
      context.restore();
    };

    const particles = (t: number, count: number, front: boolean): void => {
      for (let index = 0; index < count; index += 1) {
        const seed = index + (front ? 100 : 0);
        const speed = 0.012 + noise(seed + 3) * 0.028;
        const fall = theme.particle === 'leaf' || theme.particle === 'petal' || theme.particle === 'dust';
        const travel = (noise(seed) * height + t * speed * (fall ? 1 : -1)) % height;
        const y = Math.round((travel + height) % height);
        const x = Math.round((noise(seed + 7) * width + Math.sin(t / 700 + seed) * 7 + t * 0.006 * (fall ? 1 : 0)) % width);
        context.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t / 260 + seed * 2));
        context.fillStyle = theme.particleColors[index % 2]!;
        const size = front ? 2 : 1;
        if (theme.particle === 'bubble') {
          context.fillRect(x, y - 1, size, 1); context.fillRect(x - 1, y, 1, size); context.fillRect(x + size, y, 1, size); context.fillRect(x, y + size, size, 1);
        } else if (theme.particle === 'shard') context.fillRect(x, y, 1, size + 2);
        else context.fillRect(x, y, size + (theme.particle === 'leaf' ? 1 : 0), size);
      }
      context.globalAlpha = 1;
    };

    const draw = (t: number): void => {
      const after = t - REVEAL_MS;
      const shown = after >= 0;
      const enter = easeOut(t / REVEAL_MS);
      const quake = shown && after < 320 ? Math.round((1 - after / 320) * 4 * (Math.floor(after / 34) % 2 === 0 ? 1 : -1)) : 0;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.globalAlpha = 1;
      context.drawImage(backdrop, 0, 0);
      const radius = tallness * (0.4 + 0.34 * enter) + (shown ? Math.sin(after / 240) * 1.5 : 0);
      context.fillStyle = theme.glow;
      for (const [grow, alpha] of [[1.5, 0.08], [1.25, 0.12], [1, 0.34]] as const) {
        context.globalAlpha = alpha * enter;
        context.beginPath();
        context.arc(centreX, groundY - tallness * 0.55, radius * grow, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      context.setTransform(1, 0, 0, 1, quake, Math.abs(quake) >> 1);
      tile(far, 40 + t * 0.004, groundY + 6);
      particles(t, 16, false);
      tile(near, 90 + t * 0.012, groundY + 14);
      context.fillStyle = theme.ground;
      context.fillRect(-6, groundY, width + 12, height - groundY + 6);
      context.fillStyle = theme.glow;
      context.globalAlpha = 0.5 * enter;
      context.fillRect(-6, groundY, width + 12, 1);
      context.globalAlpha = 0.12 * enter;
      for (let row = 0; row < 5; row += 1) {
        const span = tallness * (1.25 - row * 0.2);
        context.fillRect(Math.round(centreX - span / 2), groundY + 2 + row * 3, Math.round(span), 2);
      }
      context.globalAlpha = 1;

      const breath = Math.sin(t / 330);
      let x = 0; let y = 0; let scaleX = 1; let scaleY = 1 + breath * 0.012;
      const left = 1 - enter;
      if (!shown) {
        if (theme.entrance === 'step') { x = left * 46; y = -Math.abs(Math.sin(t / 95)) * 3 * left; }
        else if (theme.entrance === 'gallop') { x = left * width * 0.9; y = -Math.abs(Math.sin(t / 70)) * 6 * left; }
        else if (theme.entrance === 'erupt' || theme.entrance === 'rise') y = left * tallness * 1.05;
        else if (theme.entrance === 'drop') y = -left * (groundY + 20);
        else if (theme.entrance === 'float') { x = Math.sin(t / 260) * 8 * left; y = -10 - left * 26; }
        else if (theme.entrance === 'flare') { scaleX = 0.7 + enter * 0.3; scaleY = 0.55 + enter * 0.45; }
      } else {
        const hit = Math.max(0, 1 - after / 260);
        x = -hit * 9;
        if (theme.entrance === 'drop') { scaleY -= hit * 0.12; scaleX += hit * 0.09; }
        else if (theme.entrance === 'rise') { const swell = Math.max(0, Math.sin(after / 260)) * 0.05; scaleX += swell; scaleY += swell; }
        else if (theme.entrance === 'float') { x += Math.sin(after / 420) * 4; y = -8 + Math.sin(after / 300) * 4; }
        else scaleY += hit * 0.07;
      }
      const animated = frames.length > 1 && shown;
      const index = animated ? Math.min(frames.length - 1, Math.floor((after % 1150) / 115)) : 0;
      const frame = frames[index] ?? first;
      context.save();
      if (theme.entrance === 'erupt' || theme.entrance === 'rise') {
        context.beginPath(); context.rect(-6, 0, width + 12, groundY + 3); context.clip();
      }
      if (theme.ghosts) {
        for (const step of [3, 2, 1]) boss(frame.rim, x + step * (shown ? 5 + breath * 2 : 9), y - step, scaleX, scaleY, 0.1);
      }
      if (!shown) {
        const visible = theme.entrance === 'eyes' ? 0.35 + enter * 0.65 : 1;
        boss(frame.rim, x + 1, y - 1, scaleX, scaleY, 0.85 * enter * visible);
        boss(frame.dark, x, y, scaleX, scaleY, 1);
      } else {
        boss(frame.rim, x + 1, y - 1, scaleX, scaleY, 0.9);
        boss(frame.lit, x, y, scaleX, scaleY, 1);
        if (after < 170) boss(frame.rim, x, y, scaleX, scaleY, 1 - after / 170);
      }
      context.restore();
      if (theme.entrance === 'erupt' || theme.entrance === 'drop' || theme.entrance === 'step') {
        const burst = shown ? after : theme.entrance === 'erupt' ? t : -1;
        if (burst >= 0 && burst < 620) {
          for (let stone = 0; stone < 22; stone += 1) {
            const side = noise(stone + 40) * 2 - 1;
            const time = burst / 620;
            context.fillStyle = theme.particleColors[stone % 2]!;
            context.globalAlpha = 1 - time;
            context.fillRect(Math.round(centreX + side * (tallness * 0.35 + time * 46)), Math.round(groundY - Math.sin(time * Math.PI) * (12 + noise(stone) * 34)), 2, 2);
          }
          context.globalAlpha = 1;
        }
      }
      particles(t, 12, true);
      context.setTransform(1, 0, 0, 1, 0, 0);
      if (shown && after < 120) {
        context.globalAlpha = 0.75 * (1 - after / 120);
        context.fillStyle = theme.glow;
        context.fillRect(0, 0, width, height);
        context.globalAlpha = 1;
      }
    };

    const startedAt = performance.now();
    const tick = (): void => {
      if (closed) return;
      const elapsed = Math.max(0, performance.now() - startedAt);
      draw(reduced ? REVEAL_MS + 400 : elapsed);
      if (bar) bar.style.transform = `scaleX(${clamp01(elapsed / BOSS_INTRO_TIMING.fadeOutAtMs)})`;
      if (reduced || elapsed >= REVEAL_MS) node.classList.add('revealed');
      request = window.requestAnimationFrame(tick);
    };
    tick();
  } else node.classList.add('revealed');

  window.requestAnimationFrame(() => node.classList.add('on'));
  return () => {
    if (closed) return;
    node.classList.remove('on');
    window.setTimeout(() => {
      closed = true;
      window.cancelAnimationFrame(request);
      node.remove();
    }, BOSS_INTRO_TIMING.totalMs - BOSS_INTRO_TIMING.fadeOutAtMs);
  };
};
