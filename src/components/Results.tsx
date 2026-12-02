'use client';

import { useState } from 'react';
import { VARIANT_META, safeFileName, type GeneratedVariant } from '@/lib/thumbnail-engine';
import { Button, DownloadIcon, ExpandIcon, RefreshIcon, SparkIcon } from './ui';
import Modal from './Modal';

export default function Results({
  results,
  generating,
  generateError,
  regenerating,
  regenErrors,
  worldName,
  dirty,
  onDownload,
  onRegenerate,
  onRetryGenerate,
  onShowPrompt,
}: {
  results: GeneratedVariant[] | null;
  generating: boolean;
  generateError: string | null;
  regenerating: Partial<Record<number, boolean>>;
  regenErrors: Partial<Record<number, string>>;
  worldName: string;
  dirty: boolean;
  onDownload: (variant: GeneratedVariant) => void;
  onRegenerate: (variant: GeneratedVariant) => void;
  onRetryGenerate: () => void;
  onShowPrompt: () => void;
}) {
  const [modalVariant, setModalVariant] = useState<GeneratedVariant | null>(null);

  return (
    <section id="results" className="page-wrap scroll-mt-24 py-10 md:py-14" aria-live="polite">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent-600">Result</span>
          <h2 className="mt-1 text-[22px] font-bold tracking-tight text-ink-950 md:text-[26px]">생성된 시안 3종</h2>
          <p className="mt-1 text-[13px] text-ink-500">마음에 드는 시안을 1024×1024 PNG로 바로 내려받으세요.</p>
        </div>
        {results && (
          <span className="chip">1024 × 1024 · PNG · 1:1</span>
        )}
      </div>

      <div className="mb-5 flex flex-col gap-2 rounded-2xl border border-ink-100 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-2 text-[12px] leading-relaxed text-ink-500 sm:items-center">
          <SparkIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-600 sm:mt-0" />
          <span>
            지금은 서버(OpenAI API) 연결 전이라, 레이아웃·캐릭터·캡처 합성과 텍스트 렌더링을 바로 확인할 수 있는
            <b className="font-semibold text-ink-800"> 스튜디오 프리뷰 엔진</b>으로 만들었어요.
          </span>
        </p>
        <Button variant="ghost" size="sm" onClick={onShowPrompt} className="shrink-0 justify-start">
          GPT Image 프롬프트 보기
        </Button>
      </div>

      {dirty && results && !generating && (
        <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[12px] text-amber-800">
          입력 내용을 수정했어요. 아래 시안은 수정 전 기준입니다 — 다시 생성을 누르면 반영됩니다.
        </p>
      )}

      {generateError && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-[12.5px] text-red-700">
          <span>시안을 만드는 중 문제가 생겼어요. {generateError}</span>
          <Button variant="secondary" size="sm" onClick={onRetryGenerate}>
            다시 시도
          </Button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {(generating || !results) &&
          VARIANT_META.map((meta) => (
            <div key={meta.id} className="overflow-hidden rounded-3xl border border-ink-100 bg-white">
              <div className="aspect-square w-full animate-pulse bg-gradient-to-br from-ink-100 via-ink-50 to-accent-50" />
              <div className="space-y-2 p-4">
                <div className="h-3 w-24 animate-pulse rounded bg-ink-100" />
                <div className="h-2.5 w-full animate-pulse rounded bg-ink-50" />
                <p className="pt-1 text-[11px] text-ink-400">시안 {meta.id + 1} 준비 중…</p>
              </div>
            </div>
          ))}

        {!generating &&
          results?.map((result) => {
            const busy = regenerating[result.variant];
            const error = regenErrors[result.variant];
            return (
              <article key={result.variant} className="group overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-card" data-testid={`result-${result.variant + 1}`}>
                <div className="relative aspect-square w-full bg-ink-50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={result.dataUrl}
                    alt={`${worldName} 썸네일 시안 ${result.variant + 1}`}
                    className="h-full w-full object-cover"
                    data-testid={`result-image-${result.variant + 1}`}
                  />
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-ink-950/85 px-2.5 py-1 text-[10.5px] font-bold text-white backdrop-blur">
                    시안 {result.variant + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => setModalVariant(result)}
                    aria-label={`시안 ${result.variant + 1} 크게 보기`}
                    className="focus-ring absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-ink-700 opacity-0 transition hover:bg-white group-hover:opacity-100 focus-visible:opacity-100"
                  >
                    <ExpandIcon className="h-3.5 w-3.5" />
                  </button>
                  {busy && (
                    <div className="absolute inset-0 grid place-items-center bg-ink-950/45 backdrop-blur-[2px]">
                      <span className="rounded-full bg-white px-3 py-1.5 text-[11.5px] font-semibold text-ink-800">
                        다시 만드는 중…
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[14px] font-bold tracking-tight text-ink-950">{result.title}</h3>
                    <span className="mt-0.5 shrink-0 text-[10.5px] font-medium text-ink-400">1024×1024</span>
                  </div>
                  <p className="mt-1 min-h-[32px] text-[11.5px] leading-relaxed text-ink-500">{result.caption}</p>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Button variant="secondary" size="md" onClick={() => setModalVariant(result)}>
                      <ExpandIcon className="h-3.5 w-3.5" />
                      크게 보기
                    </Button>
                    <Button variant="primary" size="md" onClick={() => onDownload(result)} data-testid={`download-${result.variant + 1}`}>
                      <DownloadIcon className="h-3.5 w-3.5" />
                      PNG 저장
                    </Button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRegenerate(result)}
                    disabled={busy}
                    data-testid={`regenerate-${result.variant + 1}`}
                    className="focus-ring mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-[12px] font-semibold text-ink-400 transition hover:bg-ink-50 hover:text-ink-800 disabled:text-ink-300"
                  >
                    <RefreshIcon className="h-3.5 w-3.5" />
                    이 시안만 다시 생성
                  </button>

                  {error && (
                    <p className="mt-1 rounded-lg bg-red-50 px-2.5 py-2 text-[11.5px] text-red-600">
                      {error} <button type="button" className="font-semibold underline" onClick={() => onRegenerate(result)}>다시 시도</button>
                    </p>
                  )}
                </div>
              </article>
            );
          })}
      </div>

      <Modal
        open={Boolean(modalVariant)}
        onClose={() => setModalVariant(null)}
        title={`시안 ${(modalVariant?.variant ?? 0) + 1} · ${modalVariant?.title ?? ''}`}
        subtitle="1024 × 1024 · PNG"
        maxWidth="max-w-[640px]"
      >
        {modalVariant && (
          <div>
            <div className="overflow-hidden rounded-2xl border border-ink-100 bg-ink-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={modalVariant.dataUrl}
                alt={`${worldName} 썸네일 원본`}
                className="aspect-square w-full object-cover"
                data-testid="modal-image"
              />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button variant="secondary" onClick={() => setModalVariant(null)}>
                닫기
              </Button>
              <Button variant="primary" onClick={() => onDownload(modalVariant)}>
                <DownloadIcon className="h-4 w-4" />
                PNG 저장
              </Button>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-ink-400">
              저장 파일명: {safeFileName(worldName)}-{modalVariant.variant + 1}.png
            </p>
          </div>
        )}
      </Modal>
    </section>
  );
}
