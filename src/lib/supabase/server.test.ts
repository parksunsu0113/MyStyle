import { beforeEach, describe, expect, it, vi } from 'vitest';

const order = vi.hoisted(() => [] as string[]);
vi.mock('next/headers', () => ({ cookies: async () => { order.push('cookies'); return { getAll: () => [], set: () => {} }; } }));
vi.mock('next/cache', () => ({ io: async () => { order.push('io'); } }));
vi.mock('@supabase/ssr', () => ({ createServerClient: () => { order.push('client'); return {}; } }));
vi.mock('./env', () => ({ supabaseEnv: () => ({ url: 'http://x', key: 'k' }) }));

import { createServerSupabase } from './server';

describe('createServerSupabase', () => {
  beforeEach(() => { order.length = 0; });
  it('쿠키를 읽은 뒤 io()로 미리 렌더링을 멈추고 나서 클라이언트를 만든다 (Date.now 오류 방지)', async () => {
    await createServerSupabase();
    expect(order).toEqual(['cookies', 'io', 'client']);
  });
});
