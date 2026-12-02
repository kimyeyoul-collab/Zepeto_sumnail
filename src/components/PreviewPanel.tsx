'use client';

import { useEffect, useState } from 'react';
import type { DesignAsset, WorldBrief } from '@/lib/types';
import { renderPreview } from '@/lib/thumbnail-engine';
import { GENRES } from '@/lib/types';
import { getMood } from '@/lib/styles';
import { Badge, SparkIcon } from './ui';

export default function PreviewPanel({
  brief,
  assets,
  className = '',
}: {
  brief: WorldBrief;
  assets: DesignAsset[];
  className?: string;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const ready = Boolean(brief.worldName.trim() && brief.genre && brief.mood);
  const genre = GENRES.find((g) => g.id === brief.genre);
  const mood = brief.mood ? getMood(brief.mood) : null;

  useEffect(() => {
    let cancelled = false;
    if (!ready) {
      setPreview(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const url = await renderPreview(brief, 0, assets);
        if (cancelled) return;
        setPreview(url);
        setFailed(false);
      } catch {
        if (!cancelled) setFailed(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 380);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brief, assets, ready]);

  return (
    <div className={`rounded-3xl border border-ink-100 bg-white p-4 shadow-card ${className}`}>
      <div className="mb-3 flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-ink-800">
          <SparkIcon className="h-3.5 w-3.5 text-accent-600" />
          실시간 미리보기
        </p>
        <Badge>시안 1 · 1024²</Badge>
      </div>

      <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-ink-100 bg-ink-50">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt="썸네일 미리보기"
            className={`h-full w-full object-cover transition-opacity duration-300 ${loading ? 'opacity-70' : 'opacity-100'}`}
            data-testid="live-preview"
          />
        ) : (
          <div className="checker flex h-full w-full flex-col items-center justify-center gap-2 px-6 text-center">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-ink-300 shadow-sm">
              <SparkIcon className="h-4 w-4" />
            </span>
            <p className="text-[12px] font-semibold text-ink-500">
              {ready ? '미리보기를 만드는 중…' : '월드 정보를 입력하면 여기에 미리보기가 나와요'}
            </p>
            <p className="text-[11px] text-ink-400">장르와 분위기까지 고르면 완성도가 올라갑니다</p>
          </div>
        )}
        {loading && preview && (
          <span className="absolute right-2 top-2 rounded-full bg-ink-950/80 px-2 py-0.5 text-[10px] font-semibold text-white">
            갱신 중
          </span>
        )}
        {failed && (
          <span className="absolute bottom-2 left-2 rounded-md bg-white/90 px-2 py-1 text-[10.5px] font-medium text-red-600">
            미리보기를 만들지 못했어요
          </span>
        )}
      </div>

      <div className="mt-3 min-h-[54px]">
        <p className="truncate text-[13.5px] font-bold tracking-tight text-ink-900">
          {brief.worldName || '월드 이름을 입력하세요'}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {genre && <Badge>{genre.label.split(' / ')[0]}</Badge>}
          {mood && <Badge tone="accent">{mood.label}</Badge>}
          {brief.characterMode === 'present' ? <Badge>캐릭터 포함</Badge> : <Badge>캐릭터 없음</Badge>}
          {brief.phrase && brief.textPosition !== 'none' && <Badge>“{brief.phrase}”</Badge>}
        </div>
      </div>
      <p className="mt-2 border-t border-ink-100 pt-2.5 text-[10.5px] leading-relaxed text-ink-400">
        생성하면 서로 다른 구도의 1024×1024 시안 3종을 만듭니다.
      </p>
    </div>
  );
}
