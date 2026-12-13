import type { FilledBody } from '@/lib/body/estimate';
import { LIMITS, MEASURE_KEYS } from '@/lib/body/limits';
import type { OutfitRecommendation, SelectedPlace } from './types';

/** Gemini 응답 JSON 스키마 (백수민 server.ts의 출력 스키마) */
export const COORDI_SCHEMA = {
  type: 'object',
  properties: {
    recommendation: {
      type: 'object',
      properties: {
        top: { type: 'string' },
        bottom: { type: 'string' },
        outer: { type: 'string' },
        shoes: { type: 'string' },
        accessories: { type: 'string' },
        reason: { type: 'string' },
      },
      required: ['top', 'bottom', 'outer', 'shoes', 'accessories', 'reason'],
    },
    imagePromptEn: { type: 'string' },
  },
  required: ['recommendation', 'imagePromptEn'],
} as const;

export interface CoordiAiResponse {
  recommendation: OutfitRecommendation;
  imagePromptEn: string;
}

/** 백수민 server.ts 시스템 프롬프트 (그대로) */
const SYSTEM_PROMPT = `당신은 장소의 TPO(시간, 장소, 상황, 활동성, 분위기)와 신체 비율을 분석해 최적의 패션 코디를 제안하는 시니어 패션 스타일리스트이자 이미지 프롬프트 엔지니어입니다.
반드시 유효한 JSON 객체(json object)만 출력하고 마크다운 코드블록이나 부가 설명을 붙이지 마세요.

[출력 JSON 스키마]
{
  "recommendation": {
    "top": "상의 아이템 추천 (한국어, 색상·소재·실루엣 포함)",
    "bottom": "하의 아이템 추천 (한국어)",
    "outer": "겉옷 아이템 추천 (한국어, 필요 없으면 '없음(단독 착용)' 또는 가벼운 아우터)",
    "shoes": "신발 아이템 추천 (한국어)",
    "accessories": "가방/모자/액세서리 추천 (한국어)",
    "reason": "장소 TPO와 체형을 반영한 추천 이유 (한국어 2~3문장)"
  },
  "imagePromptEn": "1500자 이내의 Cloudflare FLUX용 영문 마네킹 이미지 프롬프트"
}

[imagePromptEn 작성 규칙]
1. 아래 한국어 마네킹 기준 템플릿의 대괄호([ ])를 추천한 의상과 신체 스펙으로 채운 뒤, Cloudflare FLUX(@cf/black-forest-labs/flux-1-schnell) 모델이 가장 정확히 렌더링할 수 있는 자연스러운 영문 프롬프트(1500자 이내)로 작성하세요.
2. 기준 템플릿:
"[키]cm, [몸무게]kg [성별] 마네킹, [체형 특징] 체형, [포즈: A포즈로 정면에 서 있는 전신 모습].
착장: 상의는 [상의], 하의는 [하의], 겉옷은 [겉옷], 신발은 [신발], 장신구는 [장신구] 착용.
착용 방식: 상의 밑단은 바지 안에 절대 넣어 입지 않고(no tuck-in, untucked), 허리선 아래로 자연스럽게 밖으로 빼서 착용.
스타일: [스타일: 예) 미니멀 패션 룩북, 사실적인 스튜디오 제품 사진 스타일].
신체 사이즈와 의상 핏이 자연스럽게 드러나도록 표현. 얼굴 이목구비가 없는 매끈한 라이트 그레이 톤의 패션 마네킹, 깔끔한 순백색 스튜디오 배경, 부드러운 스튜디오 조명, 발밑에 은은한 그림자, 고해상도 참고용 이미지.
이미지 비율: 9:16 세로 비율 (9:16 vertical aspect ratio), 머리부터 발끝까지 전신이 세로 화면 안에 여유 있게 들어오는 구도"
3. imagePromptEn에는 반드시 "no tuck-in, untucked", "featureless smooth light gray fashion mannequin", "pure white studio background", "9:16 vertical aspect ratio", "full body head to toe" 개념이 포함되어야 합니다.`;

const GENDER = {
  male: { label: '남성', en: 'male' },
  female: { label: '여성', en: 'female' },
} as const;

/** 백수민 resolveBodySpec의 BMI → 영문 체형 묘사 */
export function buildEn(height: number, weight: number): string {
  const m = height / 100;
  const bmi = weight / (m * m);
  if (bmi < 19) return 'slender and lean build';
  if (bmi < 23.5) return 'balanced natural build';
  if (bmi < 27) return 'solid athletic broad-shouldered build';
  return 'sturdy full-bodied build';
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export function buildPrompts(place: SelectedPlace, body: FilledBody): { system: string; user: string } {
  const v = body.values;
  const g = GENDER[v.gender];
  const measureLines = MEASURE_KEYS.map((key) => {
    const { label, unit } = LIMITS[key];
    const mark = body.estimated.includes(key) ? ' (추정)' : '';
    return `- ${label}: ${round1(v[key])}${unit}${mark}`;
  });

  const user = `장소명: ${place.placeName}
장소 카테고리: ${place.categoryName || '일반 장소'}
적용 신체 정보:
- 성별: ${g.label} (${g.en})
- 키: ${round1(v.height)}cm
- 몸무게: ${round1(v.weight)}kg
${measureLines.join('\n')}
- 체형 영문 묘사: ${buildEn(v.height, v.weight)}
("(추정)" 표시 치수는 사용자가 입력하지 않아 키·몸무게로 추정한 값입니다.)

이 장소의 분위기, 동선, 활동성에 딱 맞는 JSON 객체(recommendation, imagePromptEn)를 생성해 주세요.`;

  return { system: SYSTEM_PROMPT, user };
}

/** Gemini가 imagePromptEn을 비워 보냈을 때 쓰는 백수민 기본 마네킹 프롬프트 */
export function fallbackImagePrompt(rec: OutfitRecommendation, body: FilledBody): string {
  const v = body.values;
  return `${round1(v.height)}cm, ${round1(v.weight)}kg ${GENDER[v.gender].en} fashion mannequin, ${buildEn(v.height, v.weight)}, standing upright in a front-facing A-pose full-body stance. Wearing outfit: top is ${rec.top}, bottom is ${rec.bottom}, outerwear is ${rec.outer}, footwear is ${rec.shoes}, accessories include ${rec.accessories}. Wearing fit rule: top hem is strictly untucked and never tucked into pants (no tuck-in, untucked), hanging naturally outside below the waist line. Style: minimal fashion lookbook, realistic studio product photography. Express natural body proportions and realistic garment drape. Smooth featureless light-gray tone fashion mannequin without facial features, clean pure white studio background, soft diffused studio lighting, subtle soft shadow beneath feet, high-resolution reference image, 9:16 vertical aspect ratio, head-to-toe full body comfortably framed inside vertical canvas.`.slice(0, 1500);
}
