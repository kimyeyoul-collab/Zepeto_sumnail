/**
 * GitHub Pages 처럼 하위 경로(`/Zepeto_sumnail`)에 배포될 때
 * `public/` 아래 정적 파일 경로가 깨지지 않도록 붙여 주는 헬퍼.
 *
 * next/image 는 unoptimized + basePath 로 자동 처리되지만,
 * `<img src>` / canvas 로 불러오는 이미지 / 다운로드 링크는 직접 붙여야 합니다.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

export function withBasePath(path: string): string {
  if (!path) return BASE_PATH || '/';
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:') || path.startsWith('blob:')) {
    return path;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${BASE_PATH}${normalized}`;
}

/** pathname 이 basePath 아래에 있는지 판별 (관리자 링크 활성 상태 등) */
export function stripBasePath(pathname: string): string {
  if (BASE_PATH && pathname.startsWith(BASE_PATH)) {
    return pathname.slice(BASE_PATH.length) || '/';
  }
  return pathname;
}
