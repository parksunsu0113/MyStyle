import { beforeEach, describe, expect, it, vi } from 'vitest';
import sharp from 'sharp';

const { generateImage } = vi.hoisted(() => ({ generateImage: vi.fn() }));
vi.mock('@/lib/ai/image', () => ({ generateImage }));
vi.mock('@/lib/ai/vision', () => ({ analyzeImage: vi.fn() }));

import { MAX_INPUT_PIXELS, makeProductImage } from './scan';

beforeEach(() => vi.clearAllMocks());

describe('makeProductImage — 픽셀 수 제한 (최종 리뷰)', () => {
  it('상한을 넘는 해상도의 사진은 Cloudflare를 부르지 않고 실패', async () => {
    expect(MAX_INPUT_PIXELS).toBeLessThanOrEqual(40_000_000);
    const side = Math.ceil(Math.sqrt(MAX_INPUT_PIXELS)) + 1;
    const huge = await sharp({ create: { width: side, height: side, channels: 3, background: '#fff' } })
      .png({ compressionLevel: 9 })
      .toBuffer();
    await expect(makeProductImage(huge)).rejects.toThrow();
    expect(generateImage).not.toHaveBeenCalled();
  });
});
