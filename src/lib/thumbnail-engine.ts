import { ensureFonts, fontStack } from './fonts';
import { hasTransparentBackground, loadImageCached } from './images';
import { getMood, type MoodPreset } from './styles';
import type { DesignAsset, GenreId, TextPosition, WorldBrief } from './types';

export const THUMB_SIZE = 1024;

export type VariantIndex = 0 | 1 | 2;

export const VARIANT_META: {
  id: VariantIndex;
  title: string;
  caption: string;
}[] = [
  { id: 0, title: '캐릭터 중심', caption: '주인공을 정면에 크게, 얼굴과 표정 강조' },
  { id: 1, title: '월드 중심', caption: '월드 화면과 오브젝트를 넓게, 배경 서사 강조' },
  { id: 2, title: '역동적 구도', caption: '대각선 시점과 기울기로 속도감 있는 연출' },
];

export interface GeneratedVariant {
  variant: VariantIndex;
  title: string;
  caption: string;
  dataUrl: string;
  seed: number;
  createdAt: number;
}

export interface GenerateOptions {
  seedBase?: number;
  assets?: DesignAsset[];
  characterDescription?: string;
}

/**
 * 썸네일 생성 엔진 어댑터.
 * 지금은 브라우저 Canvas 프리뷰 엔진만 있고,
 * OpenAI GPT Image 서버 API 가 준비되면 같은 인터페이스로 교체합니다.
 */
export interface ThumbnailEngine {
  id: string;
  label: string;
  mode: 'preview' | 'server';
  generate(brief: WorldBrief, options?: GenerateOptions): Promise<GeneratedVariant[]>;
  regenerate(
    brief: WorldBrief,
    variant: VariantIndex,
    options?: GenerateOptions,
  ): Promise<GeneratedVariant>;
}

/* ------------------------------------------------------------------ utils */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Rng = () => number;
type Ctx = CanvasRenderingContext2D;

function canvas(size = THUMB_SIZE): HTMLCanvasElement {
  const el = document.createElement('canvas');
  el.width = size;
  el.height = size;
  return el;
}

function getCtx(target: HTMLCanvasElement): Ctx {
  const ctx = target.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D 를 사용할 수 없는 브라우저예요.');
  ctx.imageSmoothingQuality = 'high';
  return ctx;
}

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.max(0, Math.min(r, Math.min(w, h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fillRound(ctx: Ctx, x: number, y: number, w: number, h: number, r: number, style: string | CanvasGradient) {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = style;
  ctx.fill();
}

function drawCover(
  ctx: Ctx,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  focusX = 0.5,
  focusY = 0.5,
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const scale = Math.max(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = x - (dw - w) * focusX;
  const dy = y - (dh - h) * focusY;
  ctx.drawImage(img, dx, dy, dw, dh);
}

function withShadow(ctx: Ctx, color: string, blur: number, offsetY = 0, fn?: () => void) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetY = offsetY;
  fn?.();
  ctx.restore();
}

function sparkle(ctx: Ctx, x: number, y: number, r: number, color: string, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0);
  ctx.quadraticCurveTo(r * 0.16, r * 0.16, 0, r);
  ctx.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0);
  ctx.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function softCircle(ctx: Ctx, x: number, y: number, r: number, color: string, alpha: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

const RGBA_GLOW = (mood: MoodPreset) => rgba(mood.palette.glow, 0.22);
const RGBA_ACCENT = (mood: MoodPreset) => rgba(mood.palette.accent, 0.1);

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const value = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(value, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgba(hex: string, alpha: number) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

let grainPattern: CanvasPattern | null = null;
function getGrain(ctx: Ctx): CanvasPattern | null {
  if (grainPattern) return grainPattern;
  const noise = canvas(180);
  const nctx = noise.getContext('2d');
  if (!nctx) return null;
  const image = nctx.createImageData(180, 180);
  for (let i = 0; i < image.data.length; i += 4) {
    const v = Math.random() * 255;
    image.data[i] = v;
    image.data[i + 1] = v;
    image.data[i + 2] = v;
    image.data[i + 3] = 26;
  }
  nctx.putImageData(image, 0, 0);
  grainPattern = ctx.createPattern(noise, 'repeat');
  return grainPattern;
}

/* ------------------------------------------------------------- background */

function paintBackdrop(ctx: Ctx, mood: MoodPreset, rng: Rng, variant: VariantIndex) {
  const S = THUMB_SIZE;
  const base = ctx.createLinearGradient(0, 0, variant === 2 ? S : S * 0.35, S);
  base.addColorStop(0, mood.palette.bg[0]);
  base.addColorStop(0.56, mood.palette.bg[1]);
  base.addColorStop(1, mood.palette.bg[2]);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, S, S);

  softCircle(ctx, S * (0.22 + rng() * 0.1), S * 0.16, S * 0.62, mood.palette.glow, 0.85);
  softCircle(ctx, S * 0.84, S * 0.78, S * 0.55, mood.palette.accent, 0.22);

  if (variant === 2) {
    ctx.save();
    ctx.translate(S * 0.5, S * 0.5);
    ctx.rotate(-0.32);
    ctx.fillStyle = rgba(mood.palette.accent, 0.16);
    ctx.fillRect(-S, -S * 0.16, S * 2, S * 0.3);
    ctx.fillStyle = rgba(mood.palette.ink, 0.06);
    ctx.fillRect(-S, S * 0.2, S * 2, S * 0.12);
    ctx.restore();
  }

  if (mood.id === 'clean') {
    ctx.strokeStyle = rgba(mood.palette.ink, 0.05);
    ctx.lineWidth = 1;
    for (let i = 1; i < 8; i += 1) {
      ctx.beginPath();
      ctx.moveTo((S / 8) * i, 0);
      ctx.lineTo((S / 8) * i, S);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, (S / 8) * i);
      ctx.lineTo(S, (S / 8) * i);
      ctx.stroke();
    }
  }
}

function drawBokeh(ctx: Ctx, mood: MoodPreset, rng: Rng, count = 14) {
  for (let i = 0; i < count; i += 1) {
    const x = rng() * THUMB_SIZE;
    const y = rng() * THUMB_SIZE * 0.85;
    const r = 8 + rng() * 34;
    softCircle(ctx, x, y, r, mood.palette.glow, 0.28 + rng() * 0.3);
  }
}

function drawGrain(ctx: Ctx, alpha = 0.5) {
  const pattern = getGrain(ctx);
  if (!pattern) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, THUMB_SIZE, THUMB_SIZE);
  ctx.restore();
}

function drawVignette(ctx: Ctx, color: string, strength = 0.75) {
  const S = THUMB_SIZE;
  const g = ctx.createRadialGradient(S / 2, S / 2, S * 0.32, S / 2, S / 2, S * 0.76);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, color);
  ctx.save();
  ctx.globalAlpha = strength;
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  ctx.restore();
}

