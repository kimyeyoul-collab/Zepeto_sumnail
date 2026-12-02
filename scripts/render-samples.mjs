import { chromium } from 'playwright';
import fs from 'node:fs';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:3030';
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();
await page.goto(BASE, { waitUntil: 'networkidle' });
await page.getByTestId('start-button').click();
await page.getByTestId('world-name').fill('젤리 점프월드');
await page.getByTestId('genre-jump').click();
await page.getByTestId('world-desc').fill('무지개 젤리 발판을 건너 별사탕 깃발까지 도착하는 협동 점프월드.');
await page.getByTestId('next-step').click();
await page.getByTestId('character-present').click();
await page.getByTestId('tab-preset').click();
await page.getByTestId('preset-char_momo').click();
await page.getByTestId('next-step').click();
await page.getByTestId('mood-silly').click();
await page.getByTestId('next-step').click();
await page.getByTestId('phrase').fill('달콤 젤리 점프');
await page.getByTestId('generate-button').click();
await page.waitForSelector('[data-testid="result-image-3"]', { timeout: 60000 });
await page.waitForTimeout(1200);
const srcs = await page.evaluate(() =>
  Array.from(document.querySelectorAll('[data-testid^="result-image-"]')).map((img) => img.getAttribute('src')),
);
srcs.forEach((src, i) => {
  fs.writeFileSync(`/workspace/downloads/zts-sample-${i + 1}.png`, Buffer.from(src.split(',')[1], 'base64'));
});

// 두 번째: 무드별 확인 (공주/미니멀/공포) - 프리뷰만 캡처
await page.getByRole('button', { name: '분위기', exact: true }).click();
for (const mood of ['princess', 'clean', 'scary', 'pretty']) {
  await page.getByTestId(`mood-${mood}`).click();
  await page.waitForTimeout(900);
  const preview = await page.getByTestId('live-preview').first().getAttribute('src');
  fs.writeFileSync(`/workspace/downloads/zts-mood-${mood}.png`, Buffer.from(preview.split(',')[1], 'base64'));
}
await browser.close();
console.log('saved samples');
