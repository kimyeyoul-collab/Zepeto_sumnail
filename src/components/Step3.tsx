'use client';

import { MOODS, getMood } from '@/lib/styles';
import type { MoodId, WorldBrief } from '@/lib/types';
import { CheckIcon } from './ui';
import { StepHeading } from './Step1';

export default function Step3({
  brief,
  update,
}: {
  brief: WorldBrief;
  update: (patch: Partial<WorldBrief>) => void;
}) {
  const selected = brief.mood ? getMood(brief.mood) : null;

  return (
    <div className="space-y-6">
      <StepHeading
        index="03"
        title="디자인 분위기"
        description="6가지 무드 중 하나를 고르면 배경·조명·재질·구도·타이포그래피가 함께 바뀝니다."
      />

      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3" role="radiogroup" aria-label="디자인 분위기">
        {MOODS.map((mood) => {
          const isSelected = brief.mood === mood.id;
          return (
            <button
              key={mood.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => update({ mood: mood.id as MoodId })}
              data-testid={`mood-${mood.id}`}
              className={`focus-ring group relative overflow-hidden rounded-2xl border bg-white text-left transition ${
                isSelected
                  ? 'border-ink-900 ring-2 ring-ink-900'
                  : 'border-ink-200 hover:-translate-y-0.5 hover:border-ink-300 hover:shadow-card'
              }`}
            >
              <span className="block h-[86px] w-full md:h-[96px]" style={{ background: mood.swatch }}>
                <span className="flex h-full items-end justify-between p-2.5">
                  <span className="rounded-md bg-white/85 px-1.5 py-0.5 text-[10.5px] font-bold text-ink-900 backdrop-blur">
                    {String(mood.index).padStart(2, '0')}
                  </span>
                  {isSelected && (
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-ink-950 text-white">
                      <CheckIcon className="h-3 w-3" />
                    </span>
                  )}
                </span>
              </span>
              <span className="block px-3 pb-3 pt-2.5">
                <span className="block text-[13.5px] font-semibold text-ink-950">{mood.label}</span>
                <span className="mt-0.5 block text-[11px] leading-snug text-ink-400">{mood.tagline}</span>
              </span>
            </button>
          );
        })}
      </div>

      {selected ? (
        <div className="overflow-hidden rounded-2xl border border-ink-100 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 bg-ink-50/60 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-semibold text-ink-900">{selected.label}</span>
              <span className="text-[11.5px] text-ink-400">{selected.tagline}</span>
            </div>
            <span className="text-[11px] font-medium text-ink-400">선택한 무드가 3종 시안에 모두 반영돼요</span>
          </div>
          <div className="p-4">
            <p className="text-[12.5px] leading-relaxed text-ink-500">{selected.description}</p>
            <dl className="mt-3 grid gap-x-4 gap-y-2 sm:grid-cols-2">
              {[
                ['배경', selected.directions.background],
                ['조명', selected.directions.lighting],
                ['재질', selected.directions.material],
                ['구도', selected.directions.composition],
                ['타이포그래피', selected.directions.typography],
              ].map(([label, value]) => (
                <div key={label} className="flex gap-2 text-[12px]">
                  <dt className="w-[74px] shrink-0 font-semibold text-ink-700">{label}</dt>
                  <dd className="text-ink-500">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex items-center gap-2">
              <span className="help">팔레트</span>
              {selected.palette.bg.map((color) => (
                <span
                  key={color}
                  className="h-5 w-5 rounded-full border border-ink-100"
                  style={{ background: color }}
                  title={color}
                />
              ))}
              <span className="h-5 w-5 rounded-full border border-ink-100" style={{ background: selected.palette.accent }} />
              <span className="h-5 w-5 rounded-full border border-ink-100" style={{ background: selected.palette.glow }} />
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-ink-200 bg-white px-4 py-6 text-center text-[12.5px] text-ink-400">
          무드를 고르면 배경·조명·재질·구도·타이포 방향이 여기에 표시돼요.
        </div>
      )}
    </div>
  );
}
