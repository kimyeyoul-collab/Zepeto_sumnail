export type GenreId = 'jump' | 'roleplay' | 'horror' | 'other';

export type MoodId = 'cute' | 'scary' | 'clean' | 'silly' | 'pretty' | 'princess';

export type TextPosition = 'bottom' | 'center' | 'none';

export interface ImageAsset {
  /** dataURL 또는 공개 경로 */
  src: string;
  name: string;
  width: number;
  height: number;
}

export interface WorldBrief {
  worldName: string;
  genre: GenreId | null;
  description: string;
  keyFeatures: string;
  mustInclude: string;
  avoid: string;
  /** 점프월드 화면 캡처 */
  capture: ImageAsset | null;
  characterMode: 'none' | 'present';
  characterSource: 'upload' | 'preset';
  presetCharacterId: string | null;
  /** 업로드 이미지(dataURL) 또는 프리셋 이미지 경로 */
  characterImage: ImageAsset | null;
  mood: MoodId | null;
  phrase: string;
  textPosition: TextPosition;
}

export interface PresetCharacter {
  id: string;
  name: string;
  description: string;
  image: string;
  /** 카드 강조 색 */
  accent: string;
  active: boolean;
  builtin: boolean;
}

export type AssetCategory = 'character' | 'background' | 'object' | 'decor' | 'prop';

export interface DesignAsset {
  id: string;
  name: string;
  category: AssetCategory;
  image: string;
  active: boolean;
  createdAt: number;
}

export const ASSET_CATEGORIES: { id: AssetCategory; label: string }[] = [
  { id: 'character', label: '캐릭터' },
  { id: 'background', label: '배경' },
  { id: 'object', label: '오브젝트' },
  { id: 'decor', label: '장식' },
  { id: 'prop', label: '소품' },
];

export const GENRES: {
  id: GenreId;
  code: string;
  label: string;
  hint: string;
}[] = [
  { id: 'jump', code: 'A', label: '점프월드 / 장애물 코스', hint: '점프 맵·장애물·코인' },
  { id: 'roleplay', code: 'B', label: '상황극 / 역할극', hint: '캐릭터 서사 중심' },
  { id: 'horror', code: 'C', label: '공포 / 호러', hint: '긴장감·어두운 분위기' },
  { id: 'other', code: 'D', label: '기타 / 자유 장르', hint: '자유로운 컨셉' },
];

export const createEmptyBrief = (): WorldBrief => ({
  worldName: '',
  genre: null,
  description: '',
  keyFeatures: '',
  mustInclude: '',
  avoid: '',
  capture: null,
  characterMode: 'none',
  characterSource: 'upload',
  presetCharacterId: null,
  characterImage: null,
  mood: null,
  phrase: '',
  textPosition: 'bottom',
});

export const isRoleplay = (genre: GenreId | null) => genre === 'roleplay';
