import { GENRES, type GenreId, type MoodId, type WorldBrief } from './types';
import { getMood } from './styles';

/**
 * OpenAI GPT Image API 로 보낼 프롬프트 생성기.
 * 지금은 스튜디오 프리뷰 엔진(Canvas)이 실제 합성을 담당하고,
 * 서버 API 를 붙일 때 이 프롬프트를 그대로 전달하면 됩니다.
 */

const GENRE_PROMPT: Record<GenreId, string> = {
  jump: 'a vibrant ZEPETO jump world with floating obstacle platforms, coins and a start gate',
  roleplay: 'a ZEPETO role-play world interior with props that hint at a story scene',
  horror: 'a ZEPETO horror world with fog, eerie lighting and unsettling silhouettes',
  other: 'a creative ZEPETO world with an unusual, playful set',
};

const MOOD_PROMPT: Record<MoodId, string> = {
  cute: 'cute and bubbly, pastel mint and cream palette, soft toy-like clay material, rounded shapes, friendly diffused lighting',
  scary: 'dark and tense horror mood, deep charcoal and blood red accents, heavy vignette, fog, gritty film grain, dramatic rim light',
  clean: 'minimal and tidy editorial design, off-white background, thin lines, generous negative space, even studio light, restrained typography',
  silly: 'comedic meme energy, fluorescent lime and orange, exaggerated perspective, hand-drawn sticker texture, comic burst behind the title',
  pretty: 'elegant emotional mood, sunset peach and dusk violet gradient, soft flares, fine film grain, serif typography',
  princess: 'fairytale princess mood, rose and pearl palette, gold ornaments, radial sparkle lighting, symmetrical decorative frame',
};

export interface PromptOptions {
  /** 서버에서 실제 캐릭터 원본을 참조할 때 사용할 설명 */
  characterDescription?: string;
}

export function buildImagePrompt(brief: WorldBrief, options: PromptOptions = {}): string {
  const mood = brief.mood ? getMood(brief.mood) : null;
  const genre = GENRES.find((g) => g.id === brief.genre);
  const lines: string[] = [];

  lines.push('Create a 1:1 square ZEPETO world thumbnail image at 1024x1024 px.');
  lines.push(
    `World: "${brief.worldName || 'untitled world'}" — ${genre?.label || 'free genre'}${brief.description ? `. ${brief.description}` : ''}`,
  );

  if (brief.genre) lines.push(`Scene direction: ${GENRE_PROMPT[brief.genre]}.`);
  if (mood) {
    lines.push(
      `Art direction: ${MOOD_PROMPT[mood.id]}. Background: ${mood.directions.background}. Lighting: ${mood.directions.lighting}. Material: ${mood.directions.material}. Composition: ${mood.directions.composition}.`,
    );
  }

  if (brief.characterMode === 'present') {
    lines.push(
      `Main subject: the provided ZEPETO character${options.characterDescription ? ` (${options.characterDescription})` : ''}.`,
    );
    lines.push(
      'PRESERVE the character identity exactly: face, eyes, nose, mouth, hairstyle, skin tone and original art style must stay unchanged. Only adapt pose, lighting and framing.',
    );
  } else {
    lines.push('Main subject: no character. Build the thumbnail from world objects, set pieces and background only.');
  }

  if (brief.capture) {
    lines.push(
      'Use the uploaded jump-world screenshot as the authentic world reference; keep its layout recognizable while polishing lighting and colors.',
    );
  }

  if (brief.keyFeatures) lines.push(`Key features to show: ${brief.keyFeatures}.`);
  if (brief.mustInclude) lines.push(`Must include: ${brief.mustInclude}.`);
  if (brief.avoid) lines.push(`Avoid: ${brief.avoid}.`);

  if (brief.phrase && brief.textPosition !== 'none') {
    const where = brief.textPosition === 'center' ? 'centered in the middle area' : 'centered along the bottom edge';
    lines.push(
      `Render this exact Korean title text ${where}, character by character without changes: "${brief.phrase}". Do not add, translate, respell or reflow any other text.`,
    );
    if (mood) {
      lines.push(
        `Typography: ${mood.typography.font}, ${mood.directions.typography}, high contrast against the background.`,
      );
    }
  } else {
    lines.push('Do not render any text in the image.');
  }

  lines.push('No watermark, no UI chrome, no extra logos. Keep the composition readable as a small mobile thumbnail.');

  return lines.join('\n');
}

/** API 요청 본문 형태 (서버 라우트가 생기면 그대로 사용) */
export function buildPromptPayload(brief: WorldBrief) {
  return {
    model: 'gpt-image-1',
    size: '1024x1024',
    prompt: buildImagePrompt(brief),
    n: 1,
  };
}
