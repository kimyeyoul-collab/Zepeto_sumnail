/**
 * GitHub Pages 정적 배포와 Vercel(추후 서버 API 확장) 양쪽을 지원하는 설정.
 *
 * - 기본 로컬/일반 배포: basePath 없음
 * - GitHub Pages: GITHUB_PAGES=true 로 빌드하면 `/<repo>`(기본 Zepeto_sumnail)가
 *   basePath/assetPrefix 로 자동 적용됩니다.
 * - 그 외 경로는 NEXT_PUBLIC_BASE_PATH 로 직접 지정할 수 있습니다.
 */
const isGithubPages = process.env.GITHUB_PAGES === 'true';
const repo = process.env.GITHUB_REPO || 'Zepeto_sumnail';
const basePath =
  process.env.NEXT_PUBLIC_BASE_PATH ?? (isGithubPages ? `/${repo}` : '');

const nextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath,
  assetPrefix: basePath || undefined,
  images: { unoptimized: true },
  reactStrictMode: true,
  env: {
    // 클라이언트 번들에서도 동일한 basePath 를 알 수 있게 노출합니다.
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

export default nextConfig;
