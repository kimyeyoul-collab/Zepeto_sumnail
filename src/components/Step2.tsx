'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { ImageAsset, PresetCharacter, WorldBrief } from '@/lib/types';
import { Badge, Button, CheckIcon, LockIcon, UploadZone } from './ui';
import { StepHeading } from './Step1';

export default function Step2({
  brief,
  update,
  characters,
  onError,
}: {
  brief: WorldBrief;
  update: (patch: Partial<WorldBrief>) => void;
  characters: PresetCharacter[];
  onError: (message: string | null) => void;
}) {
  const roleplayLocked = brief.genre === 'roleplay';
  const [tab, setTab] = useState<'upload' | 'preset'>(brief.characterSource);
  const activeCharacters = useMemo(() => characters.filter((c) => c.active), [characters]);
  const [localError, setLocalError] = useState<string | null>(null);

  const setMode = (mode: 'none' | 'present') => {
    if (mode === 'none' && roleplayLocked) return;
    update({
      characterMode: mode,
      ...(mode === 'none' ? { characterImage: null, presetCharacterId: null } : {}),
    });
  };

  const selectPreset = (character: PresetCharacter) => {
    update({
      characterMode: 'present',
      characterSource: 'preset',
      presetCharacterId: character.id,
      characterImage: { src: character.image, name: character.name, width: 800, height: 1000 },
    });
  };

  const onUpload = (asset: ImageAsset | null) => {
    update({
      characterMode: 'present',
      characterSource: 'upload',
      presetCharacterId: null,
      characterImage: asset,
    });
  };

  return (
    <div className="space-y-7">
      <StepHeading
        index="02"
        title="캐릭터 설정"
        description="썸네일에 주인공을 넣을지 정해 주세요. 캐릭터의 얼굴과 그림체는 원본 그대로 유지됩니다."
      />

      <div className="grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="캐릭터 사용 여부">
        <button
          type="button"
          role="radio"
          aria-checked={brief.characterMode === 'present'}
          onClick={() => setMode('present')}
          data-testid="character-present"
          className={`focus-ring rounded-2xl border p-4 text-left transition ${
            brief.characterMode === 'present'
              ? 'border-ink-900 bg-ink-950 text-white'
              : 'border-ink-200 bg-white hover:border-ink-300'
          }`}
        >
          <span className="flex items-center justify-between">
            <span className="text-[13.5px] font-semibold">캐릭터 있음</span>
            {brief.characterMode === 'present' && <CheckIcon className="h-4 w-4 text-accent-300" />}
          </span>
          <span className={`mt-1 block text-[11.5px] ${brief.characterMode === 'present' ? 'text-white/60' : 'text-ink-400'}`}>
            업로드하거나 기본 캐릭터를 골라 주인공으로 배치
          </span>
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={brief.characterMode === 'none'}
          onClick={() => setMode('none')}
          disabled={roleplayLocked}
          data-testid="character-none"
          className={`focus-ring rounded-2xl border p-4 text-left transition ${
            brief.characterMode === 'none'
              ? 'border-ink-900 bg-ink-950 text-white'
              : 'border-ink-200 bg-white hover:border-ink-300'
          } ${roleplayLocked ? 'cursor-not-allowed opacity-45 hover:border-ink-200' : ''}`}
        >
          <span className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[13.5px] font-semibold">
              캐릭터 없음
              {roleplayLocked && <LockIcon className="h-3.5 w-3.5" />}
            </span>
            {brief.characterMode === 'none' && !roleplayLocked && <CheckIcon className="h-4 w-4 text-accent-300" />}
          </span>
          <span className={`mt-1 block text-[11.5px] ${brief.characterMode === 'none' ? 'text-white/60' : 'text-ink-400'}`}>
            월드 배경과 오브젝트만으로 구성
          </span>
        </button>
      </div>

      {roleplayLocked && (
        <p className="-mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[12px] leading-relaxed text-amber-800">
          상황극·역할극 장르는 캐릭터가 필수예요. 아래에서 캐릭터를 선택해 주세요.
        </p>
      )}

      {brief.characterMode === 'present' && (
        <div className="rounded-2xl border border-ink-100 bg-ink-50/40 p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-xl border border-ink-200 bg-white p-1" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'upload'}
                onClick={() => {
                  setTab('upload');
                  update({ characterSource: 'upload', presetCharacterId: null, characterImage: null });
                  setLocalError(null);
                  onError(null);
                }}
                className={`focus-ring rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition ${
                  tab === 'upload' ? 'bg-ink-950 text-white' : 'text-ink-500 hover:text-ink-900'
                }`}
                data-testid="tab-upload"
              >
                직접 업로드
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'preset'}
                onClick={() => {
                  setTab('preset');
                  update({ characterSource: 'preset', characterImage: null, presetCharacterId: null });
                  setLocalError(null);
                  onError(null);
                }}
                className={`focus-ring rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition ${
                  tab === 'preset' ? 'bg-ink-950 text-white' : 'text-ink-500 hover:text-ink-900'
                }`}
                data-testid="tab-preset"
              >
                기본 캐릭터
                <span className={`ml-1.5 text-[11px] ${tab === 'preset' ? 'text-white/50' : 'text-ink-300'}`}>
                  {activeCharacters.length}
                </span>
              </button>
            </div>
            <Badge tone="accent">
              <CheckIcon className="h-3 w-3" />
              얼굴·눈·코·입·헤어·그림체 원형 보존
            </Badge>
          </div>

          {tab === 'upload' ? (
            <div>
              <UploadZone
                value={brief.characterSource === 'upload' ? brief.characterImage : null}
                onChange={onUpload}
                onError={(message) => {
                  setLocalError(message);
                  onError(message);
                }}
                title="캐릭터 이미지 올리기"
                hint="PNG(투명 배경 권장) · JPG · WEBP / 10MB 이하"
                testId="character-upload"
              />
              <ul className="mt-3 grid gap-1.5 text-[11.5px] text-ink-400 sm:grid-cols-3">
                <li>· 배경이 투명한 PNG면 가장 깔끔해요</li>
                <li>· 얼굴이 잘 보이는 정면 이미지를 권장</li>
                <li>· 원본 비율과 그림체를 유지해 합성</li>
              </ul>
              {localError && <p className="mt-2 text-[12px] font-medium text-red-600">{localError}</p>}
            </div>
          ) : (
            <div>
              {activeCharacters.length === 0 ? (
                <div className="rounded-xl border border-dashed border-ink-200 bg-white px-4 py-8 text-center">
                  <p className="text-[13px] font-semibold text-ink-700">사용할 수 있는 기본 캐릭터가 없어요.</p>
                  <p className="mt-1 text-[12px] text-ink-400">관리자 페이지에서 캐릭터를 추가하거나 다시 활성화해 주세요.</p>
                  <Link href="/admin" className="mt-3 inline-block">
                    <Button variant="secondary" size="sm">관리자로 이동</Button>
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4" role="radiogroup" aria-label="기본 캐릭터">
                  {activeCharacters.map((character) => {
                    const selected = brief.presetCharacterId === character.id;
                    return (
                      <button
                        key={character.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => selectPreset(character)}
                        data-testid={`preset-${character.id}`}
                        className={`focus-ring group relative overflow-hidden rounded-2xl border bg-white text-left transition ${
                          selected ? 'border-ink-900 ring-2 ring-ink-900' : 'border-ink-200 hover:border-ink-300'
                        }`}
                      >
                        <span
                          className="block aspect-[4/5] w-full"
                          style={{ background: `linear-gradient(160deg, ${character.accent}44, transparent 70%)` }}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={character.image}
                            alt={character.name}
                            className="h-full w-full object-contain object-bottom transition duration-300 group-hover:scale-[1.03]"
                          />
                        </span>
                        <span className="block px-2.5 pb-2.5 pt-2">
                          <span className="block text-[12.5px] font-semibold text-ink-900">{character.name}</span>
                          <span className="mt-0.5 line-clamp-2 block text-[10.5px] leading-snug text-ink-400">
                            {character.description}
                          </span>
                        </span>
                        {selected && (
                          <span className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-ink-950 text-white">
                            <CheckIcon className="h-3 w-3" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
              <p className="mt-3 text-[11.5px] text-ink-400">
                기본 캐릭터는 관리자 페이지에서 추가·삭제·비활성화할 수 있어요.
              </p>
            </div>
          )}
        </div>
      )}

      {brief.characterMode === 'none' && (
        <div className="rounded-xl border border-ink-100 bg-white px-4 py-3 text-[12.5px] text-ink-500">
          캐릭터 없이 월드 오브젝트와 배경만으로 3가지 구도를 만듭니다.
        </div>
      )}

    </div>
  );
}
