import { chromium } from 'playwright';
import { readFileSync, readdirSync } from 'node:fs';
import { join, basename } from 'node:path';

const dir = new URL('../public/characters/', import.meta.url).pathname;
const files = readdirSync(dir).filter((f) => f.endsWith('.svg'));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 800, height: 1000 }, deviceScaleFactor: 1 });

for (const file of files) {
  const svg = readFileSync(join(dir, file), 'utf8');
  await page.setContent(
    `<!doctype html><html><head><style>html,body{margin:0;padding:0;background:transparent}svg{display:block}</style></head><body>${svg}</body></html>`,
    { waitUntil: 'load' },
  );
  const out = join(dir, `${basename(file, '.svg')}.png`);
  await page.screenshot({ path: out, omitBackground: true, clip: { x: 0, y: 0, width: 800, height: 1000 } });
  console.log('rendered', out);
}

await browser.close();
