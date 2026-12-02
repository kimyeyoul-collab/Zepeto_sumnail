'use client';

import { useRef, useState } from 'react';
import type { ImageAsset } from '@/lib/types';
import { fileToImageAsset, validateImageFile } from '@/lib/images';

/* ------------------------------------------------------------------ icons */

type IconProps = { className?: string };
const base = 'h-4 w-4';

export const CheckIcon = ({ className = base }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path d="M4.5 10.5l3.2 3.2 7.8-7.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ArrowRightIcon = ({ className = base }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path d="M4 10h11M10.5 5l5 5-5 5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ArrowLeftIcon = ({ className = base }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path d="M16 10H5M9.5 5l-5 5 5 5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const UploadIcon = ({ className = base }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path d="M10 13V4m0 0L6.2 7.8M10 4l3.8 3.8M4 13.5v1.2A1.3 1.3 0 005.3 16h9.4a1.3 1.3 0 001.3-1.3v-1.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const DownloadIcon = ({ className = base }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path d="M10 3v9m0 0l-3.6-3.6M10 12l3.6-3.6M4 15.5h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ExpandIcon = ({ className = base }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path d="M11.5 3.5h5v5M8.5 16.5h-5v-5M16.2 3.8l-5.4 5.4M3.8 16.2l5.4-5.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const RefreshIcon = ({ className = base }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path d="M16 10a6 6 0 10-1.9 4.4M16 4.5V10h-5.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const TrashIcon = ({ className = base }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path d="M4.5 5.5h11M8 5.5V4h4v1.5M6 5.5l.7 10h6.6l.7-10M8.5 8.5v4.5M11.5 8.5v4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const LockIcon = ({ className = base }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <rect x="4.5" y="8.5" width="11" height="8" rx="2.2" stroke="currentColor" strokeWidth="1.6" />
    <path d="M7 8.5V6.8a3 3 0 016 0v1.7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="10" cy="12.4" r="1.1" fill="currentColor" />
  </svg>
);

export const XIcon = ({ className = base }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

export const SparkIcon = ({ className = base }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path d="M10 2.5l1.7 4.6 4.8 1.7-4.8 1.7L10 15.2l-1.7-4.7L3.5 8.8l4.8-1.7L10 2.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

/* ----------------------------------------------------------------- button */

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent';
  size?: 'sm' | 'md' | 'lg';
  full?: boolean;
};

export function Button({
  variant = 'primary',
  size = 'md',
  full = false,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  const sizes = {
    sm: 'h-9 px-3 text-[12.5px] rounded-lg gap-1.5',
    md: 'h-11 px-4 text-[13.5px] rounded-xl gap-2',
    lg: 'h-[52px] px-6 text-[15px] rounded-xl gap-2',
  } as const;
  const variants = {
    primary: 'bg-ink-950 text-white hover:bg-ink-800 active:bg-black disabled:bg-ink-200 disabled:text-ink-400',
    accent: 'bg-accent-500 text-white hover:bg-accent-600 active:bg-accent-700 disabled:bg-ink-200 disabled:text-ink-400',
    secondary: 'border border-ink-200 bg-white text-ink-800 hover:border-ink-300 hover:bg-ink-50 disabled:text-ink-300',
    ghost: 'text-ink-500 hover:bg-ink-50 hover:text-ink-900 disabled:text-ink-300',
    danger: 'border border-red-200 bg-white text-red-600 hover:bg-red-50',
  } as const;

  return (
    <button
      type={rest.type ?? 'button'}
      className={`focus-ring inline-flex select-none items-center justify-center font-semibold tracking-tight transition disabled:cursor-not-allowed ${sizes[size]} ${variants[variant]} ${full ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ----------------------------------------------------------------- switch */

export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`focus-ring relative h-6 w-11 shrink-0 rounded-full transition ${
        checked ? 'bg-accent-500' : 'bg-ink-200'
      } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
          checked ? 'left-[22px]' : 'left-0.5'
        }`}
      />
    </button>
  );
}

/* ------------------------------------------------------------------ badge */

export function Badge({
  children,
  tone = 'neutral',
}: {
  children: React.ReactNode;
  tone?: 'neutral' | 'accent' | 'dark' | 'warn';
}) {
  const tones = {
    neutral: 'border-ink-100 bg-ink-50 text-ink-500',
    accent: 'border-accent-200 bg-accent-50 text-accent-700',
    dark: 'border-ink-800 bg-ink-950 text-white',
    warn: 'border-amber-200 bg-amber-50 text-amber-700',
  } as const;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold tracking-tight ${tones[tone]}`}>
      {children}
    </span>
  );
}

/* -------------------------------------------------------------- upload box */

export function UploadZone({
  value,
  onChange,
  onError,
  title,
  hint,
  testId,
  compact = false,
  highlight = false,
  maxBytes,
}: {
  value: ImageAsset | null;
  onChange: (asset: ImageAsset | null) => void;
  onError?: (message: string | null) => void;
  title: string;
  hint: string;
  testId?: string;
  compact?: boolean;
  highlight?: boolean;
  maxBytes?: number;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const report = (message: string | null) => {
    setError(message);
    onError?.(message);
  };

  const handleFile = async (file: File | undefined | null) => {
    if (!file) return;
    report(null);
    const valid = validateImageFile(file, maxBytes);
    if (!valid.ok) {
      report(valid.message || '이미지를 확인해 주세요.');
      return;
    }
    try {
      setBusy(true);
      const asset = await fileToImageAsset(file, {
        maxSize: compact ? 900 : 1400,
        keepAlpha: true,
      });
      onChange({ src: asset.src, name: asset.name, width: asset.width, height: asset.height });
    } catch (err) {
      report(err instanceof Error ? err.message : '이미지를 불러오지 못했어요.');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  if (value) {
    return (
      <div
        className={`relative flex items-center gap-3 rounded-2xl border bg-white p-3 ${
          highlight ? 'border-accent-300 ring-4 ring-accent-500/10' : 'border-ink-200'
        }`}
        data-testid={testId}
      >
        <div className="checker grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl border border-ink-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value.src} alt="" className="h-full w-full object-contain" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold text-ink-800">{value.name}</p>
          <p className="mt-0.5 text-[11.5px] text-ink-400">
            {value.width} × {value.height}px · 업로드 완료
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              onChange(null);
              report(null);
            }}
          >
            삭제
          </Button>
          <Button variant="secondary" size="sm" onClick={() => inputRef.current?.click()}>
            변경
          </Button>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
    );
  }

  return (
    <div data-testid={testId}>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`focus-ring flex w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-4 text-center transition ${
          compact ? 'py-5' : 'py-8'
        } ${
          dragging
            ? 'border-accent-400 bg-accent-50'
            : highlight
              ? 'border-accent-300 bg-accent-50/40 hover:border-accent-400'
              : 'border-ink-200 bg-ink-50/50 hover:border-ink-300 hover:bg-ink-50'
        } ${busy ? 'opacity-60' : ''}`}
      >
        <span className={`grid h-10 w-10 place-items-center rounded-full ${highlight ? 'bg-accent-100 text-accent-700' : 'bg-white text-ink-500'} shadow-sm`}>
          <UploadIcon className="h-4 w-4" />
        </span>
        <span className="text-[13px] font-semibold text-ink-800">{busy ? '이미지를 준비하는 중…' : title}</span>
        <span className="help max-w-[300px]">{hint}</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      {error && <p className="mt-2 text-[12px] font-medium text-red-600">{error}</p>}
    </div>
  );
}

/* --------------------------------------------------------------- field wrap */

export function Field({
  label,
  required,
  hint,
  optional,
  children,
  htmlFor,
}: {
  label: string;
  required?: boolean;
  optional?: boolean;
  hint?: string;
  children: React.ReactNode;
  htmlFor?: string;
}) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="label">
          {label}
          {required && <span className="ml-1 text-accent-600">*</span>}
          {optional && <span className="ml-1 text-[11px] font-medium text-ink-300">선택</span>}
        </label>
        {hint && <span className="text-[11.5px] text-ink-400">{hint}</span>}
      </div>
      {children}
    </div>
  );
}
