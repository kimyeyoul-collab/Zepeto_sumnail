import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:3030';
const OUT = process.env.OUT_DIR || '/workspace/downloads';
const ADMIN_PIN = process.env.ADMIN_PIN || 'admin1234';
const PREFIX = process.env.SHOT_PREFIX || 'zepeto-studio';

fs.mkdirSync(OUT, { recursive: true });

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ` — ${detail}` : ''}`);
}

function pngSize(buffer) {
  if (buffer.length < 24 || buffer.toString('ascii', 1, 4) !== 'PNG') return null;
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

const jumpCapture = await (async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const dataUrl = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    const sky = ctx.createLinearGradient(0, 0, 0, 640);
    sky.addColorStop(0, '#9BE7FF');
    sky.addColorStop(0.6, '#D8F7FF');
    sky.addColorStop(1, '#FFE9C7');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 900, 640);
    for (let i = 0; i < 5; i += 1) {
      const x = 40 + i * 170;
      const y = 380 - (i % 3) * 60;
      ctx.fillStyle = '#37B98A';
      ctx.beginPath();
      ctx.roundRect(x, y, 150, 34, 14);
      ctx.fill();
      ctx.fillStyle = '#7FE3B8';
      ctx.beginPath();
      ctx.roundRect(x + 6, y - 8, 138, 18, 9);
      ctx.fill();
    }
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.arc(120 + i * 130, 250 - (i % 3) * 40, 16, 0, Math.PI * 2);
      ctx.fillStyle = '#FFD75E';
      ctx.fill();
      ctx.strokeStyle = '#E8A600';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText('JUMP', 40, 80);
    return canvas.toDataURL('image/png');
  });
  await browser.close();
  return Buffer.from(dataUrl.split(',')[1], 'base64');
})();

const characterBuffer = fs.readFileSync(path.resolve('public/characters/momo.png'));

const browser = await chromium.launch();

async function openPage(context, url = BASE) {
  const page = await context.newPage();
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('requestfailed', (req) => {
    if (req.url().startsWith(BASE)) errors.push(`requestfailed: ${req.url()}`);
  });
  await page.goto(url, { waitUntil: 'networkidle' });
  return { page, errors };
}

try {
  /* ----------------------------------------------------------- desktop flow */
  const desktop = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    acceptDownloads: true,
  });
  const { page, errors } = await openPage(desktop);

  await page.waitForTimeout(1200);
  check('메인 타이틀 노출', (await page.locator('h1').innerText()).includes('월드 썸네일'));
  await page.screenshot({ path: path.join(OUT, `${PREFIX}-home-desktop.png`) });

  await page.getByTestId('start-button').click();
  await page.getByTestId('world-name').waitFor({ state: 'visible' });

  await page.getByTestId('world-name').fill('젤리 점프월드');
  await page.getByTestId('genre-jump').click();
  await page.getByTestId('world-desc').fill('무지개 젤리 발판을 건너 별사탕 깃발까지 도착하는 협동 점프월드.');
  await page.getByPlaceholder('예) 무지개 발판').fill('무지개 발판, 중간 체크포인트');
  await page.getByPlaceholder('예) 별사탕 깃발').fill('별사탕 깃발');

  // 잘못된 파일 형식 검증
  await page.locator('[data-testid="capture-upload"] input[type=file]').setInputFiles({
    name: 'note.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('not an image'),
  });
  await page.waitForTimeout(200);
  check(
    '이미지 형식 검증 메시지',
    await page.getByText('PNG, JPG, WEBP 파일만 올릴 수 있어요.').first().isVisible(),
  );

  await page.locator('[data-testid="capture-upload"] input[type=file]').setInputFiles({
    name: 'jump-world.png',
    mimeType: 'image/png',
    buffer: jumpCapture,
  });
  await page.getByText('업로드 완료').first().waitFor({ state: 'visible' });
  check('점프월드 캡처 업로드', await page.getByText('jump-world.png').isVisible());

  await page.getByTestId('next-step').click();
  await page.getByTestId('character-present').waitFor({ state: 'visible' });
  check('Step 2 진입', await page.getByText('캐릭터 설정').first().isVisible());

  await page.getByTestId('character-present').click();
  await page.getByTestId('tab-preset').click();
  await page.getByTestId('preset-char_momo').click();
  await page.getByTestId('next-step').click();

  await page.getByTestId('mood-silly').waitFor({ state: 'visible' });
  await page.getByTestId('mood-silly').click();
  await page.waitForTimeout(1200);
  await page.setViewportSize({ width: 1280, height: 1100 });
  await page.evaluate(() => {
    const el = document.querySelector('#studio');
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72 });
  });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, `${PREFIX}-step-desktop.png`) });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(300);
  await page.getByTestId('next-step').click();

  await page.getByTestId('phrase').fill('달콤 젤리 점프');
  await page.getByTestId('position-bottom').click();
  await page.waitForTimeout(900);
  check('Step 4 문구 입력', (await page.getByTestId('phrase').inputValue()) === '달콤 젤리 점프');

  await page.getByTestId('generate-button').click();
  await page.waitForSelector('[data-testid="result-image-3"]', { timeout: 60000 });
  await page.waitForFunction(() => {
    const imgs = Array.from(document.querySelectorAll('[data-testid^="result-image-"]'));
    return (
      imgs.length === 3 &&
      imgs.every((img) => img.complete && img.naturalWidth === 1024 && img.naturalHeight === 1024)
    );
  }, { timeout: 60000 });
  check('3종 시안 1024×1024 렌더', true);

  const articleCount = await page.locator('article[data-testid^="result-"]').count();
  check('결과 카드 3개', articleCount === 3, `${articleCount}개`);

  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, `${PREFIX}-result-desktop.png`) });

  // 원본 PNG 저장
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByTestId('download-1').click(),
  ]);
  const savedPath = path.join(OUT, `${PREFIX}-verify-download.png`);
  await download.saveAs(savedPath);
  const size = pngSize(fs.readFileSync(savedPath));
  check(
    'PNG 다운로드 1024×1024',
    size?.width === 1024 && size?.height === 1024,
    `${size?.width}×${size?.height}, ${(fs.statSync(savedPath).size / 1024).toFixed(0)}KB`,
  );
  check('다운로드 파일명 규칙', /젤리-점프월드-1\.png/.test(download.suggestedFilename()), download.suggestedFilename());

  // 크게 보기 모달
  await page.getByTestId('result-2').getByRole('button', { name: '크게 보기', exact: true }).click();
  await page.getByTestId('modal-image').waitFor({ state: 'visible' });
  const modalSrc = await page.getByTestId('modal-image').getAttribute('src');
  check('크게 보기 모달', Boolean(modalSrc?.startsWith('data:image/png')));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  check('모달 ESC 닫기', (await page.getByTestId('modal-image').count()) === 0);

  // 개별 재생성
  const beforeSrc = await page.getByTestId('result-image-2').getAttribute('src');
  await page.getByTestId('regenerate-2').click();
  await page.waitForTimeout(2500);
  await page.waitForFunction(
    (prev) => document.querySelector('[data-testid="result-image-2"]')?.getAttribute('src') !== prev,
    beforeSrc,
    { timeout: 30000 },
  );
  const afterSrc = await page.getByTestId('result-image-2').getAttribute('src');
  check('시안 2 개별 재생성', Boolean(afterSrc) && afterSrc !== beforeSrc);

  // 프롬프트 모달
  await page.getByRole('button', { name: 'GPT Image 프롬프트 보기' }).click();
  await page.getByText('gpt-image-1 · 1024×1024').waitFor({ state: 'visible' });
  const promptText = await page.locator('pre').innerText();
  check(
    'GPT Image 프롬프트 생성',
    promptText.includes('달콤 젤리 점프') && promptText.includes('젤리 점프월드') && promptText.includes('PRESERVE'),
  );
  await page.keyboard.press('Escape');

  check('데스크톱 콘솔 에러 없음', errors.length === 0, errors.slice(0, 3).join(' | '));

  /* ------------------------------------------------------------ mobile flow */
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    acceptDownloads: true,
    isMobile: true,
    hasTouch: true,
  });
  const m = await openPage(mobile);
  const mp = m.page;
  await mp.waitForTimeout(1200);
  await mp.screenshot({ path: path.join(OUT, `${PREFIX}-home-mobile.png`) });

  await mp.getByTestId('start-button').click();
  await mp.getByTestId('world-name').fill('별빛 무도회');
  await mp.getByTestId('genre-roleplay').click();
  await mp.getByTestId('world-desc').fill('고양이 귀 손님들이 모이는 자정의 무도회 역할극 월드.');
  await mp.getByTestId('next-step').click();

  await mp.getByTestId('character-present').waitFor({ state: 'visible' });
  check('상황극 장르 → 캐릭터 필수 고정', await mp.getByTestId('character-none').isDisabled());
  await mp.getByTestId('character-present').click();
  await mp.getByTestId('tab-preset').click();
  await mp.getByTestId('preset-char_luna').click();
  await mp.getByTestId('next-step').click();

  await mp.getByTestId('mood-princess').click();
  await mp.getByTestId('next-step').click();
  await mp.getByTestId('phrase').fill('별빛 무도회');
  await mp.getByTestId('position-center').click();
  mp.once('dialog', (dialog) => dialog.accept());
  await mp.waitForTimeout(300);
  check('중앙 배치 경고', await mp.getByTestId('center-warning').isVisible());

  await mp.getByTestId('generate-button').click();
  await mp.waitForSelector('[data-testid="result-image-3"]', { timeout: 60000 });
  await mp.waitForTimeout(1500);
  await mp.evaluate(() => window.scrollBy(0, 340));
  await mp.waitForTimeout(500);
  await mp.screenshot({ path: path.join(OUT, `${PREFIX}-result-mobile.png`) });
  check('모바일 결과 3종', (await mp.locator('article[data-testid^="result-"]').count()) === 3);

  const [mDownload] = await Promise.all([
    mp.waitForEvent('download'),
    mp.getByTestId('download-3').click(),
  ]);
  const mPath = path.join(OUT, `${PREFIX}-verify-mobile.png`);
  await mDownload.saveAs(mPath);
  const mSize = pngSize(fs.readFileSync(mPath));
  check('모바일 PNG 다운로드 1024×1024', mSize?.width === 1024 && mSize?.height === 1024, `${mSize?.width}×${mSize?.height}`);
  check('모바일 콘솔 에러 없음', m.errors.length === 0, m.errors.slice(0, 3).join(' | '));

  /* ------------------------------------------------------------- admin flow */
  const admin = await openPage(desktop, `${BASE}/admin/`);
  const ap = admin.page;
  await ap.getByTestId('admin-pin').waitFor({ state: 'visible' });
  check('관리자 로그인 화면', await ap.getByText('데모 PIN: admin1234').isVisible());
  await ap.screenshot({ path: path.join(OUT, `${PREFIX}-admin-login.png`) });

  await ap.getByTestId('admin-pin').fill('wrong-pin');
  await ap.getByTestId('admin-login').click();
  check('잘못된 PIN 거부', await ap.getByText('PIN이 맞지 않아요. 다시 확인해 주세요.').isVisible());

  await ap.getByTestId('admin-pin').fill(ADMIN_PIN);
  await ap.getByTestId('admin-login').click();
  await ap.getByText('캐릭터·에셋 관리').waitFor({ state: 'visible' });
  check('관리자 로그인 성공', true);
  check('기본 캐릭터 4종', (await ap.locator('[data-testid^="admin-char-delete-"]').count()) === 4);
  await ap.waitForTimeout(300);
  await ap.screenshot({ path: path.join(OUT, `${PREFIX}-admin.png`) });

  // 캐릭터 추가
  await ap.getByTestId('admin-char-name').fill('테스트 캐릭터');
  await ap.getByPlaceholder('예) 민트 후드의 장난꾸러기').fill('검증용으로 추가한 캐릭터');
  await ap.locator('[data-testid="admin-char-upload"] input[type=file]').setInputFiles({
    name: 'test-character.png',
    mimeType: 'image/png',
    buffer: characterBuffer,
  });
  await ap.getByText('업로드 완료').first().waitFor({ state: 'visible' });
  await ap.getByTestId('admin-char-add').click();
  await ap.getByText('테스트 캐릭터').first().waitFor({ state: 'visible' });
  check('관리자 캐릭터 추가', (await ap.getByText('테스트 캐릭터').count()) >= 1);

  const stored = await ap.evaluate(() => JSON.parse(window.localStorage.getItem('zts.characters.v1') || '[]'));
  check('localStorage 캐릭터 저장', stored.some((c) => c.name === '테스트 캐릭터'));

  // 비활성 토글
  const testToggle = ap.getByRole('switch', { name: '테스트 캐릭터 활성화' }).first();
  await testToggle.click();
  const storedAfterToggle = await ap.evaluate(() =>
    JSON.parse(window.localStorage.getItem('zts.characters.v1') || '[]').find((c) => c.name === '테스트 캐릭터'),
  );
  check('캐릭터 활성/비활성 토글', storedAfterToggle?.active === false);
  await testToggle.click();

  // 에셋 추가
  await ap.getByTestId('admin-tab-assets').click();
  await ap.getByTestId('admin-asset-name').fill('검증 스티커');
  await ap.getByTestId('asset-category-decor').click();
  await ap.locator('[data-testid="admin-asset-upload"] input[type=file]').setInputFiles({
    name: 'asset.png',
    mimeType: 'image/png',
    buffer: characterBuffer,
  });
  await ap.getByText('업로드 완료').first().waitFor({ state: 'visible' });
  await ap.getByTestId('admin-asset-add').click();
  await ap.getByText('검증 스티커').first().waitFor({ state: 'visible' });
  const storedAssets = await ap.evaluate(() => JSON.parse(window.localStorage.getItem('zts.assets.v1') || '[]'));
  check('관리자 에셋 추가', storedAssets.some((a) => a.name === '검증 스티커' && a.category === 'decor'));
  await ap.getByRole('switch', { name: '검증 스티커 활성화' }).first().click();
  const assetsAfterToggle = await ap.evaluate(() => JSON.parse(window.localStorage.getItem('zts.assets.v1') || '[]'));
  check('에셋 활성/비활성 토글', assetsAfterToggle.find((a) => a.name === '검증 스티커')?.active === false);

  // 스튜디오 반영 확인
  const reflect = await openPage(desktop);
  const rp = reflect.page;
  await rp.getByTestId('start-button').click();
  await rp.getByTestId('world-name').fill('반영 확인');
  await rp.getByTestId('genre-other').click();
  await rp.getByTestId('world-desc').fill('관리자 캐릭터 반영 확인용 월드');
  await rp.getByTestId('next-step').click();
  await rp.getByTestId('character-present').click();
  await rp.getByTestId('tab-preset').click();
  await rp.waitForTimeout(400);
  const hasTestCharacter = (await rp.getByText('테스트 캐릭터').count()) > 0;
  check('스튜디오 Step 2 즉시 반영', hasTestCharacter);
  check('반영 확인 콘솔 에러 없음', reflect.errors.length === 0, reflect.errors.slice(0, 2).join(' | '));

  // 정리: 테스트 데이터 삭제
  await ap.getByTestId('admin-tab-characters').click();
  const deleteButton = ap.locator('button[aria-label="테스트 캐릭터 삭제"]').first();
  if (await deleteButton.count()) {
    await deleteButton.click();
    await ap.locator('button:has-text("삭제")').last().click();
    await ap.waitForTimeout(300);
  }
  await ap.getByTestId('admin-tab-assets').click();
  const assetDelete = ap.locator('button[aria-label="검증 스티커 삭제"]').first();
  if (await assetDelete.count()) {
    await assetDelete.click();
    await ap.waitForTimeout(200);
  }
  check('관리자 콘솔 에러 없음', admin.errors.length === 0, admin.errors.slice(0, 3).join(' | '));

  await browser.close();
} catch (error) {
  console.error('VERIFY ERROR:', error);
  check('검증 스크립트 완주', false, error instanceof Error ? error.message : String(error));
  await browser.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
fs.writeFileSync(path.join(OUT, `${PREFIX}-verify-results.json`), JSON.stringify(checks, null, 2));
process.exit(failed.length ? 1 : 0);
