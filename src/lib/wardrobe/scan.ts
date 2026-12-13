import 'server-only';
import sharp from 'sharp';
import { analyzeImage } from '@/lib/ai/vision';
import { generateImage } from '@/lib/ai/image';
import { isWardrobeCategory, type WardrobeCategory } from './upload';

/** 분석 지시문·스키마: 조예지 app/api/scan/route.js 그대로 */
const SCAN_INSTRUCTION = `
사진에 있는 물건을 분석해.

의류, 신발, 착용 가능한 장신구인지
먼저 판단해.

의상이 아니라면 isClothing은 false.
name, feature, category는 빈 문자열.

의상이라면 isClothing은 true.

name: 의상의 이름
feature: 색상, 형태, 디자인 등 특징
category: 다음 중 반드시 하나만 선택.

상의
하의
신발
기타(장신구 포함)

사진 속에서 확인할 수 없는 정보는
추측하지 마.

사진이 불명확하거나 의상이 여러 개라
대상을 특정할 수 없으면 등록을 거부해.

결과는 한국어로 작성해.
`;

const SCAN_SCHEMA = {
  type: 'object',
  properties: {
    isClothing: { type: 'boolean' },
    name: { type: 'string' },
    feature: { type: 'string' },
    category: { type: 'string', enum: ['', '상의', '하의', '신발', '기타(장신구 포함)'] },
  },
  required: ['isClothing', 'name', 'feature', 'category'],
};

/** 상품 이미지 지시문: 조예지 generate.js 그대로 */
const PRODUCT_PROMPT = `
Create a clean e-commerce product photograph
of the clothing item in the reference image.

Preserve its original colors, patterns,
shape, design and details.

Show only the clothing item.
Remove people, mannequins and background.
Center the garment on a plain white background.

Professional studio lighting.
Realistic fabric texture.
No additional clothes.
No additional accessories.
No text or watermark.
`;

type RawScan = { isClothing?: unknown; name?: unknown; feature?: unknown; category?: unknown };

export type ScanAnalysis =
  | { isClothing: false }
  | { isClothing: true; name: string; feature: string; category: WardrobeCategory }
  | { isClothing: true; incomplete: true };

/** Gemini로 사진 분석. '기타(장신구 포함)'는 DB 값 '기타'로 바꾼다 */
export async function analyzeClothing(image: Buffer, mimeType: string): Promise<ScanAnalysis> {
  const raw = await analyzeImage<RawScan>({ instruction: SCAN_INSTRUCTION, image, mimeType, schema: SCAN_SCHEMA });
  if (raw?.isClothing !== true) return { isClothing: false };
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  const feature = typeof raw.feature === 'string' ? raw.feature.trim() : '';
  const category = raw.category === '기타(장신구 포함)' ? '기타' : raw.category;
  if (!name || !feature || !isWardrobeCategory(category)) return { isClothing: true, incomplete: true };
  return { isClothing: true, name: name.slice(0, 100), feature: feature.slice(0, 1000), category };
}

/** 디코딩 허용 최대 픽셀 수 (작은 파일에 거대한 해상도를 넣어 메모리를 터뜨리는 것 방지) */
export const MAX_INPUT_PIXELS = 40_000_000;

/** 옷 사진 → 흰 배경 상품 이미지(JPEG data URL). 실패 시 예외 */
export async function makeProductImage(image: Buffer): Promise<string> {
  // 원본을 방향에 맞춰 돌리고 480px 안으로 줄여 JPEG로 (조예지 generate.js)
  const resized = await sharp(image, { limitInputPixels: MAX_INPUT_PIXELS })
    .rotate()
    .resize(480, 480, { fit: 'inside', withoutEnlargement: true })
    .jpeg()
    .toBuffer();
  const generated = await generateImage(PRODUCT_PROMPT, { width: 512, height: 512, inputImage: resized });
  const jpeg = await sharp(generated, { limitInputPixels: MAX_INPUT_PIXELS }).jpeg({ quality: 85 }).toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString('base64')}`;
}
