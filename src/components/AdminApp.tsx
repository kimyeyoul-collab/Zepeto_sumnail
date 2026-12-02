'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Header from './Header';
import { Badge, Button, CheckIcon, LockIcon, Switch, TrashIcon, UploadZone, XIcon } from './ui';
import {
  ADMIN_PIN,
  addAsset,
  addCharacter,
  isAdminAuthed,
  loadAssets,
  loadCharacters,
  removeAsset,
  removeCharacter,
  resetCharacters,
  setAdminAuthed,
  updateAsset,
  updateCharacter,
} from '@/lib/store';
import { ASSET_CATEGORIES, type AssetCategory, type DesignAsset, type PresetCharacter } from '@/lib/types';

type Tab = 'characters' | 'assets';

export default function AdminApp() {
  const [authed, setAuthed] = useState(false);
  const [checked, setChecked] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('characters');
  const [characters, setCharacters] = useState<PresetCharacter[]>([]);
  const [assets, setAssets] = useState<DesignAsset[]>([]);
  const [toast, setToast] = useState<{ message: string; tone: 'ok' | 'error' } | null>(null);

  useEffect(() => {
    setAuthed(isAdminAuthed());
    setCharacters(loadCharacters());
    setAssets(loadAssets());
    setChecked(true);
  }, []);

  const notify = (message: string, tone: 'ok' | 'error' = 'ok') => {
    setToast({ message, tone });
    window.setTimeout(() => setToast(null), 2600);
  };

  const login = (event: React.FormEvent) => {
    event.preventDefault();
    if (pin.trim() === ADMIN_PIN) {
      setAdminAuthed(true);
      setAuthed(true);
      setPinError(null);
      setPin('');
    } else {
      setPinError('PIN이 맞지 않아요. 다시 확인해 주세요.');
    }
  };

  const logout = () => {
    setAdminAuthed(false);
    setAuthed(false);
    setPin('');
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        {!authed ? (
          <div className="page-wrap flex min-h-[calc(100vh-64px)] items-center justify-center py-12">
            <div className="w-full max-w-[420px]">
              <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-card sm:p-7">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-ink-950 text-accent-300">
                  <LockIcon className="h-5 w-5" />
                </span>
                <h1 className="mt-4 text-[20px] font-bold tracking-tight text-ink-950">관리자 로그인</h1>
                <p className="mt-1 text-[12.5px] leading-relaxed text-ink-500">
                  기본 캐릭터와 디자인 에셋을 관리합니다. 크리에이터 화면과 분리된 공간이에요.
                </p>

                <form onSubmit={login} className="mt-5 space-y-3">
                  <div>
                    <label htmlFor="admin-pin" className="label">
                      관리자 PIN
                    </label>
                    <input
                      id="admin-pin"
                      type="password"
                      inputMode="text"
                      autoComplete="current-password"
                      className="input mt-2 tracking-[0.3em]"
                      placeholder="••••••••"
                      value={pin}
                      onChange={(event) => {
                        setPin(event.target.value);
                        setPinError(null);
                      }}
                      data-testid="admin-pin"
                    />
                    {pinError && <p className="mt-2 text-[12px] font-medium text-red-600">{pinError}</p>}
                  </div>
                  <Button type="submit" full size="lg" data-testid="admin-login">
                    입장하기
                  </Button>
                </form>

                <div className="mt-4 rounded-xl bg-ink-50 px-3 py-2.5 text-[11.5px] leading-relaxed text-ink-500">
                  <p className="font-semibold text-ink-700">데모 PIN: admin1234</p>
                  <p className="mt-0.5">
                    테스트용 기본값입니다. 운영 시 <code className="rounded bg-white px-1 py-0.5 text-[10.5px]">NEXT_PUBLIC_ADMIN_PIN</code>
                    환경변수로 바꿀 수 있어요.
                  </p>
                </div>

                <Link href="/" className="mt-4 block text-center text-[12px] font-semibold text-ink-400 hover:text-ink-800">
                  ← 스튜디오로 돌아가기
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="page-wrap py-8 md:py-10">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent-600">Admin</span>
                <h1 className="mt-1 text-[24px] font-bold tracking-tight text-ink-950">캐릭터·에셋 관리</h1>
                <p className="mt-1 text-[13px] text-ink-500">
                  여기서 저장한 내용은 이 브라우저의 스튜디오에 즉시 반영됩니다.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link href="/">
                  <Button variant="secondary" size="sm">스튜디오로</Button>
                </Link>
                <Button variant="ghost" size="sm" onClick={logout}>
                  로그아웃
                </Button>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-1 border-b border-ink-100">
              {[
                { id: 'characters' as const, label: '기본 캐릭터', count: characters.length },
                { id: 'assets' as const, label: '디자인 에셋', count: assets.length },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  data-testid={`admin-tab-${item.id}`}
                  className={`focus-ring -mb-px flex items-center gap-1.5 border-b-2 px-3 py-3 text-[13px] font-semibold transition ${
                    tab === item.id
                      ? 'border-ink-950 text-ink-950'
                      : 'border-transparent text-ink-400 hover:text-ink-700'
                  }`}
                >
                  {item.label}
                  <span className={`rounded-full px-1.5 py-0.5 text-[10.5px] ${tab === item.id ? 'bg-ink-950 text-white' : 'bg-ink-100 text-ink-500'}`}>
                    {item.count}
                  </span>
                </button>
              ))}
            </div>

            {tab === 'characters' ? (
              <CharactersPanel
                characters={characters}
                onChange={(next) => setCharacters(next)}
                notify={notify}
              />
            ) : (
              <AssetsPanel assets={assets} onChange={(next) => setAssets(next)} notify={notify} />
            )}
          </div>
        )}
      </main>

      {toast && (
        <div
          className={`fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full px-4 py-2.5 text-[12px] font-semibold shadow-lift ${
            toast.tone === 'error' ? 'bg-red-600 text-white' : 'bg-ink-950 text-white'
          }`}
          role="status"
        >
          {toast.message}
        </div>
      )}
      {checked && !authed && (
        <p className="pb-6 text-center text-[11px] text-ink-300">관리자 기능은 이 브라우저에만 저장됩니다.</p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------- characters */

function CharactersPanel({
  characters,
  onChange,
  notify,
}: {
  characters: PresetCharacter[];
  onChange: (next: PresetCharacter[]) => void;
  notify: (message: string, tone?: 'ok' | 'error') => void;
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<{ src: string; name: string; width: number; height: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  const submit = () => {
    if (!name.trim()) {
      setError('캐릭터 이름을 입력해 주세요.');
      return;
    }
    if (!image) {
      setError('캐릭터 이미지를 올려 주세요.');
      return;
    }
    try {
      addCharacter({ name, description, image: image.src });
      onChange(loadCharacters());
      setName('');
      setDescription('');
      setImage(null);
      setError(null);
      notify('기본 캐릭터를 추가했어요.');
    } catch (err) {
      notify(err instanceof Error ? err.message : '저장하지 못했어요.', 'error');
    }
  };

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start">
      <div className="rounded-3xl border border-ink-100 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[14px] font-bold text-ink-950">캐릭터 추가</h2>
          <Badge>Step 2에 노출</Badge>
        </div>
        <div className="mt-4 space-y-3">
          <div>
            <label htmlFor="char-name" className="label">이름</label>
            <input
              id="char-name"
              className="input mt-2"
              placeholder="예) 코코"
              value={name}
              maxLength={20}
              onChange={(event) => {
                setName(event.target.value);
                setError(null);
              }}
              data-testid="admin-char-name"
            />
          </div>
          <div>
            <label htmlFor="char-desc" className="label">설명</label>
            <input
              id="char-desc"
              className="input mt-2"
              placeholder="예) 민트 후드의 장난꾸러기"
              value={description}
              maxLength={60}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>
          <div>
            <span className="label">이미지</span>
            <div className="mt-2">
              <UploadZone
                value={image}
                onChange={setImage}
                title="캐릭터 이미지 올리기"
                hint="PNG(투명 배경 권장) · JPG · WEBP / 10MB 이하"
                compact
                testId="admin-char-upload"
              />
            </div>
          </div>
          {error && <p className="text-[12px] font-medium text-red-600">{error}</p>}
          <Button full onClick={submit} data-testid="admin-char-add">
            캐릭터 추가
          </Button>
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <p className="text-[12.5px] font-semibold text-ink-700">
            등록된 캐릭터 <span className="text-ink-400">{characters.length}개</span>
          </p>
          <ResetCharactersButton
            onReset={() => {
              resetCharacters();
              onChange(loadCharacters());
              notify('기본 캐릭터를 초기값으로 되돌렸어요.');
            }}
          />
        </div>
        <div className="space-y-2">
          {characters.map((character) => (
            <div key={character.id} className="flex items-center gap-3 rounded-2xl border border-ink-100 bg-white p-3">
              <div className="checker grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-ink-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={character.image} alt={character.name} className="h-full w-full object-contain" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-[13px] font-semibold text-ink-950">
                  {character.name}
                  {character.builtin && <span className="rounded bg-ink-100 px-1.5 py-0.5 text-[9.5px] font-semibold text-ink-500">기본</span>}
                  {!character.active && <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[9.5px] font-semibold text-amber-700">비활성</span>}
                </p>
                <p className="mt-0.5 truncate text-[11.5px] text-ink-400">{character.description || '설명 없음'}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Switch
                  checked={character.active}
                  label={`${character.name} 활성화`}
                  onChange={(next) => {
                    updateCharacter(character.id, { active: next });
                    onChange(loadCharacters());
                    notify(next ? `${character.name} 활성화` : `${character.name} 비활성화`);
                  }}
                />
                {pendingDelete === character.id ? (
                  <div className="flex items-center gap-1">
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => {
                        removeCharacter(character.id);
                        onChange(loadCharacters());
                        setPendingDelete(null);
                        notify('캐릭터를 삭제했어요.');
                      }}
                      data-testid={`admin-char-delete-confirm-${character.id}`}
                    >
                      삭제
                    </Button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(null)}
                      aria-label="삭제 취소"
                      className="grid h-8 w-8 place-items-center rounded-lg text-ink-400 hover:bg-ink-50"
                    >
                      <XIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPendingDelete(character.id)}
                    aria-label={`${character.name} 삭제`}
                    className="focus-ring grid h-8 w-8 place-items-center rounded-lg text-ink-300 hover:bg-red-50 hover:text-red-600"
                    data-testid={`admin-char-delete-${character.id}`}
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
          {characters.length === 0 && (
            <div className="rounded-2xl border border-dashed border-ink-200 bg-white px-4 py-10 text-center text-[12.5px] text-ink-400">
              등록된 캐릭터가 없어요. 왼쪽에서 추가해 주세요.
            </div>
          )}
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-ink-400">
          비활성화한 캐릭터는 크리에이터 화면의 기본 캐릭터 목록에서 숨겨집니다. 삭제한 기본 캐릭터는 ‘기본값 복원’으로 되돌릴 수 있어요.
        </p>
      </div>
    </div>
  );
}

function ResetCharactersButton({ onReset }: { onReset: () => void }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const timer = window.setTimeout(() => setArmed(false), 3000);
    return () => window.clearTimeout(timer);
  }, [armed]);
  return (
    <button
      type="button"
      onClick={() => (armed ? onReset() : setArmed(true))}
      className="text-[11.5px] font-semibold text-ink-400 hover:text-ink-800"
    >
      {armed ? '한 번 더 누르면 복원' : '기본값 복원'}
    </button>
  );
}

/* ------------------------------------------------------------------ assets */

function AssetsPanel({
  assets,
  onChange,
  notify,
}: {
  assets: DesignAsset[];
  onChange: (next: DesignAsset[]) => void;
  notify: (message: string, tone?: 'ok' | 'error') => void;
}) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<AssetCategory>('decor');
  const [image, setImage] = useState<{ src: string; name: string; width: number; height: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | AssetCategory>('all');

  const filtered = useMemo(
    () => (filter === 'all' ? assets : assets.filter((asset) => asset.category === filter)),
    [assets, filter],
  );

  const submit = () => {
    if (!name.trim()) {
      setError('에셋 이름을 입력해 주세요.');
      return;
    }
    if (!image) {
      setError('이미지를 올려 주세요.');
      return;
    }
    try {
      addAsset({ name, category, image: image.src });
      onChange(loadAssets());
      setName('');
      setImage(null);
      setError(null);
      notify('디자인 에셋을 추가했어요.');
    } catch (err) {
      notify(err instanceof Error ? err.message : '저장하지 못했어요.', 'error');
    }
  };

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start">
      <div className="rounded-3xl border border-ink-100 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[14px] font-bold text-ink-950">에셋 업로드</h2>
          <Badge tone="accent">활성 시 합성에 사용</Badge>
        </div>
        <div className="mt-4 space-y-3">
          <div>
            <label htmlFor="asset-name" className="label">에셋 이름</label>
            <input
              id="asset-name"
              className="input mt-2"
              placeholder="예) 반짝이 스티커"
              value={name}
              maxLength={30}
              onChange={(event) => {
                setName(event.target.value);
                setError(null);
              }}
              data-testid="admin-asset-name"
            />
          </div>
          <div>
            <span className="label">카테고리</span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ASSET_CATEGORIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCategory(item.id)}
                  className={`focus-ring rounded-full border px-3 py-1.5 text-[11.5px] font-semibold transition ${
                    category === item.id
                      ? 'border-ink-950 bg-ink-950 text-white'
                      : 'border-ink-200 bg-white text-ink-500 hover:border-ink-300'
                  }`}
                  data-testid={`asset-category-${item.id}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="label">이미지</span>
            <div className="mt-2">
              <UploadZone
                value={image}
                onChange={setImage}
                title="에셋 이미지 올리기"
                hint="PNG · JPG · WEBP / 10MB 이하"
                compact
                testId="admin-asset-upload"
              />
            </div>
          </div>
          {error && <p className="text-[12px] font-medium text-red-600">{error}</p>}
          <Button full onClick={submit} data-testid="admin-asset-add">
            에셋 추가
          </Button>
          <p className="text-[10.5px] leading-relaxed text-ink-400">
            활성화한 <b className="font-semibold text-ink-600">장식·소품</b> 에셋은 시안에 스티커로 합성되고,
            <b className="font-semibold text-ink-600"> 배경</b> 에셋은 월드 캡처가 없을 때 시안 2의 배경으로 쓰입니다.
          </p>
        </div>
      </div>

      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[12.5px] font-semibold text-ink-700">
            등록된 에셋 <span className="text-ink-400">{assets.length}개</span>
          </p>
          <div className="flex flex-wrap gap-1">
            {[{ id: 'all' as const, label: '전체' }, ...ASSET_CATEGORIES].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                  filter === item.id ? 'bg-ink-950 text-white' : 'bg-white text-ink-400 hover:text-ink-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ink-200 bg-white px-4 py-16 text-center text-[12.5px] text-ink-400">
            해당 카테고리에 등록된 에셋이 없어요.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {filtered.map((asset) => (
              <div key={asset.id} className="overflow-hidden rounded-2xl border border-ink-100 bg-white">
                <div className="checker relative aspect-square w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={asset.image} alt={asset.name} className="h-full w-full object-contain" />
                  <span className="absolute left-2 top-2 rounded-full bg-white/90 px-1.5 py-0.5 text-[9.5px] font-semibold text-ink-600">
                    {ASSET_CATEGORIES.find((c) => c.id === asset.category)?.label}
                  </span>
                </div>
                <div className="p-2.5">
                  <p className="truncate text-[12px] font-semibold text-ink-900">{asset.name}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <Switch
                      checked={asset.active}
                      label={`${asset.name} 활성화`}
                      onChange={(next) => {
                        updateAsset(asset.id, { active: next });
                        onChange(loadAssets());
                        notify(next ? `${asset.name} 활성화` : `${asset.name} 비활성화`);
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        removeAsset(asset.id);
                        onChange(loadAssets());
                        notify('에셋을 삭제했어요.');
                      }}
                      aria-label={`${asset.name} 삭제`}
                      className="focus-ring grid h-7 w-7 place-items-center rounded-lg text-ink-300 hover:bg-red-50 hover:text-red-600"
                    >
                      <TrashIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="mt-4 flex items-center gap-1.5 rounded-xl bg-ink-50 px-3 py-2.5 text-[11px] text-ink-500">
          <CheckIcon className="h-3.5 w-3.5 text-accent-600" />
          변경 사항은 localStorage에 저장되어 스튜디오 Step 2·시안 생성에 바로 반영됩니다.
        </div>
      </div>
    </div>
  );
}
