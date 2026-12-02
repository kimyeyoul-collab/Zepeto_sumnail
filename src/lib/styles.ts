import type { MoodId } from './types';

export interface MoodTypography {
  font: string;
  weight: number;
  color: string;
  stroke: string | null;
  strokeWidth: number;
  shadow: string | null;
  tracking: number;
  lineHeight: number;
  align: 'center' | 'left';
  /** 문구 뒤에 깔리는 띠/패널 */
  plate: 'none' | 'pill' | 'band' | 'burst';
  plateColor: string;
}

export interface MoodPalette {
  bg: [string, string, string];
  glow: string;
  accent: string;
  accentSoft: string;
  ink: string;
  scrim: string;
  frame: string;
}

export interface MoodPreset {
  id: MoodId;
  index: number;
  label: string;
  tagline: string;
  description: string;
  palette: MoodPalette;
  typography: MoodTypography;
  directions: {
    background: string;
    lighting: string;
    material: string;
    composition: string;
    typography: string;
  };
  /** 카드에 보여줄 미니 그라데이션 */
  swatch: string;
}

const MOOD_LIST: MoodPreset[] = [
  {
    id: 'cute',
    index: 1,
    label: '귀엽게',
    tagline: '유치하고 발랄한 스타일',
    description: '파스텔 민트와 크림, 말랑한 점토 질감으로 장난감 같은 인상을 줍니다.',
    palette: {
      bg: ['#F4FFF8', '#CBEFE0', '#8DD9C2'],
      glow: '#FFFBEA',
      accent: '#FF8FA8',
      accentSoft: '#FFD9E2',
      ink: '#1D4A3E',
      scrim: 'rgba(255, 250, 240, 0.82)',
      frame: '#FFFFFF',
    },
    typography: {
      font: 'Jua',
      weight: 400,
      color: '#FFFFFF',
      stroke: '#2A6B58',
      strokeWidth: 14,
      shadow: 'rgba(42, 107, 88, 0.35)',
      tracking: 0,
      lineHeight: 1.16,
      align: 'center',
      plate: 'none',
      plateColor: 'rgba(255,255,255,0.9)',
    },
    directions: {
      background: '파스텔 민트·크림 하늘, 동글동글 구름',
      lighting: '부드러운 확산광 + 따뜻한 하이라이트',
      material: '말랑한 점토·젤리 질감',
      composition: '정면 클로즈업, 얼굴 강조',
      typography: '둥근 고딕 + 두꺼운 흰 테두리',
    },
    swatch: 'linear-gradient(135deg,#E9FFF6 0%,#A6EDCA 55%,#FFD9E2 100%)',
  },
  {
    id: 'scary',
    index: 2,
    label: '무섭게',
    tagline: '공포, 긴장감',
    description: '짙은 먹색과 핏빛 포인트, 강한 비네팅과 안개로 압박감을 만듭니다.',
    palette: {
      bg: ['#0A0B0F', '#151A22', '#2A1215'],
      glow: '#5B1418',
      accent: '#D93A3A',
      accentSoft: '#7C2026',
      ink: '#F2E9E9',
      scrim: 'rgba(6, 7, 10, 0.78)',
      frame: '#2A2F36',
    },
    typography: {
      font: 'Black Han Sans',
      weight: 400,
      color: '#F6EDED',
      stroke: '#0B0B0D',
      strokeWidth: 8,
      shadow: 'rgba(217, 58, 58, 0.55)',
      tracking: -2,
      lineHeight: 1.02,
      align: 'center',
      plate: 'band',
      plateColor: 'rgba(8, 8, 11, 0.62)',
    },
    directions: {
      background: '안개 낀 밤, 낡은 벽과 실루엣',
      lighting: '하이키 대비, 붉은 림라이트',
      material: '거친 필름 그레인, 금속 질감',
      composition: '로우 앵글, 여백의 공포',
      typography: '각진 임팩트체 + 붉은 글로우',
    },
    swatch: 'linear-gradient(135deg,#0A0B0F 0%,#1C2028 55%,#6B1A1F 100%)',
  },
  {
    id: 'clean',
    index: 3,
    label: '깔끔하게',
    tagline: '미니멀, 정돈된 디자인',
    description: '오프화이트 바탕과 얇은 선, 넉넉한 여백으로 정보가 또렷하게 읽힙니다.',
    palette: {
      bg: ['#FFFFFF', '#F3F5F7', '#E3E8EC'],
      glow: '#FFFFFF',
      accent: '#2F6BFF',
      accentSoft: '#C9D8FF',
      ink: '#111821',
      scrim: 'rgba(255, 255, 255, 0.9)',
      frame: '#DDE3E8',
    },
    typography: {
      font: 'Gowun Dodum',
      weight: 400,
      color: '#111821',
      stroke: null,
      strokeWidth: 0,
      shadow: null,
      tracking: -1,
      lineHeight: 1.22,
      align: 'center',
      plate: 'band',
      plateColor: 'rgba(255,255,255,0.94)',
    },
    directions: {
      background: '오프화이트 + 옅은 그레이 그리드',
      lighting: '균일한 스튜디오 조명, 그림자 최소',
      material: '무광 종이, 매트 플라스틱',
      composition: '3분할 그리드, 중앙 정렬',
      typography: '가벼운 고딕, 자간 좁게',
    },
    swatch: 'linear-gradient(135deg,#FFFFFF 0%,#F0F3F6 60%,#2F6BFF 100%)',
  },
  {
    id: 'silly',
    index: 4,
    label: '병맛으로',
    tagline: '유머, 과장된 연출',
    description: '형광 라임과 주황, 비뚠 구도와 만화식 강조로 웃음을 노립니다.',
    palette: {
      bg: ['#FFFBE6', '#FFE94D', '#FF9A3D'],
      glow: '#FFFFFF',
      accent: '#1FBF6B',
      accentSoft: '#B8F26B',
      ink: '#221A05',
      scrim: 'rgba(255, 251, 230, 0.86)',
      frame: '#111111',
    },
    typography: {
      font: 'Gaegu',
      weight: 700,
      color: '#FFFDF2',
      stroke: '#1A1508',
      strokeWidth: 16,
      shadow: 'rgba(0,0,0,0.28)',
      tracking: -1,
      lineHeight: 0.98,
      align: 'center',
      plate: 'burst',
      plateColor: '#FF7A1A',
    },
    directions: {
      background: '형광 라임·주황, 만화식 집중선',
      lighting: '강한 직사광, 하드 섀도',
      material: '스티커·크레파스 질감',
      composition: '비뚠 대각선, 과장된 클로즈업',
      typography: '손글씨체 + 검은 두꺼운 외곽선',
    },
    swatch: 'linear-gradient(135deg,#FFFBE6 0%,#FFE94D 50%,#FF7A1A 100%)',
  },
  {
    id: 'pretty',
    index: 5,
    label: '예쁘게',
    tagline: '감성적이고 세련된 디자인',
    description: '노을빛 그라데이션과 부드러운 빛 번짐, 명조 계열로 분위기를 잡습니다.',
    palette: {
      bg: ['#FDF6F0', '#F6D9CE', '#7C8CC4'],
      glow: '#FFE9D6',
      accent: '#E2A18A',
      accentSoft: '#F7CBB8',
      ink: '#2B2C46',
      scrim: 'rgba(30, 30, 52, 0.5)',
      frame: '#FFFFFF',
    },
    typography: {
      font: 'Gowun Batang',
      weight: 700,
      color: '#FFFFFF',
      stroke: 'rgba(43, 44, 70, 0.55)',
      strokeWidth: 5,
      shadow: 'rgba(32, 32, 60, 0.45)',
      tracking: 1,
      lineHeight: 1.3,
      align: 'center',
      plate: 'none',
      plateColor: 'rgba(255,255,255,0.2)',
    },
    directions: {
      background: '노을·새벽 그라데이션, 빛 번짐',
      lighting: '골든아워 역광, 소프트 플레어',
      material: '필름 그레인, 벨벳',
      composition: '와이드, 인물은 하단 3분할',
      typography: '명조체, 넓은 자간',
    },
    swatch: 'linear-gradient(135deg,#FDF6F0 0%,#F6D9CE 45%,#7C8CC4 100%)',
  },
  {
    id: 'princess',
    index: 6,
    label: '공주님처럼',
    tagline: '화려하고 사랑스러운 스타일',
    description: '로즈·펄·골드 장식과 방사형 빛으로 동화 속 한 장면처럼 꾸밉니다.',
    palette: {
      bg: ['#FFF6FA', '#F7D3E2', '#B98BC6'],
      glow: '#FFF1D6',
      accent: '#C8A24A',
      accentSoft: '#F3E3B8',
      ink: '#4A2340',
      scrim: 'rgba(74, 35, 64, 0.45)',
      frame: '#C8A24A',
    },
    typography: {
      font: 'Song Myung',
      weight: 400,
      color: '#FFF8E7',
      stroke: '#6C3A5C',
      strokeWidth: 8,
      shadow: 'rgba(74, 35, 64, 0.5)',
      tracking: 2,
      lineHeight: 1.22,
      align: 'center',
      plate: 'none',
      plateColor: 'rgba(255,255,255,0.4)',
    },
    directions: {
      background: '로즈·펄 그라데이션, 골드 장식',
      lighting: '방사형 빛, 반짝임 보케',
      material: '새틴·벨벳, 금박 테두리',
      composition: '중앙 대칭, 장식 프레임',
      typography: '명조 세리프 + 골드 장식선',
    },
    swatch: 'linear-gradient(135deg,#FFF6FA 0%,#F7D3E2 50%,#C8A24A 100%)',
  },
];

export const MOODS = MOOD_LIST;
export const MOOD_MAP: Record<MoodId, MoodPreset> = MOOD_LIST.reduce(
  (acc, mood) => ({ ...acc, [mood.id]: mood }),
  {} as Record<MoodId, MoodPreset>,
);

export function getMood(id: MoodId | null): MoodPreset {
  return id ? MOOD_MAP[id] : MOOD_LIST[0];
}
