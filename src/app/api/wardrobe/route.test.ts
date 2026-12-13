import { beforeEach, describe, expect, it, vi } from 'vitest';
import sharp from 'sharp';

const { getApiUser } = vi.hoisted(() => ({ getApiUser: vi.fn() }));
vi.mock('@/lib/auth/session', () => ({ getApiUser }));

import { DELETE, POST } from './route';

let png: Buffer;
let jpg: Buffer;

function fakeSupabase(existing: { original_image_path: string | null; product_image_path: string | null } | null = null) {
  const upload = vi.fn().mockResolvedValue({ data: {}, error: null });
  const remove = vi.fn().mockResolvedValue({ data: [], error: null });
  const storageFrom = vi.fn(() => ({ upload, remove }));
  const insert = vi.fn().mockResolvedValue({ error: null });
  const deleteEqs: [string, unknown][] = [];
  const del = {
    eq: vi.fn((c: string, v: unknown) => {
      deleteEqs.push([c, v]);
      return deleteEqs.length === 2 ? Promise.resolve({ error: null }) : del;
    }),
  };
  const sel = { eq: vi.fn(() => sel), maybeSingle: vi.fn(async () => ({ data: existing, error: null })) };
  const from = vi.fn(() => ({ insert, select: vi.fn(() => sel), delete: vi.fn(() => del) }));
  return { client: { from, storage: { from: storageFrom } }, upload, remove, storageFrom, insert, deleteEqs };
}

function postReq(fields: Record<string, string | File>) {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.append(k, v);
  return new Request('http://localhost/api/wardrobe', { method: 'POST', body: form });
}

beforeEach(async () => {
  vi.clearAllMocks();
  png ??= await sharp({ create: { width: 8, height: 8, channels: 3, background: '#fff' } }).png().toBuffer();
  jpg ??= await sharp({ create: { width: 8, height: 8, channels: 3, background: '#000' } }).jpeg().toBuffer();
});

const valid = () => ({
  name: '네이비 셔츠',
  feature: '긴소매',
  category: '상의',
  image: new File([new Uint8Array(png)], 'o.png', { type: 'image/png' }),
  productImage: new File([new Uint8Array(jpg)], 'p.jpg', { type: 'image/jpeg' }),
});

describe('POST /api/wardrobe', () => {
  it('로그인 안 함 → 401', async () => {
    getApiUser.mockResolvedValue(null);
    expect((await POST(postReq(valid()))).status).toBe(401);
  });

  it('category가 4종 밖이면 400, 저장 안 함', async () => {
    const sb = fakeSupabase();
    getApiUser.mockResolvedValue({ supabase: sb.client, user: { id: 'u1', email: null } });
    const res = await POST(postReq({ ...valid(), category: '모자' }));
    expect(res.status).toBe(400);
    expect(sb.upload).not.toHaveBeenCalled();
    expect(sb.insert).not.toHaveBeenCalled();
  });

  it('이름이 비면 400', async () => {
    const sb = fakeSupabase();
    getApiUser.mockResolvedValue({ supabase: sb.client, user: { id: 'u1', email: null } });
    expect((await POST(postReq({ ...valid(), name: '  ' }))).status).toBe(400);
  });

  it('이미지 내용이 사진이 아니면 400', async () => {
    const sb = fakeSupabase();
    getApiUser.mockResolvedValue({ supabase: sb.client, user: { id: 'u1', email: null } });
    const fake = new File([new TextEncoder().encode('not an image')], 'x.png', { type: 'image/png' });
    expect((await POST(postReq({ ...valid(), image: fake }))).status).toBe(400);
    expect(sb.upload).not.toHaveBeenCalled();
  });

  it('정상 → 원본·상품 이미지를 wardrobe-images/{uid}/에 올리고 insert, 201 {id}', async () => {
    const sb = fakeSupabase();
    getApiUser.mockResolvedValue({ supabase: sb.client, user: { id: 'u1', email: null } });
    const res = await POST(postReq(valid()));
    expect(res.status).toBe(201);
    const { id } = await res.json();
    expect(id).toMatch(/^[0-9a-f-]{36}$/);

    expect(sb.storageFrom).toHaveBeenCalledWith('wardrobe-images');
    const paths = sb.upload.mock.calls.map((c) => c[0]);
    expect(paths).toEqual([`u1/${id}-original.png`, `u1/${id}-product.jpg`]);
    expect(sb.upload.mock.calls[1][2]).toMatchObject({ contentType: 'image/jpeg' });

    expect(sb.insert.mock.calls[0][0]).toEqual({
      id,
      user_id: 'u1',
      name: '네이비 셔츠',
      feature: '긴소매',
      category: '상의',
      original_image_path: `u1/${id}-original.png`,
      product_image_path: `u1/${id}-product.jpg`,
    });
  });

  it('사진 없이 직접 입력 → 파일 없이 insert', async () => {
    const sb = fakeSupabase();
    getApiUser.mockResolvedValue({ supabase: sb.client, user: { id: 'u1', email: null } });
    const { name, feature, category } = valid();
    const res = await POST(postReq({ name, feature, category }));
    expect(res.status).toBe(201);
    expect(sb.upload).not.toHaveBeenCalled();
    expect(sb.insert.mock.calls[0][0]).toMatchObject({ original_image_path: null, product_image_path: null });
  });
});

describe('DELETE /api/wardrobe', () => {
  it('파일 두 개 지우고 행 삭제 → 204', async () => {
    const sb = fakeSupabase({ original_image_path: 'u1/w1-original.png', product_image_path: 'u1/w1-product.jpg' });
    getApiUser.mockResolvedValue({ supabase: sb.client, user: { id: 'u1', email: null } });
    const res = await DELETE(new Request('http://localhost/api/wardrobe?id=w1', { method: 'DELETE' }));
    expect(res.status).toBe(204);
    expect(sb.remove).toHaveBeenCalledWith(['u1/w1-original.png', 'u1/w1-product.jpg']);
    expect(sb.deleteEqs).toEqual([
      ['id', 'w1'],
      ['user_id', 'u1'],
    ]);
  });

  it('id 없음 → 400, 비로그인 → 401', async () => {
    getApiUser.mockResolvedValue({ supabase: fakeSupabase().client, user: { id: 'u1', email: null } });
    expect((await DELETE(new Request('http://localhost/api/wardrobe', { method: 'DELETE' }))).status).toBe(400);
    getApiUser.mockResolvedValue(null);
    expect((await DELETE(new Request('http://localhost/api/wardrobe?id=w1', { method: 'DELETE' }))).status).toBe(401);
  });
});
