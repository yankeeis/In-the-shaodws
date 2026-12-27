import Phaser from 'phaser';
import './style.css';
import { BossScene } from './scenes/boss-scene';
import { StepAScene } from './scenes/step-a-scene';
import { Zone1Scene } from './scenes/zone1-scene';
import { TitleScene, VillageScene } from './scenes/title-village';
import { initSound, toggleMute } from './audio/sound';
import { loadSettings, onSettingsChange } from './game/settings';
import { startCloudSave } from './game/cloud-save';
import { installErrorHandler, showLoading, showToast } from './ui/polish';
import { lt } from './locale/lt';

document.body.classList.add('game-body');
const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('Missing #app');
app.classList.add('game-app');

installErrorHandler();
initSound();
showLoading(0.05);

const syncMotionClass = (): void => {
  document.body.classList.toggle('reduced-motion', loadSettings().reducedMotion);
};
onSettingsChange(syncMotionClass);

window.addEventListener('keydown', (event) => {
  const target = event.target as HTMLElement | null;
  if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) return;
  if (event.key.toLowerCase() === 'm') {
    showToast(toggleMute() ? lt.settingsSoundOff : lt.settingsSoundOn);
  }
});

const start = (): void => {
  syncMotionClass();
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: app,
    backgroundColor: '#1e1c2c',
    pixelArt: true,
    ...(import.meta.env['VITE_EMBED'] ? { loader: { imageLoadType: 'HTMLImageElement' } } : {}),
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    scene: [TitleScene, StepAScene, VillageScene, Zone1Scene, BossScene],
    input: {
      activePointers: 4,
    },
  });
  if (import.meta.env.DEV) {
    void import('./ui/dev-panel').then((module) => module.installDevPanel(game));
  }
};

const fontsReady = document.fonts
  ? document.fonts.load('24px "Jersey 10"', 'ąčęėįšųūžĄČĘĖĮŠŲŪŽ').catch(() => undefined)
  : Promise.resolve();
void Promise.all([fontsReady, startCloudSave()]).then(start);

// PWA: offline shell + runtime asset cache. Production only, so the dev
// server is never served stale files. Requires HTTPS or localhost.
if (import.meta.env.PROD && !import.meta.env['VITE_EMBED'] && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .catch(() => undefined);
  });
}
