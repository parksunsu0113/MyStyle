import { beforeEach, describe, expect, it, vi } from 'vitest';

const { getApiUser, getProfileWith, consumeQuota, createCoordi } = vi.hoisted(() => ({
  getApiUser: vi.fn(),
  getProfileWith: vi.fn(),
  consumeQuota: vi.fn(),
  createCoordi: vi.fn(),
}));

vi.mock('@/lib/auth/session', () => ({ getApiUser }));
vi.mock('@/lib/profile', () => ({ getProfileWith }));
vi.mock('@/lib/usage', () => ({ consumeQuota, QUOTA: { coordinate: 20, scan: 30 } }));
vi.mock('@/lib/coordi/generate', () => ({ createCoordi }));
vi.mock('@/lib/ai/text', () => ({ generateJson: vi.fn() }));
vi.mock('@/lib/ai/image', () => ({ generateImage: vi.fn() }));

import { POST } from './route';
import { AiError } from '@/lib/ai/errors';

const place = { id: 'p1', placeName: '북한산', categoryName: '등산 · 자연', lat: 37.6, lng: 126.9 };
const profile = { gender: 'male', height: 175, weight: 70, shoulderWidth: null, thigh: null, chest: null, waist: null, arm: null, shoeSize: null };

function req(body: unknown) {
  return new Request('http://localhost/api/coordinate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  getApiUser.mockResolvedValue({ supabase: {}, user: { id: 'u1', email: 'a@b.c' } });
  getProfileWith.mockResolvedValue(profile);
  consumeQuota.mockResolvedValue(true);
  createCoordi.mockResolvedValue({ id: 'c1', recommendation: { top: 't' }, imageUrl: null });
});

describe('POST /api/coordinate', () => {
  it('로그인 안 함 → 401', async () => {
    getApiUser.mockResolvedValue(null);
    const res = await POST(req({ place }));
    expect(res.status).toBe(401);
    expect(createCoordi).not.toHaveBeenCalled();
  });

  it('프로필 없음 → 400 + needProfile', async () => {
    getProfileWith.mockResolvedValue(null);
    const res = await POST(req({ place }));
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.needProfile).toBe(true);
    expect(json.error).toBeTruthy();
    expect(consumeQuota).not.toHaveBeenCalled();
  });

  it('하루 상한 초과 → 429 + 안내 문구', async () => {
    consumeQuota.mockResolvedValue(false);
    const res = await POST(req({ place }));
    expect(res.status).toBe(429);
    expect((await res.json()).error).toBe('오늘 코디 생성 횟수(20회)를 모두 사용했어요.');
    expect(createCoordi).not.toHaveBeenCalled();
  });

  it('placeName 빈 값 → 400 (사용량 소모 안 함)', async () => {
    const res = await POST(req({ place: { ...place, placeName: '   ' } }));
    expect(res.status).toBe(400);
    expect(consumeQuota).not.toHaveBeenCalled();
  });

  it('placeName 120자 초과 → 400', async () => {
    const res = await POST(req({ place: { ...place, placeName: '가'.repeat(121) } }));
    expect(res.status).toBe(400);
  });

  it('JSON이 아닌 본문 → 400', async () => {
    const res = await POST(req('not json'));
    expect(res.status).toBe(400);
  });

  it('정상 → 200 + createCoordi 결과, 정리된 장소 전달', async () => {
    const res = await POST(req({ place: { ...place, placeName: '  북한산  ' } }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ id: 'c1', recommendation: { top: 't' }, imageUrl: null });
    expect(consumeQuota).toHaveBeenCalledWith({}, 'coordinate');
    const [deps, passedPlace] = createCoordi.mock.calls[0];
    expect(deps.userId).toBe('u1');
    expect(deps.body).toEqual(profile);
    expect(passedPlace.placeName).toBe('북한산');
  });

  it('AI 실패 → 502', async () => {
    createCoordi.mockRejectedValue(new AiError('INVALID_JSON'));
    const res = await POST(req({ place }));
    expect(res.status).toBe(502);
    expect((await res.json()).error).toBeTruthy();
  });
});