/* ------------------------------------------------------------- genre sets */

function platform(ctx: Ctx, x: number, y: number, w: number, h: number, mood: MoodPreset, alpha = 1) {
  const dark = mood.id === 'scary' || mood.id === 'clean';
  const body = dark ? rgba(mood.palette.ink, 0.86) : rgba(mood.palette.accent, 0.92);
  ctx.save();
  ctx.globalAlpha = alpha;
  withShadow(ctx, 'rgba(8, 12, 18, 0.22)', 26, 12, () => {
    fillRound(ctx, x, y, w, h, Math.min(22, h / 2), body);
  });
  fillRound(ctx, x + 5, y + 5, w - 10, h * 0.4, Math.min(14, h / 2.4), 'rgba(255,255,255,0.32)');
  ctx.restore();
}

function coin(ctx: Ctx, x: number, y: number, r: number) {
  const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  g.addColorStop(0, '#FFE79A');
  g.addColorStop(0.5, '#FFC94A');
  g.addColorStop(1, '#E39E23');
  ctx.save();
  ctx.shadowColor = 'rgba(226, 158, 35, 0.45)';
  ctx.shadowBlur = 22;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.62, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = Math.max(2, r * 0.12);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x - r * 0.28, y - r * 0.3, r * 0.18, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fill();
}

function tree(ctx: Ctx, x: number, baseY: number, h: number, color: string, rng: Rng) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = 'round';
  const branch = (bx: number, by: number, len: number, angle: number, width: number, depth: number) => {
    if (depth <= 0 || len < 8) return;
    const ex = bx + Math.cos(angle) * len;
    const ey = by + Math.sin(angle) * len;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    const spread = 0.32 + rng() * 0.2;
    branch(ex, ey, len * (0.62 + rng() * 0.12), angle - spread, width * 0.66, depth - 1);
    branch(ex, ey, len * (0.62 + rng() * 0.12), angle + spread, width * 0.66, depth - 1);
  };
  branch(x, baseY, h * 0.42, -Math.PI / 2, h * 0.09, 4);
  ctx.restore();
}

