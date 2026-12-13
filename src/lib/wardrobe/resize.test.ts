import { describe, expect, it } from 'vitest';
import { fitWithin, needsResize, RESIZE_MAX_SIDE } from './resize';

describe('사진 줄이기 계산', () => {
  it('긴 변을 최대 크기에 맞추고 비율을 지킨다', () => {
    expect(RESIZE_MAX_SIDE).toBe(1600);
    expect(fitWithin(4000, 3000, 1600)).toEqual({ width: 1600, height: 1200 });
    expect(fitWithin(3000, 4000, 1600)).toEqual({ width: 1200, height: 1600 });
  });
  it('이미 작으면 그대로', () => {
    expect(fitWithin(800, 600, 1600)).toEqual({ width: 800, height: 600 });
  });
  it('4MB 넘는 JPG/PNG/WEBP, 또는 아이폰 HEIC만 줄인다', () => {
    expect(needsResize({ size: 5 * 1024 * 1024, type: 'image/jpeg' })).toBe(true);
    expect(needsResize({ size: 1024, type: 'image/jpeg' })).toBe(false);
    expect(needsResize({ size: 1024, type: 'image/heic' })).toBe(true);
    expect(needsResize({ size: 5 * 1024 * 1024, type: 'application/pdf' })).toBe(false);
  });
});
