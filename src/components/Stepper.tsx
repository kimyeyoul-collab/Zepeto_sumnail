'use client';

import { CheckIcon } from './ui';

const STEP_TITLES = ['월드 정보', '캐릭터', '분위기', '문구'];

export default function Stepper({
  step,
  onSelect,
  canJumpTo,
  completed,
}: {
  step: number;
  onSelect: (step: number) => void;
  canJumpTo: (step: number) => boolean;
  completed: boolean[];
}) {
  return (
    <div>
      {/* 데스크톱 */}
      <ol className="hidden items-center gap-1 sm:flex">
        {STEP_TITLES.map((title, index) => {
          const number = index + 1;
          const active = step === number;
          const done = completed[index] && number < step;
          const reachable = canJumpTo(number);
          return (
            <li key={title} className="flex flex-1 items-center gap-1">
              <button
                type="button"
                onClick={() => reachable && onSelect(number)}
                disabled={!reachable}
                aria-current={active ? 'step' : undefined}
                className={`focus-ring flex items-center gap-2 rounded-lg px-1.5 py-1 text-left transition ${
                  reachable ? 'cursor-pointer hover:bg-ink-50' : 'cursor-not-allowed'
                }`}
              >
                <span
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[11.5px] font-bold transition ${
                    active
                      ? 'border-ink-950 bg-ink-950 text-white'
                      : done
                        ? 'border-accent-200 bg-accent-50 text-accent-700'
                        : 'border-ink-200 bg-white text-ink-400'
                  }`}
                >
                  {done && !active ? <CheckIcon className="h-3.5 w-3.5" /> : number}
                </span>
                <span
                  className={`hidden text-[12px] font-semibold tracking-tight md:block ${
                    active ? 'text-ink-950' : done ? 'text-ink-600' : 'text-ink-400'
                  }`}
                >
                  {title}
                </span>
              </button>
              {number < STEP_TITLES.length && (
                <span className={`h-px flex-1 ${done ? 'bg-accent-200' : 'bg-ink-100'}`} />
              )}
            </li>
          );
        })}
      </ol>

      {/* 모바일 */}
      <div className="sm:hidden">
        <div className="mb-2 flex items-baseline justify-between">
          <p className="text-[12.5px] font-semibold text-ink-900">
            <span className="text-ink-400">{step} / 4</span> · {STEP_TITLES[step - 1]}
          </p>
          <span className="text-[11px] text-ink-400">{Math.round((step / 4) * 100)}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
          <div
            className="h-full rounded-full bg-ink-950 transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
