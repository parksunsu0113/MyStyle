import { getApiUser } from '@/lib/auth/session';
import { detectImage, isWardrobeCategory, validateUpload } from '@/lib/wardrobe/upload';
import { deleteWardrobeWith } from '@/lib/wardrobe/items';

const BUCKET = 'wardrobe-images';
const fail = (status: number, error: string) => Response.json({ error }, { status });

type Prepared = { bytes: Buffer; ext: string; contentType: string } | null;

/** 선택 파일 검증: 없으면 null, 잘못되면 오류 문구 */
async function prepare(entry: FormDataEntryValue | null): Promise<Prepared | string> {
  if (entry === null || entry === '') return null;
  if (!(entry instanceof File)) return '사진 형식이 올바르지 않습니다.';
  const check = validateUpload(entry);
  if (!check.ok) return check.error;
  const bytes = Buffer.from(await entry.arrayBuffer());
  const real = detectImage(bytes);
  if (!real) return 'JPG, PNG, WEBP 사진만 가능합니다.';
  return { bytes, ...real };
}

/** 옷 등록: 원본·상품 이미지를 wardrobe-images/{uid}/에 올리고 행 추가 */
export async function POST(request: Request) {
  const session = await getApiUser();
  if (!session) return fail(401, '로그인이 필요해요.');
  const { supabase, user } = session;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail(400, '잘못된 요청이에요.');
  }

  const name = String(form.get('name') ?? '').trim();
  const feature = String(form.get('feature') ?? '').trim();
  const category = form.get('category');
  if (name.length < 1 || name.length > 100) return fail(400, '옷 이름을 1~100자로 입력해 주세요.');
  if (feature.length > 1000) return fail(400, '옷의 특징은 1000자 이하로 입력해 주세요.');
  if (!isWardrobeCategory(category)) return fail(400, '옷 종류를 상의·하의·신발·기타 중에서 골라 주세요.');

  const original = await prepare(form.get('image'));
  if (typeof original === 'string') return fail(400, original);
  const product = await prepare(form.get('productImage'));
  if (typeof product === 'string') return fail(400, product);

  const id = crypto.randomUUID();
  const uploaded: string[] = [];
  const upload = async (file: Prepared, kind: 'original' | 'product') => {
    if (!file) return null;
    const path = `${user.id}/${id}-${kind}.${file.ext}`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, file.bytes, { contentType: file.contentType });
    if (error) throw error;
    uploaded.push(path);
    return path;
  };

  try {
    const original_image_path = await upload(original, 'original');
    const product_image_path = await upload(product, 'product');
    const { error } = await supabase.from('wardrobe_items').insert({
      id,
      user_id: user.id,
      name,
      feature,
      category,
      original_image_path,
      product_image_path,
    });
    if (error) throw error;
  } catch (e) {
    console.error('[wardrobe] 등록 실패', e);
    if (uploaded.length) await supabase.storage.from(BUCKET).remove(uploaded);
    return fail(500, '옷을 등록하지 못했어요. 잠시 후 다시 시도해 주세요.');
  }

  return Response.json({ id }, { status: 201 });
}

/** 옷 삭제: 파일 두 개와 행 */
export async function DELETE(request: Request) {
  const session = await getApiUser();
  if (!session) return fail(401, '로그인이 필요해요.');
  const id = new URL(request.url).searchParams.get('id');
  if (!id) return fail(400, '삭제할 옷을 찾을 수 없어요.');
  try {
    await deleteWardrobeWith(session.supabase, session.user.id, id);
  } catch (e) {
    console.error('[wardrobe] 삭제 실패', e);
    return fail(500, '삭제하지 못했어요. 잠시 후 다시 시도해 주세요.');
  }
  return new Response(null, { status: 204 });
}
