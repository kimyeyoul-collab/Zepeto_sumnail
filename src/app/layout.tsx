import type { Metadata, Viewport } from 'next';
import './globals.css';
import { withBasePath } from '@/lib/base-path';

export const metadata: Metadata = {
  title: 'ZEPETO Thumbnail Studio',
  description:
    '월드 이름과 캐릭터만 넣으면 1024×1024 ZEPETO 월드 썸네일 3종을 바로 만들 수 있는 크리에이터 도구.',
  applicationName: 'ZEPETO Thumbnail Studio',
  icons: { icon: withBasePath('/favicon.svg') },
  openGraph: {
    title: 'ZEPETO Thumbnail Studio',
    description: '4단계 입력으로 월드 썸네일 3종을 만드는 스튜디오.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Jua&family=Black+Han+Sans&family=Gowun+Dodum&family=Gaegu:wght@400;700&family=Gowun+Batang:wght@400;700&family=Song+Myung&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#F6F7F9] font-sans antialiased">{children}</body>
    </html>
  );
}
