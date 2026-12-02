export const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10MB

export interface FileValidation {
  ok: boolean;
  message?: string;
}

export function validateImageFile(file: File, maxBytes = MAX_FILE_BYTES): FileValidation {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return {
      ok: false,
      message: 'PNG, JPG, WEBP 파일만 올릴 수 있어요.',
    };
  }
  if (file.size > maxBytes) {
    return {
      ok: false,
      message: `파일 용량은 ${Math.round(maxBytes / 1024 / 1024)}MB 이하만 가능해요. (${(file.size / 1024 / 1024).toFixed(1)}MB)`,
    };
  }
  return { ok: true };
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('이미지를 불러오지 못했습니다.'));
    img.src = src;
  });
}

const imageCache = new Map<string, Promise<HTMLImageElement>>();
export function loadImageCached(src: string): Promise<HTMLImageElement> {
  if (!src) return Promise.reject(new Error('빈 이미지 경로'));
  const hit = imageCache.get(src);
  if (hit) return hit;
  const p = loadImage(src).catch((err) => {
    imageCache.delete(src);
    throw err;
  });
  imageCache.set(src, p);
  return p;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('파일을 읽지 못했습니다.'));
    reader.readAsDataURL(file);
  });
}

export interface NormalizeOptions {
  /** 긴 변 기준 최대 픽셀 */
  maxSize?: number;
  /** 투명도 유지가 중요한 캐릭터 이미지인지 */
  keepAlpha?: boolean;
}

/**
 * 업로드 이미지를 브라우저에서 다운스케일해 용량을 줄입니다.
 * (localStorage 보관, 캔버스 합성 속도 확보 목적)
 */
export async function fileToImageAsset(
  file: File,
  { maxSize = 1200, keepAlpha = true }: NormalizeOptions = {},
): Promise<{ src: string; width: number; height: number; name: string }> {
  const dataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(dataUrl);
  const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight));
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { src: dataUrl, width: img.naturalWidth, height: img.naturalHeight, name: file.name };
  }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, width, height);

  const hasAlpha = keepAlpha && /png|webp/.test(file.type);
  const src = hasAlpha
    ? canvas.toDataURL('image/png')
    : canvas.toDataURL('image/jpeg', 0.88);

  return { src, width, height, name: file.name };
}

/** 이미지 모서리 알파값으로 배경 투명 여부 판단 */
export function hasTransparentBackground(img: HTMLImageElement): boolean {
  const canvas = document.createElement('canvas');
  const size = Math.min(64, img.naturalWidth, img.naturalHeight);
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return false;
  try {
    ctx.drawImage(img, 0, 0, size, size);
    const corners: [number, number][] = [
      [1, 1],
      [size - 2, 1],
      [1, size - 2],
      [size - 2, size - 2],
    ];
    let transparent = 0;
    for (const [x, y] of corners) {
      const alpha = ctx.getImageData(x, y, 1, 1).data[3];
      if (alpha < 24) transparent += 1;
    }
    return transparent >= 2;
  } catch {
    return false;
  }
}
