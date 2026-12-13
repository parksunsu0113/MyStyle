import { describe, expect, it } from 'vitest';
import { createSingleFlight } from './single-flight';

describe('createSingleFlight', () => {
  it('진행 중일 때 다시 부르면 실행하지 않고 false를 돌려준다', async () => {
    const guard = createSingleFlight();
    let calls = 0;
    let release!: () => void;
    const job = () => new Promise<void>((r) => { calls++; release = r; });
    const first = guard.run(job);
    const second = guard.run(job);
    expect(calls).toBe(1);
    release();
    expect(await first).toBe(true);
    expect(await second).toBe(false);
  });
  it('끝나면(실패해도) 다시 실행할 수 있다', async () => {
    const guard = createSingleFlight();
    await guard.run(async () => { throw new Error('x'); }).catch(() => {});
    let ran = false;
    await guard.run(async () => { ran = true; });
    expect(ran).toBe(true);
  });
});
