'use client';

import { GENRES, type TextPosition, type WorldBrief } from '@/lib/types';
import { getMood } from '@/lib/styles';
import { Badge } from './ui';
import { StepHeading } from './Step1';

const POSITIONS: { id: TextPosition; code: string; label: string; hint: string }[] = [
  { id: 'bottom', code: 'A', label: '하단 중앙', hint: '가장 안정적이고 잘 읽혀요' },
  { id: 'center', code: 'B', label: '중앙', hint: '강한 임팩트, 피사체를 가릴 수 있어요' },
  { id: 'none', code: 'C', label: '문구 없음', hint: '이미지에만 집중합니다' },
];

function PositionDiagram({ position }: { position: TextPosition }) {
  return (
    <span className="relative block h-[58px] w-[58px] shrink-0 overflow-hidden rounded-lg border border-ink-200 bg-ink-50">
      <span className="absolute left-1/2 top-[13px] h-[26px] w-[20px] -translate-x-1/2 rounded-[45%] bg-ink-200" />
      <span className="absolute bottom-[6px] left-1/2 h-[12px] w-[26px] -translate-x-1/2 rounded-t-[8px] bg-ink-200/80" />
      {position === 'bottom' && (
        <span className="absolute bottom-[5px] left-1/2 h-[6px] w-[36px] -translate-x-1/2 rounded-sm bg-ink-950" />
      )}
      {position === 'center' && (
        <span className="absolute left-1/2 top-1/2 h-[6px] w-[38px] -translate-x-1/2 -translate-y-1/2 rounded-sm bg-ink-950" />
      )}
      {position === 'none' && (
        <span className="absolute inset-0 grid place-items-center text-[9px] font-semibold text-ink-300">TEXT OFF</span>
      )}
    </span>
  );
}

export default function Step4({
  brief,
  update,
}: {
  brief: WorldBrief;
  update: (patch: Partial<WorldBrief>) => void;
}) {
  const genre = GENRES.find((g) => g.id === brief.genre);
  const mood = brief.mood ? getMood(brief.mood) : null;
  const characterLabel =
    brief.characterMode === 'present'
      ? brief.characterImage?.name || '캐릭터'
      : '캐릭터 없음';

  return (
    <div className="space-y-7">
      <StepHeading
        index="04"
        title="썸네일 문구와 위치"
        description="문구는 선택 사항이에요. 입력한 철자와 띄어쓰기는 바꾸지 않고 그대로 합성합니다."
      />

      <div>
        <div className="mb-2 flex items-baseline justify-between">
          <label htmlFor="phrase" className="label">
            썸네일 문구 <span className="ml-1 text-[11px] font-medium text-ink-300">선택</span>
          </label>
          <span className="text-[11.5px] text-ink-400">{brief.phrase.length}/40</span>
        </div>
        <input
          id="phrase"
          className="input text-[15px] font-semibold"
          placeholder="예) 젤리 점프월드"
          value={brief.phrase}
          maxLength={40}
          onChange={(e) => update({ phrase: e.target.value })}
          data-testid="phrase"
        />
        <p className="help mt-1.5">줄바꿈 없이 입력하면 폭에 맞춰 자동으로 나눠 배치돼요. 철자·띄어쓰기는 그대로 유지됩니다.</p>
      </div>

      <div>
        <div className="mb-2 flex items-baseline justify-between">
          <span className="label">문구 위치</span>
          <span className="help">
            {brief.textPosition === 'none' ? '문구를 넣지 않습니다' : '기본값은 하단 중앙'}
          </span>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-3" role="radiogroup" aria-label="문구 위치">
          {POSITIONS.map((position) => {
            const isSelected = brief.textPosition === position.id;
            return (
              <button
                key={position.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => update({ textPosition: position.id })}
                data-testid={`position-${position.id}`}
                className={`focus-ring flex items-center gap-3 rounded-2xl border p-3 text-left transition ${
                  isSelected
                    ? 'border-ink-900 bg-ink-950 text-white'
                    : 'border-ink-200 bg-white hover:border-ink-300 hover:bg-ink-50'
                }`}
              >
                <span className={isSelected ? 'rounded-lg ring-2 ring-white/20' : ''}>
                  <PositionDiagram position={position.id} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[12.5px] font-semibold">
                    {position.code}. {position.label}
                  </span>
                  <span className={`mt-0.5 block text-[10.5px] leading-snug ${isSelected ? 'text-white/60' : 'text-ink-400'}`}>
                    {position.hint}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        {brief.textPosition === 'center' && brief.characterMode === 'present' && (
          <p className="mt-2.5 flex items-start gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-[12px] leading-relaxed text-amber-800" data-testid="center-warning">
            <span aria-hidden="true">⚠</span>
            중앙 문구는 캐릭터의 얼굴을 가릴 수 있어요. 하단 중앙을 권장합니다.
          </p>
        )}
      </div>

      <div className="rounded-2xl border border-ink-100 bg-ink-50/60 p-4">
        <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-ink-400">이 내용으로 만듭니다</p>
        <dl className="grid gap-2 sm:grid-cols-2">
          {[
            ['월드', brief.worldName || '—'],
            ['장르', genre?.label || '—'],
            ['캐릭터', characterLabel],
            ['분위기', mood?.label || '—'],
            ['문구', brief.textPosition === 'none' || !brief.phrase ? '없음' : `“${brief.phrase}”`],
            ['위치', POSITIONS.find((p) => p.id === brief.textPosition)?.label || '—'],
          ].map(([label, value]) => (
            <div key={label} className="flex gap-2 text-[12px]">
              <dt className="w-[46px] shrink-0 text-ink-400">{label}</dt>
              <dd className="min-w-0 truncate font-medium text-ink-800">{value}</dd>
            </div>
          ))}
        </dl>
        {brief.avoid && (
          <p className="mt-3 flex items-center gap-1.5 border-t border-ink-200/70 pt-3 text-[11.5px] text-ink-400">
            <Badge tone="warn">주의</Badge> 피할 요소: {brief.avoid}
          </p>
        )}
      </div>
    </div>
  );
}
