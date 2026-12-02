import { chromium } from 'playwright';
const BASE = process.env.BASE_URL || 'http://127.0.0.1:3031/Zepeto_sumnail';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
page.on('pageerror', (e) => errors.push(e.message));
page.on('requestfailed', (r) => errors.push('requestfailed ' + r.url()));
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
await page.waitForTimeout(2500);
console.log('h1:', (await page.locator('h1').innerText()).replace(/\n/g, ' / '));
console.log(
  'images:',
  await page.evaluate(() =>
    Array.from(document.querySelectorAll('img')).map((i) => ({
      src: i.getAttribute('src')?.slice(0, 70),
      w: i.naturalWidth,
    })),
  ),
);
console.log('errors:', errors);
await page.screenshot({ path: '/workspace/downloads/zts-basepath-home.png' });
await browser.close();