function drawGenreBackdrop(
  ctx: Ctx,
  brief: WorldBrief,
  mood: MoodPreset,
  rng: Rng,
  variant: VariantIndex,
) {
  const S = THUMB_SIZE;
  const genre: GenreId | null = brief.genre;

  if (genre === 'horror') {
    softCircle(ctx, S * 0.72, S * 0.24, 190, '#FFE9C9', 0.5);
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(S * 0.72, S * 0.24, 82, 0, Math.PI * 2);
    ctx.fillStyle = '#F4E6C8';
    ctx.fill();
    ctx.restore();
    tree(ctx, S * 0.1, S * 0.96, 720, rgba(mood.palette.ink, 0.55), rng);
    tree(ctx, S * 0.94, S * 1.0, 640, rgba(mood.palette.ink, 0.45), rng);
    for (let i = 0; i < 4; i += 1) {
      const y = S * (0.55 + i * 0.09);
      const g = ctx.createLinearGradient(0, y, 0, y + 90);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, 'rgba(220,220,230,0.10)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, y, S, 90);
    }
    return;
  }

  if (genre === 'roleplay') {
    // 창문
    ctx.save();
    ctx.globalAlpha = 0.5;
    fillRound(ctx, S * 0.62, S * 0.09, 320, 380, 26, rgba(mood.palette.bg[0], 0.5));
    fillRound(ctx, S * 0.62, S * 0.09, 320, 380, 26, 'rgba(255,255,255,0)');
    ctx.strokeStyle = rgba(mood.palette.ink, 0.35);
    ctx.lineWidth = 10;
    roundRect(ctx, S * 0.62, S * 0.09, 320, 380, 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(S * 0.62 + 160, S * 0.09);
    ctx.lineTo(S * 0.62 + 160, S * 0.09 + 380);
    ctx.moveTo(S * 0.62, S * 0.09 + 190);
    ctx.lineTo(S * 0.62 + 320, S * 0.09 + 190);
    ctx.stroke();
    ctx.restore();
    // 바닥
    const g = ctx.createLinearGradient(0, S * 0.78, 0, S);
    g.addColorStop(0, rgba(mood.palette.ink, 0.04));
    g.addColorStop(1, rgba(mood.palette.ink, 0.16));
    ctx.fillStyle = g;
    ctx.fillRect(0, S * 0.78, S, S * 0.22);
    return;
  }

  if (genre === 'jump') {
    const platforms = [
      { x: -40, y: 730, w: 360 },
      { x: 250, y: 610, w: 260 },
      { x: 640, y: 690, w: 430 },
      { x: 690, y: 470, w: 240 },
    ];
    platforms.forEach((p, i) => platform(ctx, p.x, p.y, p.w, 52, mood, 0.5 + i * 0.08));
    coin(ctx, 470, 520, 26);
    coin(ctx, 520, 470, 22);
    coin(ctx, 760, 620, 24);
    return;
  }

  // other
  ctx.save();
  ctx.strokeStyle = rgba(mood.palette.ink, 0.16);
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(S * (0.2 + i * 0.3), S * 0.3, 120 + i * 60, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHeroObject(ctx: Ctx, brief: WorldBrief, mood: MoodPreset, rng: Rng, x: number, cy: number, scale: number) {
  ctx.save();
  ctx.translate(x, cy);
  ctx.scale(scale, scale);

  if (brief.genre === 'horror') {
    // 으스스한 저택 실루엣
    ctx.fillStyle = rgba(mood.palette.ink, 0.9);
    ctx.beginPath();
    ctx.moveTo(-150, 160);
    ctx.lineTo(-150, -40);
    ctx.lineTo(-40, -140);
    ctx.lineTo(70, -40);
    ctx.lineTo(70, 160);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 210, 120, 0.85)';
    ctx.fillRect(-92, 26, 30, 40);
    ctx.fillRect(10, 26, 30, 40);
    ctx.fillStyle = rgba(mood.palette.accent, 0.9);
    ctx.fillRect(-40, 78, 40, 82);
    ctx.restore();
    return;
  }

  if (brief.genre === 'jump') {
    platform(ctx, -170, 40, 340, 60, mood, 1);
    coin(ctx, -40, -70, 42);
    coin(ctx, 60, -20, 30);
    // 깃발
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(110, 40);
    ctx.lineTo(110, -140);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(110, -140);
    ctx.lineTo(206, -112);
    ctx.lineTo(110, -84);
    ctx.closePath();
    ctx.fillStyle = rgba(mood.palette.accent, 0.95);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (brief.genre === 'roleplay') {
    fillRound(ctx, -180, -120, 360, 200, 40, 'rgba(255,255,255,0.94)');
    ctx.beginPath();
    ctx.moveTo(-60, 70);
    ctx.lineTo(-40, 140);
    ctx.lineTo(10, 70);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    ctx.fill();
    ctx.fillStyle = rgba(mood.palette.ink, 0.75);
    for (let i = 0; i < 3; i += 1) {
      fillRound(ctx, -130, -66 + i * 44, 190 + rng() * 50, 18, 9, rgba(mood.palette.ink, 0.35));
    }
    ctx.restore();
    return;
  }

  // other: 포털
  const g = ctx.createRadialGradient(0, 0, 20, 0, 0, 190);
  g.addColorStop(0, rgba(mood.palette.glow, 0.95));
  g.addColorStop(0.65, rgba(mood.palette.accent, 0.7));
  g.addColorStop(1, rgba(mood.palette.accent, 0));
  ctx.beginPath();
  ctx.arc(0, 0, 190, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 120, 0, Math.PI * 2);
  ctx.stroke();
  sparkle(ctx, 0, -150, 26, '#FFFFFF');
  ctx.restore();
}

/* ------------------------------------------------------------ screenshots */

async function drawCapturePanel(
  ctx: Ctx,
  src: string,
  rect: { x: number; y: number; w: number; h: number; rotation: number; radius?: number },
) {
  let img: HTMLImageElement;
  try {
    img = await loadImageCached(src);
  } catch {
    return;
  }
  const radius = rect.radius ?? 28;
  ctx.save();
  ctx.translate(rect.x + rect.w / 2, rect.y + rect.h / 2);
  ctx.rotate(rect.rotation);
  ctx.shadowColor = 'rgba(8, 12, 18, 0.42)';
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 26;
  fillRound(ctx, -rect.w / 2 - 10, -rect.h / 2 - 10, rect.w + 20, rect.h + 20, radius + 6, 'rgba(255,255,255,0.96)');
  ctx.shadowColor = 'transparent';
  ctx.save();
  roundRect(ctx, -rect.w / 2, -rect.h / 2, rect.w, rect.h, radius);
  ctx.clip();
  drawCover(ctx, img, -rect.w / 2, -rect.h / 2, rect.w, rect.h, 0.5, 0.45);
  const sheen = ctx.createLinearGradient(-rect.w / 2, -rect.h / 2, rect.w / 2, rect.h / 2);
  sheen.addColorStop(0, 'rgba(255,255,255,0.28)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.14)');
  ctx.fillStyle = sheen;
  ctx.fillRect(-rect.w / 2, -rect.h / 2, rect.w, rect.h);
  ctx.restore();
  roundRect(ctx, -rect.w / 2, -rect.h / 2, rect.w, rect.h, radius);
  ctx.strokeStyle = 'rgba(10,14,20,0.12)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

/* --------------------------------------------------------------- character */

const transparencyCache = new Map<string, boolean>();

async function isTransparent(src: string, img: HTMLImageElement): Promise<boolean> {
  const cached = transparencyCache.get(src);
  if (cached !== undefined) return cached;
  const value = hasTransparentBackground(img);
  transparencyCache.set(src, value);
  return value;
}

async function drawCharacter(
  ctx: Ctx,
  src: string,
  mood: MoodPreset,
  layout: { cx: number; bottom: number; height: number; rotation?: number; flip?: boolean; glow?: boolean },
) {
  let img: HTMLImageElement;
  try {
    img = await loadImageCached(src);
  } catch {
    return;
  }
  const transparent = await isTransparent(src, img);
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const ratio = iw / ih;
  const height = layout.height;
  const width = height * ratio;
  const rotation = layout.rotation ?? 0;
  const bottom = layout.bottom;

  ctx.save();
  ctx.translate(layout.cx, bottom - height / 2);
  if (layout.flip) ctx.scale(-1, 1);
  ctx.rotate(rotation);

  if (layout.glow !== false) {
    softCircle(ctx, 0, height * 0.16, height * 0.52, mood.palette.glow, 0.42);
    softCircle(ctx, 0, height * 0.4, height * 0.42, mood.palette.accent, 0.16);
  }

  if (transparent) {
    // 접지 그림자
    const groundY = height / 2 - height * 0.015;
    const shadow = ctx.createRadialGradient(0, groundY, 0, 0, groundY, width * 0.55);
    shadow.addColorStop(0, 'rgba(8,12,18,0.38)');
    shadow.addColorStop(1, 'rgba(8,12,18,0)');
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.ellipse(0, groundY, width * 0.52, height * 0.045, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = 'rgba(8, 12, 18, 0.3)';
    ctx.shadowBlur = 46;
    ctx.shadowOffsetY = 22;
    ctx.drawImage(img, -width / 2, -height / 2, width, height);
    ctx.shadowColor = 'transparent';

    // 림라이트: 캐릭터 실루엣에만 색을 입히기 위해 오프스크린 레이어를 사용합니다.
    const layerW = Math.max(2, Math.round(width));
    const layerH = Math.max(2, Math.round(height));
    const layer = canvas(Math.max(layerW, layerH));
    const layerCtx = layer.getContext('2d');
    if (layerCtx) {
      layerCtx.drawImage(img, 0, 0, layerW, layerH);
      layerCtx.globalCompositeOperation = 'source-in';
      const rim = layerCtx.createLinearGradient(0, 0, layerW, layerH);
      rim.addColorStop(0, RGBA_GLOW(mood));
      rim.addColorStop(0.35, 'rgba(255,255,255,0)');
      rim.addColorStop(1, RGBA_ACCENT(mood));
      layerCtx.fillStyle = rim;
      layerCtx.fillRect(0, 0, layerW, layerH);
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(layer, 0, 0, layerW, layerH, -width / 2, -height / 2, width, height);
      ctx.restore();
    }
  } else {
    // 배경이 있는 사진형 캐릭터는 폴라로이드 카드로 감쌉니다.
    const pad = Math.max(10, height * 0.025);
    const cardW = width;
    const cardH = height;
    ctx.save();
    ctx.shadowColor = 'rgba(8, 12, 18, 0.42)';
    ctx.shadowBlur = 60;
    ctx.shadowOffsetY = 24;
    fillRound(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 34, '#FFFFFF');
    ctx.restore();
    ctx.save();
    roundRect(ctx, -cardW / 2 + pad, -cardH / 2 + pad, cardW - pad * 2, cardH - pad * 2, 22);
    ctx.clip();
    drawCover(ctx, img, -cardW / 2 + pad, -cardH / 2 + pad, cardW - pad * 2, cardH - pad * 2);
    ctx.restore();
    ctx.strokeStyle = 'rgba(10,14,20,0.08)';
    ctx.lineWidth = 2;
    roundRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 34);
    ctx.stroke();
  }

  ctx.restore();
}

/* -------------------------------------------------------------------- text */

interface TextBlock {
  lines: string[];
  fontSize: number;
  lineHeight: number;
  width: number;
  height: number;
}

function layoutLines(ctx: Ctx, text: string, maxWidth: number): string[] {
  const paragraphs = text.replace(/\r/g, '').split('\n');
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    const words = paragraph.split(' ');
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
        continue;
      }
      if (current) {
        lines.push(current);
        current = '';
      }
      if (ctx.measureText(word).width <= maxWidth) {
        current = word;
        continue;
      }
      // 한 단어가 너무 길면 글자 단위로 나눕니다. (철자는 그대로 유지)
      let chunk = '';
      for (const ch of word) {
        if (chunk && ctx.measureText(chunk + ch).width > maxWidth) {
          lines.push(chunk);
          chunk = ch;
        } else {
          chunk += ch;
        }
      }
      current = chunk;
    }
    if (current) lines.push(current);
  }

  return lines.length ? lines : [text];
}

function buildTextBlock(
  ctx: Ctx,
  text: string,
  mood: MoodPreset,
  maxWidth: number,
  maxLines = 3,
): TextBlock {
  const typography = mood.typography;
  const safeWidth = maxWidth * 0.97;
  const startSize = mood.id === 'clean' ? 112 : 132;
  let fallback: TextBlock | null = null;

  for (let size = startSize; size >= 22; size -= 2) {
    ctx.font = `${typography.weight} ${size}px ${fontStack(typography.font)}`;
    const lines = layoutLines(ctx, text, safeWidth);
    const width = Math.max(...lines.map((line) => ctx.measureText(line).width), 0);
    const lineHeight = size * typography.lineHeight;
    const block: TextBlock = {
      lines,
      fontSize: size,
      lineHeight,
      width,
      height: lines.length * lineHeight,
    };
    if (!fallback) fallback = block;
    if (lines.length <= maxLines) {
      return block;
    }
  }

  return fallback as TextBlock;
}

function drawBurst(ctx: Ctx, cx: number, cy: number, rx: number, ry: number, color: string) {
  const spikes = 14;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i += 1) {
    const angle = (Math.PI * i) / spikes;
    const r = i % 2 === 0 ? 1 : 0.82;
    const x = Math.cos(angle) * rx * r;
    const y = Math.sin(angle) * ry * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawPhrase(
  ctx: Ctx,
  phrase: string,
  position: TextPosition,
  mood: MoodPreset,
  variant: VariantIndex,
) {
  const text = phrase.replace(/\r/g, '');
  if (!text.trim() || position === 'none') return;
  const S = THUMB_SIZE;
  const typography = mood.typography;
  const maxWidth = position === 'center' ? 840 : variant === 1 ? 800 : 900;
  const block = buildTextBlock(ctx, text, mood, maxWidth, position === 'center' ? 3 : 3);
  const isCenter = position === 'center';

  const blockCx = variant === 2 && isCenter ? 520 : S / 2;
  const blockCy = isCenter ? S * 0.5 : S - 74 - block.height / 2;

  // 가독성용 스크림
  ctx.save();
  if (isCenter) {
    const rx = Math.min(S * 0.52, block.width / 2 + 120);
    const ry = block.height / 2 + 90;
    const g = ctx.createRadialGradient(blockCx, blockCy, 10, blockCx, blockCy, Math.max(rx, ry));
    const base = mood.palette.scrim;
    g.addColorStop(0, base);
    g.addColorStop(0.58, base.replace(/[\d.]+\)$/, '0.28)'));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.save();
    ctx.globalAlpha = 0.62;
    ctx.beginPath();
    ctx.ellipse(blockCx, blockCy, rx * 1.2, ry * 1.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (mood.id !== 'clean' || variant === 1) {
    const g = ctx.createLinearGradient(0, S * 0.56, 0, S);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, mood.palette.scrim);
    ctx.fillStyle = g;
    ctx.fillRect(0, S * 0.56, S, S * 0.44);
  }
  ctx.restore();

  // 스타일별 텍스트 판
  const left = isCenter ? blockCx - block.width / 2 : S * 0.5 - block.width / 2;
  if (typography.plate === 'band') {
    const padX = 64;
    const padY = 44;
    ctx.save();
    ctx.globalAlpha = 0.92;
    fillRound(
      ctx,
      left - padX,
      blockCy - block.height / 2 - padY,
      block.width + padX * 2,
      block.height + padY * 2,
      8,
      typography.plateColor,
    );
    ctx.restore();
    ctx.fillStyle = rgba(mood.palette.accent, 0.9);
    ctx.fillRect(left - padX, blockCy + block.height / 2 + padY - 8, block.width + padX * 2, 8);
  }
  if (typography.plate === 'burst') {
    drawBurst(
      ctx,
      blockCx,
      blockCy,
      block.width / 2 + 70,
      block.height / 2 + 52,
      typography.plateColor,
    );
    drawBurst(
      ctx,
      blockCx,
      blockCy,
      block.width / 2 + 44,
      block.height / 2 + 32,
      'rgba(31,191,107,0.92)',
    );
  }

  ctx.save();
  ctx.textAlign = typography.align === 'left' ? 'left' : 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;
  try {
    (ctx as unknown as { letterSpacing: string }).letterSpacing = `${typography.tracking}px`;
  } catch {
    // letterSpacing 미지원 브라우저는 무시
  }

  const startY = blockCy - block.height / 2 + block.fontSize / 2;
  block.lines.forEach((line, index) => {
    const x = typography.align === 'left' ? left : blockCx;
    const y = startY + index * block.lineHeight;
    if (typography.stroke) {
      ctx.strokeStyle = typography.stroke;
      ctx.lineWidth = typography.strokeWidth;
      ctx.strokeText(line, x, y);
      ctx.lineWidth = typography.strokeWidth * 0.4;
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.strokeText(line, x, y);
    }
    if (typography.shadow) {
      ctx.shadowColor = typography.shadow;
      ctx.shadowBlur = 26;
      ctx.shadowOffsetY = 10;
    }
    ctx.fillStyle = typography.color;
    ctx.fillText(line, x, y);
    ctx.shadowColor = 'transparent';
  });

  if (mood.id === 'princess') {
    ctx.strokeStyle = rgba(mood.palette.accent, 0.9);
    ctx.lineWidth = 3;
    const y1 = blockCy - block.height / 2 - 34;
    const y2 = blockCy + block.height / 2 + 34;
    ctx.beginPath();
    ctx.moveTo(blockCx - block.width / 2 - 20, y1);
    ctx.lineTo(blockCx + block.width / 2 + 20, y1);
    ctx.moveTo(blockCx - block.width / 2 - 20, y2);
    ctx.lineTo(blockCx + block.width / 2 + 20, y2);
    ctx.stroke();
    sparkle(ctx, blockCx - block.width / 2 - 40, y1, 12, '#FFE9B0');
    sparkle(ctx, blockCx + block.width / 2 + 40, y2, 12, '#FFE9B0');
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ frames */

function drawFrame(ctx: Ctx, mood: MoodPreset) {
  const S = THUMB_SIZE;
  ctx.save();
  if (mood.id === 'princess') {
    ctx.strokeStyle = rgba(mood.palette.accent, 0.9);
    ctx.lineWidth = 6;
    ctx.strokeRect(26, 26, S - 52, S - 52);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 2;
    ctx.strokeRect(40, 40, S - 80, S - 80);
    // 코너 장식
    const corner = (x: number, y: number, sx: number, sy: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(sx, sy);
      ctx.strokeStyle = rgba(mood.palette.accent, 0.95);
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 90);
      ctx.quadraticCurveTo(0, 0, 90, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(34, 34, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };
    corner(54, 54, 1, 1);
    corner(S - 54, 54, -1, 1);
    corner(54, S - 54, 1, -1);
    corner(S - 54, S - 54, -1, -1);
  } else if (mood.id === 'clean') {
    ctx.strokeStyle = 'rgba(17,24,33,0.12)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, S - 48, S - 48);
  } else {
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, S - 36, S - 36);
  }
  ctx.restore();
}

function drawMoodDetails(ctx: Ctx, mood: MoodPreset, rng: Rng, variant: VariantIndex) {
  const S = THUMB_SIZE;
  if (mood.id === 'cute') {
    drawBokeh(ctx, mood, rng, 16);
    for (let i = 0; i < 4; i += 1) {
      sparkle(ctx, rng() * S, rng() * S * 0.8, 14 + rng() * 16, 'rgba(255,255,255,0.85)', rng() * Math.PI);
    }
  }
  if (mood.id === 'scary') {
    drawVignette(ctx, 'rgba(0,0,0,0.92)', 0.8);
    for (let i = 0; i < 3; i += 1) {
      const x = rng() * S;
      const g = ctx.createLinearGradient(x, 0, x + 30, 0);
      g.addColorStop(0, 'rgba(217,58,58,0)');
      g.addColorStop(0.5, 'rgba(217,58,58,0.22)');
      g.addColorStop(1, 'rgba(217,58,58,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 30, S);
    }
    drawGrain(ctx, 0.65);
  }
  if (mood.id === 'silly') {
    drawBokeh(ctx, mood, rng, 8);
    for (let i = 0; i < 5; i += 1) {
      const x = rng() * S;
      const y = rng() * S;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rng() * Math.PI);
      fillRound(ctx, -22, -8, 44, 16, 8, rgba(mood.palette.ink, 0.18));
      ctx.restore();
    }
  }
  if (mood.id === 'pretty') {
    drawBokeh(ctx, mood, rng, 12);
    const g = ctx.createLinearGradient(S * 0.1, 0, S * 0.9, S);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.45, 'rgba(255,236,205,0.35)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(S * 0.1, 0);
    ctx.lineTo(S * 0.28, 0);
    ctx.lineTo(S * 0.78, S);
    ctx.lineTo(S * 0.6, S);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    drawGrain(ctx, 0.35);
  }
  if (mood.id === 'princess') {
    drawBokeh(ctx, mood, rng, 18);
    for (let i = 0; i < 7; i += 1) {
      sparkle(ctx, rng() * S, rng() * S * 0.9, 10 + rng() * 18, 'rgba(255,240,200,0.9)', rng() * Math.PI);
    }
    softCircle(ctx, S * 0.5, S * 0.42, S * 0.5, mood.palette.glow, 0.4);
  }
  if (mood.id === 'clean') {
    ctx.fillStyle = rgba(mood.palette.accent, 0.9);
    ctx.fillRect(S - 120, 92, 54, 6);
  }
  void variant;
}

/* ----------------------------------------------------------- asset stickers */

async function drawAssetStickers(ctx: Ctx, assets: DesignAsset[], rng: Rng, variant: VariantIndex) {
  const usable = assets.filter(
    (a) => a.active && (a.category === 'decor' || a.category === 'prop') && a.image,
  );
  if (!usable.length) return;
  const picks = usable.slice(0, variant === 2 ? 3 : 2);
  const positions =
    variant === 2
      ? [
          { x: 120, y: 150 },
          { x: 890, y: 880 },
          { x: 140, y: 830 },
        ]
      : [
          { x: 120, y: 160 },
          { x: 900, y: 320 },
        ];
  for (let i = 0; i < picks.length; i += 1) {
    try {
      const img = await loadImageCached(picks[i].image);
      const size = 110 + rng() * 60;
      const pos = positions[i] ?? positions[0];
      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.rotate((rng() - 0.5) * 0.5);
      ctx.globalAlpha = 0.95;
      ctx.shadowColor = 'rgba(8,12,18,0.3)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 10;
      const ratio = (img.naturalWidth || img.width) / (img.naturalHeight || img.height);
      const w = size * ratio;
      ctx.drawImage(img, -w / 2, -size / 2, w, size);
      ctx.restore();
    } catch {
      // 에셋 로드 실패는 무시하고 계속 렌더링합니다.
    }
  }
}

/* ------------------------------------------------------------------ render */

async function renderVariant(
  brief: WorldBrief,
  variant: VariantIndex,
  seed: number,
  assets: DesignAsset[],
): Promise<string> {
  await ensureFonts();
  const rng = mulberry32(seed);
  const mood = getMood(brief.mood);
  const S = THUMB_SIZE;
  const el = canvas();
  const ctx = getCtx(el);
  const characterSrc =
    brief.characterMode === 'present' && brief.characterImage ? brief.characterImage.src : null;

  paintBackdrop(ctx, mood, rng, variant);

  const captureSrc = brief.capture?.src ?? null;
  const backgroundAsset = assets.find((a) => a.active && a.category === 'background' && a.image);

  if (variant === 1 && !captureSrc && backgroundAsset) {
    try {
      const img = await loadImageCached(backgroundAsset.image);
      drawCover(ctx, img, 0, 0, S, S);
      const wash = ctx.createLinearGradient(0, 0, 0, S);
      wash.addColorStop(0, rgba(mood.palette.ink, 0.15));
      wash.addColorStop(1, rgba(mood.palette.ink, 0.55));
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, S, S);
    } catch {
      // 무시
    }
  } else if (variant === 1 && captureSrc) {
    try {
      const img = await loadImageCached(captureSrc);
      drawCover(ctx, img, 0, 0, S, S, 0.5, 0.4);
      const tint = ctx.createLinearGradient(0, 0, 0, S);
      tint.addColorStop(0, rgba(mood.palette.ink, 0.1));
      tint.addColorStop(0.55, rgba(mood.palette.bg[2], 0.28));
      tint.addColorStop(1, rgba(mood.palette.ink, 0.62));
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, S, S);
    } catch {
      // 무시
    }
  }

  drawGenreBackdrop(ctx, brief, mood, rng, variant);

  if (variant === 0) {
    if (captureSrc) {
      await drawCapturePanel(ctx, captureSrc, { x: 606, y: 76, w: 340, h: 236, rotation: 0.07 });
    }
    if (characterSrc) {
      await drawCharacter(ctx, characterSrc, mood, {
        cx: captureSrc ? 498 : 512,
        bottom: 966,
        height: brief.textPosition === 'center' ? 660 : captureSrc ? 750 : 790,
        glow: true,
      });
    } else {
      drawHeroObject(ctx, brief, mood, rng, 512, 470, 1.5);
    }
  }

  if (variant === 1) {
    if (!captureSrc && !backgroundAsset) {
      // 절차적 월드 신
      const horizon = ctx.createLinearGradient(0, S * 0.62, 0, S);
      horizon.addColorStop(0, rgba(mood.palette.ink, 0.05));
      horizon.addColorStop(1, rgba(mood.palette.ink, 0.24));
      ctx.fillStyle = horizon;
      ctx.fillRect(0, S * 0.62, S, S * 0.38);
      for (let i = 0; i < 5; i += 1) {
        const w = 220 + rng() * 260;
        platform(ctx, -60 + i * 210, S * (0.72 - i * 0.04), w, 46, mood, 0.75);
      }
      drawHeroObject(ctx, brief, mood, rng, 500, 430, 1.2);
    }
    if (characterSrc) {
      await drawCharacter(ctx, characterSrc, mood, {
        cx: brief.textPosition === 'center' ? 780 : 792,
        bottom: brief.textPosition === 'center' ? 910 : 940,
        height: 560,
        rotation: -0.05,
        glow: true,
      });
    }
  }

  if (variant === 2) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 7; i += 1) {
      const y = 120 + i * 120 + rng() * 40;
      const g = ctx.createLinearGradient(0, y, S, y + 260);
      g.addColorStop(0, rgba(mood.palette.glow, 0.22));
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 10 + rng() * 14;
      ctx.beginPath();
      ctx.moveTo(-60, y + 300);
      ctx.lineTo(S + 60, y);
      ctx.stroke();
    }
    ctx.restore();
    if (captureSrc) {
      await drawCapturePanel(ctx, captureSrc, { x: 610, y: 60, w: 380, h: 268, rotation: -0.16 });
    }
    if (characterSrc) {
      await drawCharacter(ctx, characterSrc, mood, {
        cx: 726,
        bottom: 912,
        height: 590,
        rotation: -0.11,
        glow: true,
      });
    } else {
      drawHeroObject(ctx, brief, mood, rng, 640, 470, 1.3);
    }
  }

  drawMoodDetails(ctx, mood, rng, variant);
  await drawAssetStickers(ctx, assets, rng, variant);
  drawPhrase(ctx, brief.phrase, brief.textPosition, mood, variant);
  drawFrame(ctx, mood);

  return el.toDataURL('image/png');
}

