# ZEPETO Thumbnail Studio

ZEPETO 월드 크리에이터를 위한 **월드 썸네일 제작 도구**입니다.
월드 정보·캐릭터·분위기·문구를 4단계로 입력하면, 서로 다른 구도의 1:1(1024×1024) 썸네일 3종을 만들어 PNG로 저장할 수 있습니다.

- 라이브: https://kimyeyoul-collab.github.io/Zepeto_sumnail/
- 관리자: `/admin` (데모 PIN `admin1234`)

## 주요 기능

- **4단계 스텝 입력** — 월드 정보/장르, 캐릭터(업로드·기본 캐릭터), 6가지 디자인 분위기, 문구와 위치
- **실시간 미리보기** — 입력하는 동안 시안 1 구도를 캔버스로 즉시 렌더
- **3종 시안 생성** — 캐릭터 중심 / 월드 중심 / 역동적 구도
- **크게 보기·PNG 다운로드·개별 재생성** — 1024×1024 `image/png`
- **관리자 페이지** — 기본 캐릭터·디자인 에셋 추가/삭제/활성화 토글 (localStorage 저장, 스튜디오 즉시 반영)
- **프롬프트 빌더** — 추후 OpenAI GPT Image API 연결용 프롬프트를 미리 생성·복사

## 구조

```
src/
  app/                 Next.js App Router (/, /admin)
  components/          스튜디오·관리자 UI
  lib/
    thumbnail-engine.ts  Canvas 2D 렌더링 엔진 (ThumbnailEngine 어댑터)
    prompt-builder.ts    GPT Image API 프롬프트 생성기
    styles.ts            6가지 무드 팔레트·타이포그래피
    store.ts             캐릭터·에셋 localStorage 저장소
public/characters/     기본 캐릭터 PNG 4종 (SVG 원본 포함)
scripts/               캐릭터 렌더·E2E 검증 스크립트
```

현재 이미지 생성은 브라우저 Canvas **스튜디오 프리뷰 엔진**이 담당합니다.
`ThumbnailEngine` 인터페이스를 그대로 구현하면 서버(OpenAI) 엔진으로 교체할 수 있습니다.

## 개발

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # 정적 export → out/
npm run verify     # Playwright E2E (정적 서버 필요)
```

## GitHub Pages 배포

```bash
GITHUB_PAGES=true GITHUB_REPO=Zepeto_sumnail npm run build
touch out/.nojekyll
# out/ 을 gh-pages 브랜치로 push
```

`next.config.mjs` 가 `basePath`/`assetPrefix` 를 `/Zepeto_sumnail` 로 자동 설정하고,
`withBasePath()` 헬퍼가 `public/` 정적 파일 경로를 보정합니다.
