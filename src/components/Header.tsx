'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { withBasePath } from '@/lib/base-path';

export default function Header() {
  const pathname = usePathname() || '/';
  const isAdmin = pathname.includes('/admin');

  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/90 backdrop-blur">
      <div className="page-wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" className="focus-ring flex items-center gap-3 rounded-lg" aria-label="ZEPETO Thumbnail Studio 홈">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink-950">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={withBasePath('/favicon.svg')} alt="" width={36} height={36} className="h-9 w-9" />
          </span>
          <span className="flex min-w-0 flex-col leading-none">
            <span className="whitespace-nowrap text-[13.5px] font-bold tracking-tight text-ink-950 sm:text-[15.5px]">
              ZEPETO Thumbnail Studio
            </span>
            <span className="mt-1 hidden text-[11px] font-medium tracking-tight text-ink-400 sm:block">
              월드 썸네일 크리에이터 도구
            </span>
          </span>
        </Link>

        <nav className="flex items-center gap-1.5">
          <Link
            href="/"
            className={`hidden whitespace-nowrap rounded-lg px-3 py-2 text-[13px] font-semibold transition sm:block ${
              isAdmin ? 'text-ink-400 hover:text-ink-900' : 'text-ink-900'
            }`}
          >
            스튜디오
          </Link>
          <Link
            href="/admin"
            className={`whitespace-nowrap rounded-lg px-2.5 py-2 text-[12.5px] font-semibold transition sm:px-3 sm:text-[13px] ${
              isAdmin ? 'bg-ink-950 text-white' : 'text-ink-500 hover:bg-ink-50 hover:text-ink-900'
            }`}
          >
            관리자
          </Link>
        </nav>
      </div>
    </header>
  );
}
