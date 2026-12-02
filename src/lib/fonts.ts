/**
 * 캔버스 타이포그래피용 웹폰트 준비.
 * Google Fonts 를 <link> 로 불러오고, canvas 에 그리기 전에 실제 로드 완료를 기다립니다.
 */
export const THUMBNAIL_FONT_FAMILIES = [
  'Jua',
  'Black Han Sans',
  'Gowun Dodum',
  'Gaegu',
  'Gowun Batang',
  'Song Myung',
];

let fontPromise: Promise<void> | null = null;

export function ensureFonts(): Promise<void> {
  if (typeof document === 'undefined') return Promise.resolve();
  if (fontPromise) return fontPromise;

  fontPromise = (async () => {
    if (!('fonts' in document)) return;
    const loads: Promise<unknown>[] = [];
    for (const family of THUMBNAIL_FONT_FAMILIES) {
      loads.push(document.fonts.load(`400 64px "${family}"`, '가나다월드').catch(() => null));
      loads.push(document.fonts.load(`700 64px "${family}"`, '가나다월드').catch(() => null));
    }
    await Promise.all(loads);
    // 폰트 로드 실패 시에도 렌더링은 계속 진행합니다.
  })();

  return fontPromise;
}

export function fontStack(family: string): string {
  return `"${family}", "Apple SD Gothic Neo", "Noto Sans CJK KR", "Malgun Gothic", sans-serif`;
}
