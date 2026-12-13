import { getApiUser } from '@/lib/auth/session';
import { consumeQuota, QUOTA } from '@/lib/usage';
import { AiError } from '@/lib/ai/errors';
import { detectImage, validateUpload } from '@/lib/wardrobe/upload';
import { analyzeClothing, makeProductImage } from '@/lib/wardrobe/scan';

const fail = (status: number, error: string) => Response.json({ error }, { status });

/** 옷 사진 분석 + 상품 이미지 생성 (조예지 app/api/scan/route.js 이식) */
export async function POST(request: Request) {
  const session = await getApiUser();
  if (!session) return fail(401, '로그인이 필요해요.');

  let image: FormDataEntryValue | null;
  try {
    image = (await request.formData()).get('image');
  } catch {
    return fail(400, '사진을 업로드해주세요.');
  }
  if (!(image instanceof File)) return fail(400, '사진을 업로드해주세요.');
  const check = validateUpload(image);
  if (!check.ok) return fail(400, check.error);
  const bytes = Buffer.from(await image.arrayBuffer());
  const real = detectImage(bytes);
  if (!real) return fail(400, 'JPG, PNG, WEBP 사진만 가능합니다.');

  if (!(await consumeQuota(session.supabase, 'scan'))) {
    return fail(429, `오늘 사진 분석 횟수(${QUOTA.scan}회)를 모두 사용했어요.`);
  }

  let analysis;
  try {
    analysis = await analyzeClothing(bytes, real.contentType);
  } catch (e) {
    console.error('[scan] 분석 실패', e instanceof AiError ? e.code : e);
    const msg =
      e instanceof AiError && e.code === 'NO_KEY'
        ? 'AI 키가 설정되지 않았어요. 관리자에게 문의해 주세요.'
        : 'AI 분석에 실패했습니다. 잠시 후 다시 시도해 주세요.';
    return fail(502, msg);
  }

  if (!analysis.isClothing) {
    return Response.json({
      isClothing: false,
      name: '',
      feature: '',
      category: '',
      productImage: null,
      message: '의상이 아니거나 분석하기 어려운 사진입니다.',
    });
  }
  if ('incomplete' in analysis) return fail(422, '의상 분석 결과가 불완전합니다. 다른 사진으로 시도해 주세요.');

  // 분석 결과는 유지하고, 이미지 생성에 실패해도 원본 사진으로 등록할 수 있게 한다.
  let productImage: string | null = null;
  try {
    productImage = await makeProductImage(bytes);
  } catch (e) {
    console.warn('[scan] 상품 이미지 생성 실패', e instanceof AiError ? e.code : e);
  }

  return Response.json({ ...analysis, productImage });
}
