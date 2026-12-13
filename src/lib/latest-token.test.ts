import { describe, expect, it } from 'vitest';
import { createLatestToken } from './latest-token';

describe('createLatestToken', () => {
  it('새 작업을 시작하면 이전 작업의 결과는 버린다', () => {
    const t = createLatestToken();
    const a = t.next();
    const b = t.next();
    expect(t.isCurrent(a)).toBe(false);
    expect(t.isCurrent(b)).toBe(true);
  });
  it('취소하면 진행 중이던 작업의 결과도 버린다', () => {
    const t = createLatestToken();
    const a = t.next();
    t.cancel();
    expect(t.isCurrent(a)).toBe(false);
  });
});
