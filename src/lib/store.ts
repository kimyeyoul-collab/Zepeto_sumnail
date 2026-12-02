import { withBasePath } from './base-path';
import type { DesignAsset, PresetCharacter } from './types';

const CHARACTERS_KEY = 'zts.characters.v1';
const ASSETS_KEY = 'zts.assets.v1';
const CHARACTERS_EVENT = 'zts:characters-changed';
const ASSETS_EVENT = 'zts:assets-changed';

export const DEFAULT_CHARACTERS: PresetCharacter[] = [
  {
    id: 'char_momo',
    name: '모모',
    description: '말랑한 곰 후드와 민트 패딩. 밝고 장난기 많은 점프월드 캐릭터.',
    image: withBasePath('/characters/momo.png'),
    accent: '#93D6C4',
    active: true,
    builtin: true,
  },
  {
    id: 'char_luna',
    name: '루나',
    description: '고양이 귀와 네이비 코트. 새벽 감성 역할극에 어울리는 캐릭터.',
    image: withBasePath('/characters/luna.png'),
    accent: '#B9B2EC',
    active: true,
    builtin: true,
  },
  {
    id: 'char_bit',
    name: '비트',
    description: '초록 스크린 얼굴의 미니 로봇. 병맛·SF 월드에 잘 맞아요.',
    image: withBasePath('/characters/bit.png'),
    accent: '#6FE0AC',
    active: true,
    builtin: true,
  },
  {
    id: 'char_haru',
    name: '하루',
    description: '긴 토끼 귀 후드의 복슬복슬 캐릭터. 포근한 힐링 월드용.',
    image: withBasePath('/characters/haru.png'),
    accent: '#FFB98D',
    active: true,
    builtin: true,
  },
];

export const newId = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

function emit(eventName: string) {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(eventName));
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 용량 초과 시 마지막 변경만 되돌립니다.
    throw new Error('저장 공간이 부족해요. 이미지를 조금 더 작게 올려 주세요.');
  }
}

/* ---------------------------------------------------------------- 캐릭터 */

export function loadCharacters(): PresetCharacter[] {
  const stored = readJson<PresetCharacter[] | null>(CHARACTERS_KEY, null);
  if (!stored) return DEFAULT_CHARACTERS;
  return stored;
}

export function saveCharacters(list: PresetCharacter[]) {
  writeJson(CHARACTERS_KEY, list);
  emit(CHARACTERS_EVENT);
}

export function addCharacter(input: {
  name: string;
  description: string;
  image: string;
  accent?: string;
}): PresetCharacter {
  const character: PresetCharacter = {
    id: newId('char'),
    name: input.name.trim(),
    description: input.description.trim(),
    image: input.image,
    accent: input.accent || '#35CE8C',
    active: true,
    builtin: false,
  };
  saveCharacters([...loadCharacters(), character]);
  return character;
}

export function updateCharacter(id: string, patch: Partial<PresetCharacter>) {
  saveCharacters(loadCharacters().map((c) => (c.id === id ? { ...c, ...patch } : c)));
}

export function removeCharacter(id: string) {
  saveCharacters(loadCharacters().filter((c) => c.id !== id));
}

export function resetCharacters() {
  saveCharacters(DEFAULT_CHARACTERS);
}

export function subscribeCharacters(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => listener();
  window.addEventListener(CHARACTERS_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(CHARACTERS_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

/* ---------------------------------------------------------------- 에셋 */

export function loadAssets(): DesignAsset[] {
  return readJson<DesignAsset[]>(ASSETS_KEY, []);
}

export function saveAssets(list: DesignAsset[]) {
  writeJson(ASSETS_KEY, list);
  emit(ASSETS_EVENT);
}

export function addAsset(input: {
  name: string;
  category: DesignAsset['category'];
  image: string;
}): DesignAsset {
  const asset: DesignAsset = {
    id: newId('asset'),
    name: input.name.trim(),
    category: input.category,
    image: input.image,
    active: true,
    createdAt: Date.now(),
  };
  saveAssets([asset, ...loadAssets()]);
  return asset;
}

export function updateAsset(id: string, patch: Partial<DesignAsset>) {
  saveAssets(loadAssets().map((a) => (a.id === id ? { ...a, ...patch } : a)));
}

export function removeAsset(id: string) {
  saveAssets(loadAssets().filter((a) => a.id !== id));
}

export function subscribeAssets(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => listener();
  window.addEventListener(ASSETS_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(ASSETS_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

/* ---------------------------------------------------------------- 관리자 세션 */

export const ADMIN_PIN = process.env.NEXT_PUBLIC_ADMIN_PIN || 'admin1234';
const ADMIN_KEY = 'zts.admin.session';

export function isAdminAuthed(): boolean {
  if (typeof window === 'undefined') return false;
  return window.sessionStorage.getItem(ADMIN_KEY) === '1';
}

export function setAdminAuthed(value: boolean) {
  if (typeof window === 'undefined') return;
  if (value) window.sessionStorage.setItem(ADMIN_KEY, '1');
  else window.sessionStorage.removeItem(ADMIN_KEY);
}
