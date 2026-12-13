import { beforeEach, describe, expect, it, vi } from 'vitest';
import sharp from 'sharp';

const { getApiUser, consumeQuota, analyzeImage, generateImage } = vi.hoisted(() => ({
  getApiUser: vi.fn(),
  consumeQuota: vi.fn(),
  analyzeImage: vi.fn(),
  generateImage: vi.fn(),
}));

vi.mock('@/lib/auth/session', () => ({ getApiUser }));
vi.mock('@/lib/usage', () => ({ consumeQuota, QUOTA: { coordinate: 20, scan: 30 } }));
vi.mock('@/lib/ai/vision', () => ({ analyzeImage }));
vi.mock('@/lib/ai/image', () => ({ generateImage }));

import { POST } from './route';
import { AiError } from '@/lib/ai/errors';

let png: Buffer;

function req(file?: File) {
  const form = new FormData();
  if (file) form.append('image', file);
  return new Request('http://localhost/api/scan', { method: 'POST', body: form });
}
const pngFile = () => new File([new Uint8Array(png)], 'shirt.png', { type: 'image/png' });

beforeEach(async () => {
  vi.clearAllMocks();
  png ??= await sharp({ create: { width: 16, height: 16, channels: 3, background: '#2244aa' } }).png().toBuffer();
  getApiUser.mockResolvedValue({ supabase: {}, user: { id: 'u1', email: null } });
  consumeQuota.mockResolvedValue(true);
  analyzeImage.mockResolvedValue({ isClothing: true, name: '네이비 셔츠', feature: '긴소매, 단추', category: '기타(장신구 포함)' });
  generateImage.mockResolvedValue(png);
});

describe('POST /api/scan', () => {
  it('로그인 안 함 → 401', async () => {
    getApiUser.mockResolvedValue(null);
    const res = await POST(req(pngFile()));
    expect(res.status).toBe(401);
    expect(analyzeImage).not.toHaveBeenCalled();
  });

  it('사진 없음·GIF → 400, 사용량 소모 안 함', async () => {
    expect((await POST(req())).status).toBe(400);
    const gif = new File([new Uint8Array(10)], 'a.gif', { type: 'image/gif' });
    expect((await POST(req(gif))).status).toBe(400);
    expect(consumeQuota).not.toHaveBeenCalled();
  });

  it('하루 상한 초과 → 429', async () => {
    consumeQuota.mockResolvedValue(false);
    const res = await POST(req(pngFile()));
    expect(res.status).toBe(429);
    expect((await res.json()).error).toBe('오늘 사진 분석 횟수(30회)를 모두 사용했어요.');
    expect(consumeQuota).toHaveBeenCalledWith({}, 'scan');
    expect(analyzeImage).not.toHaveBeenCalled();
  });

  it('정상 → 분석 결과 + 상품 이미지(JPEG data URL), 기타(장신구 포함)는 기타로', async () => {
    const res = await POST(req(pngFile()));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toMatchObject({ isClothing: true, name: '네이비 셔츠', feature: '긴소매, 단추', category: '기타' });
    expect(json.productImage).toMatch(/^data:image\/jpeg;base64,/);
    const [, opts] = generateImage.mock.calls[0];
    expect(opts).toMatchObject({ width: 512, height: 512 });
    expect(Buffer.isBuffer(opts.inputImage)).toBe(true);
    expect(analyzeImage.mock.calls[0][0].mimeType).toBe('image/png');
  });

  it('이미지 생성 실패 → 200 + productImage null (분석 결과는 유지)', async () => {
    generateImage.mockRejectedValue(new AiError('IMAGE_FAILED'));
    const res = await POST(req(pngFile()));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.productImage).toBeNull();
    expect(json.name).toBe('네이비 셔츠');
  });

  it('옷이 아니면 → 200 isClothing false, 이미지 생성 안 함', async () => {
    analyzeImage.mockResolvedValue({ isClothing: false, name: '', feature: '', category: '' });
    const res = await POST(req(pngFile()));
    const json = await res.json();
    expect(json).toMatchObject({ isClothing: false, name: '', feature: '', category: '', productImage: null });
    expect(json.message).toBeTruthy();
    expect(generateImage).not.toHaveBeenCalled();
  });

  it('Gemini 실패 → 502', async () => {
    analyzeImage.mockRejectedValue(new AiError('INVALID_JSON'));
    const res = await POST(req(pngFile()));
    expect(res.status).toBe(502);
  });
});
