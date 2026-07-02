// Capture desktop and mobile screenshots with reveals and counters settled
import { chromium } from 'playwright';
const URL = process.argv[2] || 'https://eric1855.github.io/grocapitus-redesign/';
const browser = await chromium.launch();
const scrollThrough = async (page) => {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 350) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1600);
};
const desk = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await desk.goto(URL, { waitUntil: 'networkidle' });
await scrollThrough(desk);
await desk.screenshot({ path: 'screenshots/desktop-full.png', fullPage: true });
await desk.screenshot({ path: 'screenshots/desktop-hero.png' });
const mob = await browser.newPage({ viewport: { width: 390, height: 844 } });
await mob.goto(URL, { waitUntil: 'networkidle' });
await scrollThrough(mob);
await mob.screenshot({ path: 'screenshots/mobile-full.png', fullPage: true });
await mob.screenshot({ path: 'screenshots/mobile-hero.png' });
await browser.close();
console.log('screenshots captured');
