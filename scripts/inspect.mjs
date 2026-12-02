import { chromium } from 'playwright';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:3030';
const browser = await chromium.launch();

async function shoot(name, width, height, fn) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  await fn(page);
  console.log(name, 'errors:', errors.length ? errors : 'none');
  await context.close();
}

await shoot('home-desktop', 1280, 800, async (page) => {
  await page.screenshot({ path: '/workspace/downloads/zts-dev-home-desktop.png', fullPage: false });
});

await shoot('step1', 1280, 800, async (page) => {
  await page.getByTestId('start-button').click();
  await page.waitForTimeout(800);
  await page.getByTestId('world-name').fill('젤리 점프월드');
  await page.getByTestId('genre-jump').click();
  await page.getByTestId('world-desc').fill('무지개 젤리 발판을 건너 별사탕 깃발까지 도착하는 협동 점프월드.');
  await page.waitForTimeout(700);
  await page.screenshot({ path: '/workspace/downloads/zts-dev-step1-desktop.png', fullPage: false });
  await page.screenshot({ path: '/workspace/downloads/zts-dev-step1-full.png', fullPage: true });
});

await shoot('home-mobile', 390, 844, async (page) => {
  await page.screenshot({ path: '/workspace/downloads/zts-dev-home-mobile.png', fullPage: false });
});

await browser.close();
