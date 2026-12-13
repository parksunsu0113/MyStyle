import { describe, expect, it, vi } from 'vitest';
import { consumeQuota, QUOTA } from './usage';

describe('consumeQuota', () => {
  it('RPC consume_quota를 종류만 넘겨 호출 (상한은 DB 함수 안에 고정)', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: true, error: null });
    await expect(consumeQuota({ rpc } as never, 'scan')).resolves.toBe(true);
    expect(rpc).toHaveBeenCalledWith('consume_quota', { p_kind: 'scan' });
  });
  it('상한 초과(false) → false', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: false, error: null });
    await expect(consumeQuota({ rpc } as never, 'coordinate')).resolves.toBe(false);
  });
  it('RPC 오류 → 예외', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: null, error: { message: 'x' } });
    await expect(consumeQuota({ rpc } as never, 'coordinate')).rejects.toThrow();
  });
  it('상한 값', () => {
    expect(QUOTA).toEqual({ coordinate: 20, scan: 30 });
  });
});
