import type Phaser from 'phaser';
import { lt } from '../locale/lt';

// Loading bar, asset-failure notice and a fatal-error panel. All DOM so they
// work even if Phaser itself fails to start.

let loadingNode: HTMLDivElement | null = null;
let loadingBar: HTMLDivElement | null = null;
let loadingText: HTMLDivElement | null = null;

const ensureLoading = (): void => {
  if (loadingNode) return;
  loadingNode = document.createElement('div');
  loadingNode.className = 'loading-overlay';
  loadingNode.innerHTML = `
    <div class="loading-card hud-panel">
      <div class="loading-title">${lt.title}</div>
      <div class="loading-track"><div class="loading-fill"></div></div>
      <div class="loading-text">${lt.loading}</div>
    </div>`;
  document.body.append(loadingNode);
  loadingBar = loadingNode.querySelector('.loading-fill');
  loadingText = loadingNode.querySelector('.loading-text');
};

export const showLoading = (fraction: number, label?: string): void => {
  ensureLoading();
  if (!loadingNode) return;
  loadingNode.classList.remove('hidden');
  const boot = document.querySelector<HTMLDivElement>('#boot-loading .boot-fill');
  if (boot && fraction > 0.7) {
    boot.style.animation = 'none';
    boot.style.width = `${Math.round(Math.min(1, fraction) * 100)}%`;
  }
  if (loadingBar) loadingBar.style.width = `${Math.round(Math.min(1, Math.max(0, fraction)) * 100)}%`;
  if (loadingText && label) loadingText.textContent = label;
};

export const hideLoading = (): void => {
  loadingNode?.classList.add('hidden');
  document.querySelector('#boot-loading')?.remove();
};

let toastNode: HTMLDivElement | null = null;
let toastTimer = 0;
export const showToast = (message: string): void => {
  if (!toastNode) {
    toastNode = document.createElement('div');
    toastNode.className = 'global-toast hud-panel';
    document.body.append(toastNode);
  }
  toastNode.textContent = message;
  toastNode.classList.add('visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastNode?.classList.remove('visible'), 4200);
};

/** Wire a Phaser scene loader to the DOM loading bar; report failed files. */
export const trackSceneLoading = (scene: Phaser.Scene): void => {
  let failed = 0;
  const onProgress = (value: number): void => {
    const total = scene.load.totalToLoad;
    const done = Math.round(value * total);
    showLoading(value, total > 0 ? lt.loadingAssets(done, total) : lt.loading);
  };
  const onFileError = (): void => { failed += 1; };
  const onComplete = (): void => {
    scene.load.off('progress', onProgress);
    scene.load.off('loaderror', onFileError);
    scene.load.off('complete', onComplete);
    hideLoading();
    if (failed > 0) showToast(lt.loadFailedSome(failed));
  };
  scene.load.on('progress', onProgress);
  scene.load.on('loaderror', onFileError);
  scene.load.on('complete', onComplete);
  if (scene.load.totalToLoad > 0) showLoading(0);
};

let errorShown = false;
export const showFatalError = (detail?: unknown): void => {
  // Always log the real error so it can be found and fixed; the panel also
  // shows it small, so a screenshot from the phone carries the cause.
  console.error('[In the Shadows] fatal error:', detail);
  if (errorShown) return;
  errorShown = true;
  hideLoading();
  const message = detail instanceof Error ? `${detail.name}: ${detail.message}` : String(detail ?? '');
  const root = document.createElement('div');
  root.className = 'error-overlay';
  root.innerHTML = `
    <div class="error-card hud-panel">
      <div class="error-title">${lt.errorTitle}</div>
      <p class="error-text">${lt.errorText}</p>
      <p class="error-detail"></p>
      <button type="button" class="small-button primary error-reload">${lt.errorReload}</button>
    </div>`;
  const detailNode = root.querySelector('.error-detail');
  if (detailNode) detailNode.textContent = message;
  document.body.append(root);
  root.querySelector('.error-reload')?.addEventListener('click', () => window.location.reload());
};

export const installErrorHandler = (): void => {
  window.addEventListener('error', (event) => {
    // Ignore resource-load errors (img/script tags); asset failures are
    // reported by the Phaser loader instead.
    if (event.target && event.target !== window) return;
    showFatalError(event.error ?? event.message);
  }, true);
  window.addEventListener('unhandledrejection', (event) => showFatalError(event.reason));
};
