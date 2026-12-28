import { launch } from '../play/lib.mjs';

const browser = await launch();
const page = await browser.newPage({ viewport: { width: 390, height: 720 }, hasTouch: true });
const bad = [];
page.on('pageerror', (error) => bad.push(error.message));
page.on('response', (response) => { if (response.status() >= 400 && !response.url().endsWith('favicon.ico')) bad.push(response.url()); });
await page.addInitScript(() => localStorage.setItem('in-the-shadows-settings-v1', '{"seenIntro":true}'));
await page.goto(`http://localhost:${process.argv[2]}/`);
await page.locator('.btn-play').click({ timeout: 60000 });
await page.waitForSelector('.sa-action .item-icon, .sa-action svg', { timeout: 60000 });
await page.waitForTimeout(2500);
await page.screenshot({ path: process.argv[3] ?? 'smoke.png' });
console.log(bad.length ? bad : 'SMOKE OK');
await browser.close();
