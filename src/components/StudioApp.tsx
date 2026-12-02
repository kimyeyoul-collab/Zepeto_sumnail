'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Header from './Header';
import SampleShowcase from './SampleShowcase';
import Stepper from './Stepper';
import Step1 from './Step1';
import Step2 from './Step2';
import Step3 from './Step3';
import Step4 from './Step4';
import PreviewPanel from './PreviewPanel';
import Results from './Results';
import Modal from './Modal';
import { Button, ArrowRightIcon, ArrowLeftIcon, CheckIcon, SparkIcon } from './ui';
import {
  downloadDataUrl,
  engine,
  safeFileName,
  type GeneratedVariant,
} from '@/lib/thumbnail-engine';
import { buildImagePrompt } from '@/lib/prompt-builder';
import { createEmptyBrief, type DesignAsset, type PresetCharacter, type WorldBrief } from '@/lib/types';
import {
  DEFAULT_CHARACTERS,
  loadAssets,
  loadCharacters,
  subscribeAssets,
  subscribeCharacters,
} from '@/lib/store';

const STEP_TITLES = ['월드 정보', '캐릭터', '분위기', '문구'];

export default function StudioApp() {
  const [brief, setBrief] = useState<WorldBrief>(createEmptyBrief);
  const [step, setStep] = useState(1);
  const [started, setStarted] = useState(false);
  const [characters, setCharacters] = useState<PresetCharacter[]>(DEFAULT_CHARACTERS);
  const [assets, setAssets] = useState<DesignAsset[]>([]);
  const [results, setResults] = useState<GeneratedVariant[] | null>(null);
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [regenerating, setRegenerating] = useState<Partial<Record<number, boolean>>>({});
  const [regenErrors, setRegenErrors] = useState<Partial<Record<number, string>>>({});
  const [dirty, setDirty] = useState(false);
  const [promptOpen, setPromptOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const wizardRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncCharacters = () => setCharacters(loadCharacters());
    const syncAssets = () => setAssets(loadAssets());
    syncCharacters();
    syncAssets();
    const unsubscribeCharacters = subscribeCharacters(syncCharacters);
    const unsubscribeAssets = subscribeAssets(syncAssets);
    return () => {
      unsubscribeCharacters();
      unsubscribeAssets();
    };
  }, []);

  const update = (patch: Partial<WorldBrief>) => {
    setBrief((prev) => {
      const next = { ...prev, ...patch };
      if (patch.genre === 'roleplay') {
        next.characterMode = 'present';
      }
      return next;
    });
    if (results) setDirty(true);
  };

  const isRoleplay = brief.genre === 'roleplay';
  const validations = useMemo(
    () => [
      Boolean(brief.worldName.trim() && brief.genre && brief.description.trim()),
      isRoleplay
        ? brief.characterMode === 'present' && Boolean(brief.characterImage)
        : brief.characterMode === 'none' || Boolean(brief.characterImage),
      Boolean(brief.mood),
      true,
    ],
    [brief, isRoleplay],
  );
  const allValid = validations.every(Boolean);

  const canJumpTo = (target: number) => validations.slice(0, target - 1).every(Boolean);

  const start = () => {
    setStarted(true);
    window.setTimeout(() => {
      wizardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const goNext = () => setStep((prev) => Math.min(4, prev + 1));
  const goPrev = () => setStep((prev) => Math.max(1, prev - 1));

  const generate = async () => {
    if (!allValid || generating) return;
    setGenerating(true);
    setGenerateError(null);
    setDirty(false);
    setResults(null);
    try {
      const list = await engine.generate(brief, { assets });
      setResults(list);
      window.setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } catch (error) {
      setGenerateError(error instanceof Error ? error.message : '알 수 없는 오류가 발생했어요.');
    } finally {
      setGenerating(false);
    }
  };

  const regenerateOne = async (variant: GeneratedVariant) => {
    setRegenerating((prev) => ({ ...prev, [variant.variant]: true }));
    setRegenErrors((prev) => ({ ...prev, [variant.variant]: undefined }));
    try {
      const updated = await engine.regenerate(brief, variant.variant, { assets });
      setResults((prev) => (prev ? prev.map((item) => (item.variant === variant.variant ? updated : item)) : prev));
    } catch (error) {
      setRegenErrors((prev) => ({
        ...prev,
        [variant.variant]: error instanceof Error ? error.message : '다시 생성하지 못했어요.',
      }));
    } finally {
      setRegenerating((prev) => ({ ...prev, [variant.variant]: false }));
    }
  };

  const download = (variant: GeneratedVariant) => {
    downloadDataUrl(variant.dataUrl, `${safeFileName(brief.worldName)}-${variant.variant + 1}.png`);
  };

  const prompt = useMemo(() => buildImagePrompt(brief), [brief]);

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const hint = !validations[step - 1]
    ? step === 1
      ? '월드 이름, 장르, 설명을 모두 입력하면 다음으로 넘어갈 수 있어요.'
      : step === 2
        ? isRoleplay
          ? '상황극 월드는 캐릭터를 선택해야 다음으로 넘어갈 수 있어요.'
          : '캐릭터를 선택하거나, 캐릭터 없음을 골라 주세요.'
        : step === 3
          ? '마음에 드는 디자인 분위기를 하나 골라 주세요.'
          : null
    : null;

  return (
    <div className="min-h-screen">
      <Header />

      <main>
        {/* ------------------------------------------------------------ hero */}
        <section className="relative overflow-hidden border-b border-ink-100 bg-white">
          <div className="grid-paper pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" />
          <div className="page-wrap relative grid items-center gap-10 py-12 md:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:py-20">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ink-100 bg-white px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink-500">
                <span className="h-1.5 w-1.5 rounded-full bg-accent-500" />
                ZEPETO World Creator Tool
              </span>
              <h1 className="mt-5 text-[34px] font-extrabold leading-[1.12] tracking-[-0.03em] text-ink-950 sm:text-[44px] lg:text-[52px]">
                월드 썸네일,
                <br />
                4단계면 완성.
              </h1>
              <p className="mt-4 max-w-[460px] text-[14px] leading-relaxed text-ink-500 sm:text-[15px]">
                월드 이름과 장르, 캐릭터만 넣으면 1:1 썸네일 3종을 만들 수 있어요.
                구도가 다른 시안을 비교하고 1024×1024 PNG로 바로 저장하세요.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button size="lg" onClick={start} data-testid="start-button" className="pr-5">
                  썸네일 만들기
                  <ArrowRightIcon className="h-4 w-4" />
                </Button>
                <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-ink-400">
                  <SparkIcon className="h-3.5 w-3.5 text-accent-600" />
                  서버 연결 전 · 실제 합성 엔진으로 바로 확인
                </span>
              </div>

              <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-t border-ink-100 pt-5 text-[11.5px] font-medium text-ink-500">
                {['1024×1024 PNG 저장', '구도 다른 시안 3종', '캐릭터 원형 보존'].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <span className="grid h-4 w-4 place-items-center rounded-full bg-accent-50 text-accent-700">
                      <CheckIcon className="h-2.5 w-2.5" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mx-auto w-full max-w-[440px] lg:max-w-none">
              <SampleShowcase />
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------- wizard */}
        <section id="studio" className="scroll-mt-20">
          <div ref={wizardRef} className="page-wrap scroll-mt-20 py-10 md:py-14">
            {!started ? (
              <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-ink-200 bg-white/60 px-6 py-12 text-center">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-ink-950 text-white">
                  <SparkIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[15px] font-semibold text-ink-900">썸네일 만들기를 누르면 4단계가 시작돼요</p>
                  <p className="mt-1 text-[12.5px] text-ink-400">입력한 내용은 서버로 전송되지 않고 브라우저에서만 처리됩니다.</p>
                </div>
                <Button size="md" onClick={start}>
                  썸네일 만들기
                  <ArrowRightIcon className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_368px] lg:items-start lg:gap-8">
                <div className="rounded-3xl border border-ink-100 bg-white p-5 shadow-card md:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-[16px] font-bold tracking-tight text-ink-950">썸네일 만들기</h2>
                      <p className="mt-0.5 text-[11.5px] text-ink-400">필수 항목만 채우면 바로 생성할 수 있어요.</p>
                    </div>
                    <span className="hidden text-[11px] font-medium text-ink-400 sm:block">
                      {step} / 4 · {STEP_TITLES[step - 1]}
                    </span>
                  </div>

                  <div className="mt-5">
                    <Stepper
                      step={step}
                      onSelect={setStep}
                      canJumpTo={canJumpTo}
                      completed={validations}
                    />
                  </div>

                  <div className="mt-7 border-t border-ink-100 pt-7">
                    {step === 1 && <Step1 brief={brief} update={update} />}
                    {step === 2 && (
                      <Step2
                        brief={brief}
                        update={update}
                        characters={characters}
                        onError={() => {}}
                      />
                    )}
                    {step === 3 && <Step3 brief={brief} update={update} />}
                    {step === 4 && <Step4 brief={brief} update={update} />}
                  </div>

                  <div className="mt-8 border-t border-ink-100 pt-5">
                    {hint && <p className="mb-3 text-[11.5px] font-medium text-amber-700">{hint}</p>}
                    <div className="flex items-center justify-between gap-3">
                      <Button
                        variant="secondary"
                        onClick={goPrev}
                        disabled={step === 1}
                        data-testid="prev-step"
                      >
                        <ArrowLeftIcon className="h-4 w-4" />
                        이전
                      </Button>

                      {step < 4 ? (
                        <Button
                          onClick={goNext}
                          disabled={!validations[step - 1]}
                          data-testid="next-step"
                        >
                          다음 단계
                          <ArrowRightIcon className="h-4 w-4" />
                        </Button>
                      ) : (
                        <Button
                          variant="accent"
                          onClick={generate}
                          disabled={!allValid || generating}
                          data-testid="generate-button"
                          className="min-w-[168px]"
                        >
                          {generating ? '시안 3종 만드는 중…' : '썸네일 3종 생성'}
                          {!generating && <SparkIcon className="h-4 w-4" />}
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 rounded-2xl bg-ink-50/70 p-4 lg:hidden">
                    <details>
                      <summary className="flex cursor-pointer list-none items-center justify-between text-[12.5px] font-semibold text-ink-700">
                        실시간 미리보기
                        <span className="text-[11px] font-medium text-ink-400">눌러서 보기</span>
                      </summary>
                      <div className="mt-3">
                        <PreviewPanel brief={brief} assets={assets} />
                      </div>
                    </details>
                  </div>
                </div>

                <aside className="hidden lg:sticky lg:top-24 lg:block">
                  <PreviewPanel brief={brief} assets={assets} />
                  <div className="mt-3 rounded-2xl border border-ink-100 bg-white p-4">
                    <p className="text-[11.5px] font-semibold text-ink-700">입력 내용은 안전하게</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-ink-400">
                      모든 합성은 브라우저 Canvas에서 처리되고, 이미지는 서버로 전송되지 않습니다.
                    </p>
                  </div>
                </aside>
              </div>
            )}
          </div>
        </section>

        <div ref={resultsRef} className="scroll-mt-20">
          {(generating || results) && (
            <Results
              results={results}
              generating={generating}
              generateError={generateError}
              regenerating={regenerating}
              regenErrors={regenErrors}
              worldName={brief.worldName}
              dirty={dirty}
              onDownload={download}
              onRegenerate={regenerateOne}
              onRetryGenerate={generate}
              onShowPrompt={() => setPromptOpen(true)}
            />
          )}
        </div>
      </main>

      <footer className="border-t border-ink-100 bg-white">
        <div className="page-wrap flex flex-col gap-2 py-8 text-[11px] leading-relaxed text-ink-400 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-medium">ZEPETO Thumbnail Studio · Studio Preview Engine v1</p>
          <p>ZEPETO는 각 권리자의 상표이며, 이 도구는 월드 제작을 돕는 팬메이드 도구입니다.</p>
        </div>
      </footer>

      <Modal
        open={promptOpen}
        onClose={() => setPromptOpen(false)}
        title="GPT Image API 프롬프트"
        subtitle="서버 연결 시 이 프롬프트가 그대로 전달됩니다"
        maxWidth="max-w-[620px]"
      >
        <pre className="max-h-[52vh] overflow-auto whitespace-pre-wrap break-words rounded-2xl bg-ink-950 p-4 text-[11.5px] leading-relaxed text-ink-100">
{prompt}
        </pre>
        <div className="mt-4 flex items-center justify-between gap-2">
          <p className="text-[11px] text-ink-400">{prompt.length.toLocaleString()}자 · gpt-image-1 · 1024×1024</p>
          <Button variant="primary" size="sm" onClick={copyPrompt}>
            {copied ? (
              <>
                <CheckIcon className="h-3.5 w-3.5" /> 복사됨
              </>
            ) : (
              '프롬프트 복사'
            )}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
