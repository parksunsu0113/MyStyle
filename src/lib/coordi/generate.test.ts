import { describe, expect, it, vi } from 'vitest';
import { createCoordi, type CoordiDeps } from './generate';
import { buildPrompts } from './prompts';
import { AiError } from '@/lib/ai/errors';
import { fillMissing } from '@/lib/body/estimate';
import type { BodyInfo } from '@/lib/body/limits';
import type { SelectedPlace } from './types';

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);

const body: BodyInfo = {
  gender: 'female',
  height: 162,
  weight: 54,
  shoulderWidth: 38,
  thigh: null,
  chest: null,
  waist: 66,
  arm: null,
  shoeSize: 240,
};

const place: SelectedPlace = {
  id: 'p1',
  placeName: '북한산',
  categoryName: '등산 · 자연',
  lat: 37.6584,
  lng: 126.977,
};

const rec = {
  top: '네이비 기능성 반팔',
  bottom: '블랙 트레킹 팬츠',
  outer: '라이트 윈드브레이커',
  shoes: '경량 트레킹화',
  accessories: '캡 모자',
  reason: '등산에 맞춘 활동성 위주 구성입니다.',
};

function fakeSupabase(opts: { uploadError?: unknown; insertError?: unknown } = {}) {
  const upload = vi.fn().mockResolvedValue({ data: { path: 'x' }, error: opts.uploadError ?? null });
  const remove = vi.fn().mockResolvedValue({ data: [], error: null });
  const createSignedUrl = vi.fn().mockResolvedValue({ data: { signedUrl: 'https://signed.example/img' }, error: null });
  const storageFrom = vi.fn(() => ({ upload, remove, createSignedUrl }));
  const insert = vi.fn().mockResolvedValue({ error: opts.insertError ?? null });
  const from = vi.fn(() => ({ insert }));
  return { client: { storage: { from: storageFrom }, from }, upload, remove, createSignedUrl, storageFrom, insert, from };
}

function makeDeps(sb: ReturnType<typeof fakeSupabase>, over: Partial<CoordiDeps> = {}): CoordiDeps {
  return {
    supabase: sb.client as unknown as CoordiDeps['supabase'],
    userId: 'user-1',
    body,
    generateJson: vi.fn().mockResolvedValue({ recommendation: rec, imagePromptEn: 'mannequin prompt' }) as CoordiDeps['generateJson'],
    generateImage: vi.fn().mockResolvedValue(PNG),
    newId: () => 'coordi-1',
    ...over,
  };
}

describe('createCoordi', () => {
  it('정상: 이미지를 coordi-images/{uid}/{id}.png에 올리고 기록을 저장', async () => {
    const sb = fakeSupabase();
    const deps = makeDeps(sb);
    const result = await createCoordi(deps, place);

    expect(sb.storageFrom).toHaveBeenCalledWith('coordi-images');
    expect(sb.upload).toHaveBeenCalledWith('user-1/coordi-1.png', PNG, expect.objectContaining({ contentType: 'image/png' }));
    expect(deps.generateImage).toHaveBeenCalledWith('mannequin prompt', { width: 576, height: 1024 });

    expect(sb.from).toHaveBeenCalledWith('coordi_history');
    const row = sb.insert.mock.calls[0][0];
    expect(row).toMatchObject({
      id: 'coordi-1',
      user_id: 'user-1',
      place_name: '북한산',
      category_name: '등산 · 자연',
      place_lat: 37.6584,
      place_lng: 126.977,
      recommendation: rec,
      image_path: 'user-1/coordi-1.png',
    });
    expect(row.body_snapshot.estimated).toEqual(['thigh', 'chest', 'arm']);
    expect(row.body_snapshot.height).toBe(162);
    expect(row.body_snapshot.waist).toBe(66);

    expect(result).toEqual({ id: 'coordi-1', recommendation: rec, imageUrl: 'https://signed.example/img' });
  });

  it('이미지 생성 실패(IMAGE_FAILED): 글만 저장, image_path null, imageUrl null', async () => {
    const sb = fakeSupabase();
    const deps = makeDeps(sb, { generateImage: vi.fn().mockRejectedValue(new AiError('IMAGE_FAILED')) });
    const result = await createCoordi(deps, place);

    expect(sb.upload).not.toHaveBeenCalled();
    expect(sb.insert.mock.calls[0][0].image_path).toBeNull();
    expect(result.imageUrl).toBeNull();
    expect(result.recommendation).toEqual(rec);
  });

  it('업로드 실패: 글만 저장 (image_path null)', async () => {
    const sb = fakeSupabase({ uploadError: { message: 'boom' } });
    const result = await createCoordi(makeDeps(sb), place);
    expect(sb.insert.mock.calls[0][0].image_path).toBeNull();
    expect(result.imageUrl).toBeNull();
  });

  it('Gemini 응답이 JSON이 아니면(INVALID_JSON) throw, 저장 안 함', async () => {
    const sb = fakeSupabase();
    const deps = makeDeps(sb, { generateJson: vi.fn().mockRejectedValue(new AiError('INVALID_JSON')) as CoordiDeps['generateJson'] });
    await expect(createCoordi(deps, place)).rejects.toMatchObject({ code: 'INVALID_JSON' });
    expect(sb.insert).not.toHaveBeenCalled();
    expect(sb.upload).not.toHaveBeenCalled();
  });

  it('기록 저장 실패: 올린 이미지를 지우고 throw', async () => {
    const sb = fakeSupabase({ insertError: { message: 'db down' } });
    await expect(createCoordi(makeDeps(sb), place)).rejects.toThrow();
    expect(sb.remove).toHaveBeenCalledWith(['user-1/coordi-1.png']);
  });
});

describe('buildPrompts', () => {
  it('user 프롬프트에 장소·입력 치수와 "추정" 표시 치수가 모두 들어감', () => {
    const { system, user } = buildPrompts(place, fillMissing(body));
    expect(system).toContain('imagePromptEn');
    expect(user).toContain('장소명: 북한산');
    expect(user).toContain('장소 카테고리: 등산 · 자연');
    expect(user).toContain('키: 162cm');
    expect(user).toContain('몸무게: 54kg');
    expect(user).toContain('어깨너비: 38cm');
    expect(user).toContain('허리둘레: 66cm');
    expect(user).toContain('신발 사이즈: 240mm');
    expect(user).toMatch(/허벅지둘레: \d+(\.\d+)?cm \(추정\)/);
    expect(user).toMatch(/가슴둘레: \d+(\.\d+)?cm \(추정\)/);
    expect(user).toMatch(/팔둘레: \d+(\.\d+)?cm \(추정\)/);
    expect(user).not.toContain('어깨너비: 38cm (추정)');
  });
});
