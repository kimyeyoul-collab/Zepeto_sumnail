'use client';

import { useEffect, useState } from 'react';
import { renderPreview } from '@/lib/thumbnail-engine';
import { DEFAULT_CHARACTERS } from '@/lib/store';
import type { WorldBrief } from '@/lib/types';
import { createEmptyBrief } from '@/lib/types';

function sample(
  worldName: string,
  genre: WorldBrief['genre'],
  mood: WorldBrief['mood'],
  phrase: string,
  characterId: string | null,
  textPosition: WorldBrief['textPosition'] = 'bottom',
): WorldBrief {
  const character = characterId ? DEFAULT_CHARACTERS.find((c) => c.id === characterId) : null;
  return {
    ...createEmptyBrief(),
    worldName,
    genre,
    mood,
    description: '샘플 월드',
    phrase,
    textPosition,
    characterMode: character ? 'present' : 'none',
    characterSource: 'preset',
    characterImage: character
      ? { src: character.image, name: character.name, width: 800, height: 1000 }
      : null,
    presetCharacterId: character?.id ?? null,
  };
}

const SAMPLES: { variant: 0 | 1 | 2; brief: WorldBrief }[] = [
  { variant: 0, brief: sample('젤리 점프', 'jump', 'cute', '젤리 점프', 'char_momo') },
  { variant: 2, brief: sample('별빛 무도회', 'roleplay', 'princess', '별빛 무도회', 'char_luna') },
  { variant: 1, brief: sample('한밤의 복도', 'horror', 'scary', '한밤의 복도', null) },
];

export default function SampleShowcase() {
  const [images, setImages] = useState<(string | null)[]>([null, null, null]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      for (let i = 0; i < SAMPLES.length; i += 1) {
        try {
          const url = await renderPreview(SAMPLES[i].brief, SAMPLES[i].variant);
          if (cancelled) return;
          setImages((prev) => {
            const next = [...prev];
            next[i] = url;
            return next;
          });
        } catch {
          // 샘플 렌더 실패는 조용히 무시합니다.
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="relative">
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        <div className="col-span-2 overflow-hidden rounded-2xl border border-ink-100 bg-ink-100 shadow-card">
          <div className="aspect-square w-full">
            {images[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={images[0]} alt="젤리 점프월드 썸네일 예시" className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full animate-pulse bg-gradient-to-br from-accent-50 to-ink-100" />
            )}
          </div>
        </div>
        {[1, 2].map((index) => (
          <div key={index} className="overflow-hidden rounded-2xl border border-ink-100 bg-ink-100 shadow-card">
            <div className="aspect-square w-full">
              {images[index] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={images[index] as string} alt="썸네일 예시" className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full animate-pulse bg-gradient-to-br from-ink-100 to-accent-50" />
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute -bottom-3 left-3 flex items-center gap-1.5 rounded-full border border-ink-100 bg-white px-2.5 py-1 text-[10.5px] font-semibold text-ink-500 shadow-sm">
        <span className="h-1.5 w-1.5 rounded-full bg-accent-500" />
        실제 엔진으로 만든 예시
      </div>
    </div>
  );
}