/* ------------------------------------------------------------------ engine */

export const seedFrom = (input: string, salt = 0): number => {
  let hash = 2166136261 ^ salt;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

export class CanvasPreviewEngine implements ThumbnailEngine {
  id = 'studio-preview-canvas';
  label = '스튜디오 프리뷰 엔진 (Canvas 2D)';
  mode = 'preview' as const;

  async generate(brief: WorldBrief, options: GenerateOptions = {}): Promise<GeneratedVariant[]> {
    const base =
      options.seedBase ?? seedFrom(`${brief.worldName}|${brief.genre}|${brief.mood}|${brief.phrase}`);
    const results: GeneratedVariant[] = [];
    const now = Date.now();
    for (const meta of VARIANT_META) {
      const seed = (base + meta.id * 7919) >>> 0;
      const dataUrl = await renderVariant(brief, meta.id, seed, options.assets ?? []);
      results.push({
        variant: meta.id,
        title: meta.title,
        caption: meta.caption,
        dataUrl,
        seed,
        createdAt: now,
      });
    }
    return results;
  }

  async regenerate(
    brief: WorldBrief,
    variant: VariantIndex,
    options: GenerateOptions = {},
  ): Promise<GeneratedVariant> {
    const meta = VARIANT_META[variant];
    const seed = (Date.now() ^ ((Math.random() * 0xffff) | 0)) >>> 0;
    const dataUrl = await renderVariant(brief, variant, seed, options.assets ?? []);
    return {
      variant: meta.id,
      title: meta.title,
      caption: meta.caption,
      dataUrl,
      seed,
      createdAt: Date.now(),
    };
  }
}

export const engine: ThumbnailEngine = new CanvasPreviewEngine();

/** 결과 카드/모달에서 쓰는 즉시 렌더 (프리뷰용) */
export const renderPreview = (
  brief: WorldBrief,
  variant: VariantIndex = 0,
  assets: DesignAsset[] = [],
) => renderVariant(brief, variant, seedFrom(`${brief.worldName}|${brief.mood}|${variant}`, 11), assets);

export function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function safeFileName(input: string) {
  const base = (input || 'zepeto-world').trim().replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '-');
  return base.slice(0, 40) || 'zepeto-world';
}
