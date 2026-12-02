'use client';

import { GENRES, type GenreId, type ImageAsset, type WorldBrief } from '@/lib/types';
import { Badge, Field, UploadZone } from './ui';

export function StepHeading({
  index,
  title,
  description,
}: {
  index: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6">
      <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent-600">Step {index}</span>
      <h2 className="mt-1.5 text-[22px] font-bold tracking-tight text-ink-950 md:text-[24px]">{title}</h2>
      <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-500">{description}</p>
    </div>
  );
}

export default function Step1({
  brief,
  update,
}: {
  brief: WorldBrief;
  update: (patch: Partial<WorldBrief>) => void;
}) {
  const isJump = brief.genre === 'jump';
  const isRoleplay = brief.genre === 'roleplay';
  const descriptionLen = brief.description.length;

  const setGenre = (id: GenreId) => {
    update({ genre: id });
  };

  const setCapture = (capture: ImageAsset | null) => update({ capture });

  return (
    <div className="space-y-7">
      <StepHeading
        index="01"
        title="월드 기본 정보"
        description="어떤 월드인지 알려주세요. 썸네일의 배경과 오브젝트가 이 정보를 따라 만들어집니다."
      />

      <Field label="월드 이름" required htmlFor="world-name" hint={`${brief.worldName.length}/30`}>
        <input
          id="world-name"
          className="input"
          placeholder="예) 젤리 점프월드"
          value={brief.worldName}
          maxLength={30}
          onChange={(e) => update({ worldName: e.target.value })}
          data-testid="world-name"
        />
      </Field>

      <div>
        <div className="mb-2 flex items-baseline justify-between">
          <span className="label">
            월드 장르<span className="ml-1 text-accent-600">*</span>
          </span>
          <span className="help">하나만 선택</span>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="월드 장르">
          {GENRES.map((genre) => {
            const selected = brief.genre === genre.id;
            return (
              <button
                key={genre.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setGenre(genre.id)}
                data-testid={`genre-${genre.id}`}
                className={`focus-ring group flex items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                  selected
                    ? 'border-ink-900 bg-ink-950 text-white'
                    : 'border-ink-200 bg-white hover:border-ink-300 hover:bg-ink-50'
                }`}
              >
                <span
                  className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[12px] font-bold ${
                    selected ? 'border-white/25 bg-white/10 text-accent-200' : 'border-ink-200 bg-ink-50 text-ink-500'
                  }`}
                >
                  {genre.code}
                </span>
                <span className="min-w-0">
                  <span className="block text-[13.5px] font-semibold leading-snug">{genre.label}</span>
                  <span className={`mt-0.5 block text-[11.5px] ${selected ? 'text-white/60' : 'text-ink-400'}`}>
                    {genre.hint}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        {isRoleplay && (
          <p className="mt-2.5 flex items-start gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-[12px] leading-relaxed text-amber-800">
            <span aria-hidden="true">ⓘ</span>
            상황극·역할극 월드는 다음 단계에서 <b className="font-semibold">캐릭터 사용이 필수</b>로 고정돼요.
          </p>
        )}
        {isJump && (
          <p className="mt-2.5 flex items-start gap-1.5 rounded-lg bg-accent-50 px-3 py-2 text-[12px] leading-relaxed text-accent-800">
            <span aria-hidden="true">ⓘ</span>
            아래에 점프월드 화면 캡처를 올리면 시안 2에 실제 월드 화면이 그대로 들어갑니다.
          </p>
        )}
      </div>

      <Field label="월드 설명" required htmlFor="world-desc" hint={`${descriptionLen}/200`}>
        <textarea
          id="world-desc"
          className="textarea"
          rows={4}
          maxLength={200}
          placeholder="예) 무지개 젤리 발판을 건너 별사탕 깃발까지 도착하는 협동 점프월드. 3단계마다 중간 체크포인트가 있어요."
          value={brief.description}
          onChange={(e) => update({ description: e.target.value })}
          data-testid="world-desc"
        />
      </Field>

      <div className="rounded-2xl border border-ink-100 bg-ink-50/60 p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-[12.5px] font-semibold text-ink-700">선택 정보</p>
          <span className="text-[11px] text-ink-400">넣을수록 썸네일이 구체적으로 나와요</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="월드 주요 특징">
            <input
              className="input"
              placeholder="예) 무지개 발판"
              value={brief.keyFeatures}
              maxLength={60}
              onChange={(e) => update({ keyFeatures: e.target.value })}
            />
          </Field>
          <Field label="반드시 포함할 요소">
            <input
              className="input"
              placeholder="예) 별사탕 깃발"
              value={brief.mustInclude}
              maxLength={60}
              onChange={(e) => update({ mustInclude: e.target.value })}
            />
          </Field>
          <Field label="피하고 싶은 요소">
            <input
              className="input"
              placeholder="예) 어두운 색"
              value={brief.avoid}
              maxLength={60}
              onChange={(e) => update({ avoid: e.target.value })}
            />
          </Field>
        </div>
      </div>

      {isJump ? (
        <div className="rounded-2xl border border-accent-200 bg-accent-50/50 p-4 ring-4 ring-accent-500/5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="flex items-center gap-2 text-[13.5px] font-semibold text-ink-900">
                점프월드 화면 캡처
                <Badge tone="accent">강조</Badge>
              </p>
              <p className="help mt-1">실제 월드 화면을 올리면 시안 2에 그대로 합성돼요. 없어도 생성할 수 있어요.</p>
            </div>
          </div>
          <UploadZone
            value={brief.capture}
            onChange={setCapture}
            title="화면 캡처 올리기"
            hint="PNG · JPG · WEBP / 10MB 이하 / 드래그 앤 드롭 가능"
            highlight
            testId="capture-upload"
          />
        </div>
      ) : (
        <details className="group rounded-2xl border border-ink-100 bg-white p-4">
          <summary className="flex cursor-pointer list-none items-center justify-between text-[13px] font-semibold text-ink-700">
            월드 화면 캡처 추가
            <span className="text-[11.5px] font-medium text-ink-400">선택 · 시안 2에 합성</span>
          </summary>
          <div className="mt-3">
            <UploadZone
              value={brief.capture}
              onChange={setCapture}
              title="월드 스크린샷 올리기"
              hint="PNG · JPG · WEBP / 10MB 이하"
              compact
              testId="capture-upload"
            />
          </div>
        </details>
      )}
    </div>
  );
}
