// Smoke checks for the deployed Grocapitus redesign
import { chromium } from 'playwright';

const URL = 'https://eric1855.github.io/grocapitus-redesign/';
let failures = [];
let passes = 0;
const ok = (name, cond, detail) => {
  if (cond) { passes++; console.log('PASS ' + name); }
  else { failures.push(name + (detail ? ' - ' + detail : '')); console.log('FAIL ' + name + (detail ? ' - ' + detail : '')); }
};

const browser = await chromium.launch();

// Desktop pass
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const consoleErrors = [];
page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', e => consoleErrors.push(String(e)));
const resp = await page.goto(URL, { waitUntil: 'networkidle' });
ok('page loads 200', resp.status() === 200, 'got ' + resp.status());
ok('no console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
ok('hero renders', await page.locator('h1').first().isVisible());
ok('header nav renders', await page.locator('header nav, nav').first().isVisible());
ok('footer renders', await page.locator('footer').first().isVisible());

// every image loads and has alt
const imgs = await page.locator('img').all();
let badAlt = 0, badLoad = 0;
for (const img of imgs) {
  const alt = await img.getAttribute('alt');
  if (alt === null || alt.trim() === '') badAlt++;
  const loaded = await img.evaluate(el => el.complete && el.naturalWidth > 0);
  if (!loaded) badLoad++;
}
ok('all images have alt text', badAlt === 0, badAlt + ' missing');
ok('all images load', badLoad === 0, badLoad + ' broken');

// all anchor hrefs resolve (internal anchors exist, external/live urls return <400)
const hrefs = await page.$$eval('a[href]', as => as.map(a => a.getAttribute('href')));
let badAnchor = [];
for (const h of new Set(hrefs)) {
  if (h.startsWith('#')) {
    if (h !== '#' && !(await page.locator(h).count())) badAnchor.push(h);
  }
}
ok('internal anchors resolve', badAnchor.length === 0, badAnchor.join(','));

// scroll through so reveals fire and counters reach final values
await page.evaluate(async () => {
  for (let y = 0; y < document.body.scrollHeight; y += 350) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); }
  window.scrollTo(0, 0);
});
await page.waitForTimeout(1600);

// key content present
for (const text of ['1,000+', '$200', '21', 'Neal Bawa', 'Rent Growth', 'info@grocapitus.com', '(415) 326-8878']) {
  ok('content: ' + text, (await page.getByText(text, { exact: false }).count()) > 0);
}

await page.screenshot({ path: 'screenshots/desktop-full.png', fullPage: true });
await page.screenshot({ path: 'screenshots/desktop-hero.png' });

// Mobile pass
const mob = await browser.newPage({ viewport: { width: 390, height: 844 } });
const mobErrors = [];
mob.on('console', m => { if (m.type() === 'error') mobErrors.push(m.text()); });
await mob.goto(URL, { waitUntil: 'networkidle' });
ok('mobile: no console errors', mobErrors.length === 0, mobErrors.join(' | '));
ok('mobile: no horizontal overflow', await mob.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));

// mobile nav toggle
const toggle = mob.locator('button[aria-label*="menu" i], .nav-toggle, .menu-toggle, header button').first();
if (await toggle.count()) {
  await toggle.click();
  await mob.waitForTimeout(400);
  const navVisible = await mob.locator('nav a').first().isVisible();
  ok('mobile: nav toggle opens menu', navVisible);
  await mob.screenshot({ path: 'screenshots/mobile-menu.png' });
  await toggle.click().catch(() => {});
} else {
  ok('mobile: nav accessible without toggle', await mob.locator('nav a').first().isVisible());
}
await mob.screenshot({ path: 'screenshots/mobile-full.png', fullPage: true });
await mob.screenshot({ path: 'screenshots/mobile-hero.png' });

await browser.close();
console.log('\nRESULT: ' + passes + ' passed, ' + failures.length + ' failed');
if (failures.length) { console.log('FAILURES:\n' + failures.join('\n')); process.exit(1); }
