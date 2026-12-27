import './style.css';
import { lt } from './locale/lt';
import { imageByKey, locations, sheetByKey } from './assets/manifest';
import type { LocationDef } from './assets/manifest';

type StageSize = 'auto' | 'desktop' | 'phone';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('Missing #app');
app.innerHTML = `
  <header><h1>${lt.title} – ${lt.locations}</h1><nav><a href="/index.html">${lt.title}</a><a href="/sprites.html">${lt.sprites}</a></nav></header>
  <p class="note">${lt.heroNote}</p>
  <div class="note" id="controls">
    <button data-size="auto">${lt.auto}</button>
    <button data-size="desktop">${lt.desktop}</button>
    <button data-size="phone">${lt.phone}</button>
  </div>
  <main id="stages"></main>`;
const stagesRoot = document.querySelector<HTMLElement>('#stages');
if (!stagesRoot) throw new Error('Missing #stages');

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Failed to load ${src}`));
    image.src = encodeURI(src);
  });

interface Stage {
  readonly location: LocationDef;
  readonly wrap: HTMLDivElement;
  readonly canvas: HTMLCanvasElement;
  readonly layers: readonly { readonly image: HTMLImageElement; readonly width: number; readonly height: number; readonly parallax: number }[];
}

const hero = sheetByKey('assassin-idle');
const heroIdle = hero.animations[0];
if (!heroIdle) throw new Error('Missing hero idle');
let heroImage: HTMLImageElement | null = null;
let stageSize: StageSize = 'auto';
const stages: Stage[] = [];

const stageDims = (): { width: number; height: number } => {
  if (stageSize === 'desktop') return { width: 1440, height: 900 };
  if (stageSize === 'phone') return { width: 390, height: 844 };
  const width = Math.min(window.innerWidth - 24, 1440);
  return { width, height: Math.round(width * (window.innerWidth < 600 ? 1.6 : 0.62)) };
};

const layout = (): void => {
  const dims = stageDims();
  for (const stage of stages) {
    stage.canvas.width = dims.width;
    stage.canvas.height = dims.height;
    const displayWidth = Math.min(dims.width, window.innerWidth - 24);
    stage.wrap.style.width = `${displayWidth}px`;
    stage.wrap.style.height = `${Math.round((displayWidth * dims.height) / dims.width)}px`;
  }
  document.querySelectorAll<HTMLButtonElement>('#controls button').forEach((button) => {
    button.classList.toggle('active', button.dataset['size'] === stageSize);
  });
};

const drawStage = (stage: Stage, now: number): void => {
  const ctx = stage.canvas.getContext('2d');
  if (!ctx) return;
  const { width, height } = stage.canvas;
  ctx.imageSmoothingEnabled = false;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, stage.location.skyTop);
  sky.addColorStop(1, stage.location.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  const groundY = Math.round(height * 0.84);
  const maxLayerHeight = Math.max(...stage.layers.map((layer) => layer.height));
  const scale = (height * 0.68) / maxLayerHeight;
  for (const layer of stage.layers) {
    const tileWidth = Math.max(1, Math.round(layer.width * scale));
    const tileHeight = Math.max(1, Math.round(layer.height * scale));
    const offset = -Math.round(((now / 60) * layer.parallax) % tileWidth);
    for (let x = offset - tileWidth; x < width + tileWidth; x += tileWidth) {
      ctx.drawImage(layer.image, x, groundY - tileHeight, tileWidth, tileHeight);
    }
  }
  ctx.fillStyle = stage.location.ground;
  ctx.fillRect(0, groundY, width, height - groundY);
  ctx.fillStyle = 'rgba(232,180,92,0.55)';
  ctx.fillRect(0, groundY, width, 2);
  if (heroImage) {
    const heroScale = Math.max(2, Math.round(Math.min(width, height) / 110));
    const frame = Math.floor((now / 1000) * heroIdle.fps) % heroIdle.frames;
    const heroWidth = hero.frameWidth * heroScale;
    const heroHeight = hero.frameHeight * heroScale;
    ctx.drawImage(heroImage, frame * hero.frameWidth, 0, hero.frameWidth, hero.frameHeight, Math.round(width * 0.3), groundY - heroHeight, heroWidth, heroHeight);
  }
  ctx.fillStyle = 'rgba(11,7,20,0.72)';
  ctx.fillRect(12, 12, Math.min(width - 24, 430), 44);
  ctx.fillStyle = '#ece4f5';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(stage.location.titleLt, 24, 40);
  if (stage.location.placeholder) {
    ctx.fillStyle = '#ff9aa5';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(lt.placeholder, 24, 74);
  }
};

const build = async (): Promise<void> => {
  heroImage = await loadImage(hero.file);
  for (const location of locations) {
    const heading = document.createElement('h2');
    heading.textContent = location.titleLt;
    stagesRoot.append(heading);
    const outer = document.createElement('div');
    outer.className = 'stage-wrap';
    const wrap = document.createElement('div');
    wrap.className = 'stage';
    const canvas = document.createElement('canvas');
    wrap.append(canvas);
    outer.append(wrap);
    stagesRoot.append(outer);
    const layers = await Promise.all(
      location.layers.map(async (layer) => {
        const def = imageByKey(layer.imageKey);
        return { image: await loadImage(def.file), width: def.width, height: def.height, parallax: layer.parallax };
      }),
    );
    stages.push({ location, wrap, canvas, layers });
  }
  layout();
  const tick = (now: number): void => {
    for (const stage of stages) drawStage(stage, now);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

document.querySelectorAll<HTMLButtonElement>('#controls button').forEach((button) => {
  button.addEventListener('click', () => {
    const size = button.dataset['size'];
    if (size === 'auto' || size === 'desktop' || size === 'phone') {
      stageSize = size;
      layout();
    }
  });
});
window.addEventListener('resize', layout);
void build();
