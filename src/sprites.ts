import './style.css';
import { lt } from './locale/lt';
import { frameSequences, sheets } from './assets/manifest';

interface AnimCard {
  readonly canvas: HTMLCanvasElement;
  readonly images: readonly HTMLImageElement[];
  readonly frameWidth: number;
  readonly frameHeight: number;
  readonly row: number;
  readonly frames: number;
  readonly fps: number;
  readonly scale: number;
}

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('Missing #app');
app.innerHTML = `<header><h1>${lt.title} – ${lt.sprites}</h1><nav><a href="/index.html">${lt.title}</a><a href="/locations.html">${lt.locations}</a></nav></header><main class="grid" id="grid"></main>`;
const grid = document.querySelector<HTMLElement>('#grid');
if (!grid) throw new Error('Missing #grid');

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Failed to load ${src}`));
    image.src = encodeURI(src);
  });

const cards: AnimCard[] = [];

const addCard = async (
  title: string,
  animName: string,
  frameWidth: number,
  frameHeight: number,
  frames: number,
  fps: number,
  placeholder: boolean,
  row: number,
  sources: readonly string[],
): Promise<void> => {
  const scale = Math.max(1, Math.min(6, Math.floor(168 / frameWidth), Math.floor(150 / frameHeight)));
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = `<div class="meta"><strong>${title} / ${animName}</strong><br>${lt.size}: ${frameWidth}×${frameHeight} · ${frames} ${lt.frames} · ${fps} fps<br><span class="badge ${placeholder ? 'badge-ph' : 'badge-real'}">${placeholder ? lt.placeholder : lt.real}</span></div>`;
  const canvas = document.createElement('canvas');
  canvas.width = frameWidth * scale;
  canvas.height = frameHeight * scale;
  card.prepend(canvas);
  grid.append(card);
  const images = await Promise.all(sources.map(loadImage));
  cards.push({ canvas, images, frameWidth, frameHeight, row, frames, fps, scale });
};

const build = async (): Promise<void> => {
  for (const sheet of sheets) {
    for (const animation of sheet.animations) {
      await addCard(sheet.title, animation.name, sheet.frameWidth, sheet.frameHeight, animation.frames, animation.fps, sheet.placeholder, animation.row, [sheet.file]);
    }
  }
  for (const sequence of frameSequences) {
    for (const animation of sequence.animations) {
      await addCard(sequence.title, animation.name, sequence.frameWidth, sequence.frameHeight, animation.files.length, animation.fps, sequence.placeholder, 0, animation.files);
    }
  }
};

const draw = (now: number): void => {
  for (const card of cards) {
    const ctx = card.canvas.getContext('2d');
    if (!ctx) continue;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, card.canvas.width, card.canvas.height);
    const frame = Math.floor((now / 1000) * card.fps) % card.frames;
    if (card.images.length === 1) {
      const image = card.images[0];
      if (image) ctx.drawImage(image, frame * card.frameWidth, card.row * card.frameHeight, card.frameWidth, card.frameHeight, 0, 0, card.canvas.width, card.canvas.height);
    } else {
      const image = card.images[frame];
      if (image) ctx.drawImage(image, 0, 0, card.canvas.width, card.canvas.height);
    }
  }
  requestAnimationFrame(draw);
};

void build().then(() => requestAnimationFrame(draw));
