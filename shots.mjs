// Capture per-section screenshots (fullPage capture blanks out on very tall
// pages in headless Chromium, so we shoot each section at viewport size)
import { chromium } from 'playwright';
const URL = process.argv[2] || 'https://eric1855.github.io/grocapitus-redesign/';
const browser = await chromium.launch();

const desk = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await desk.goto(URL, { waitUntil: 'networkidle' });
await desk.evaluate(async () => {
  for (let y = 0; y < document.body.scrollHeight; y += 350) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); }
  window.scrollTo(0, 0);
});
await desk.waitForTimeout(1200);
await desk.screenshot({ path: 'screenshots/desktop-hero.png' });
for (const id of ['stats', 'approach', 'markets', 'process', 'portfolio', 'team', 'testimonials', 'contact']) {
  await desk.evaluate(s => document.getElementById(s)?.scrollIntoView({ block: 'start' }), id);
  await desk.waitForTimeout(800);
  await desk.screenshot({ path: `screenshots/desktop-${id}.png` });
}

const mob = await browser.newPage({ viewport: { width: 390, height: 844 } });
await mob.goto(URL, { waitUntil: 'networkidle' });
await mob.waitForTimeout(800);
await mob.screenshot({ path: 'screenshots/mobile-hero.png' });
const toggle = mob.locator('button[aria-label*="menu" i], .nav-toggle, .menu-toggle, header button').first();
if (await toggle.count()) {
  await toggle.click();
  await mob.waitForTimeout(500);
  await mob.screenshot({ path: 'screenshots/mobile-menu.png' });
  await toggle.click().catch(() => {});
}
for (const id of ['portfolio', 'team', 'contact']) {
  await mob.evaluate(s => document.getElementById(s)?.scrollIntoView({ block: 'start' }), id);
  await mob.waitForTimeout(800);
  await mob.screenshot({ path: `screenshots/mobile-${id}.png` });
}
await browser.close();
console.log('captured');
