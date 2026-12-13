import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { io } from 'next/cache';
import type { Database } from './database.types';
import { supabaseEnv } from './env';

/** 서버 컴포넌트·서버 액션·Route Handler용. 로그인한 사용자 권한으로 동작(RLS 적용) */
export async function createServerSupabase() {
  const cookieStore = await cookies();
  // 미리 가져오기(Partial Prefetching) 렌더에서는 cookies()가 풀린다. Supabase가 곧바로 Date.now()를 읽으므로 여기서 멈춘다.
  await io();
  const { url, key } = supabaseEnv();
  return createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) cookieStore.set(name, value, options);
        } catch {
          // 서버 컴포넌트에서는 쿠키를 쓸 수 없다. 세션 갱신은 proxy가 맡는다.
        }
      },
    },
  });
}

export type ServerSupabase = Awaited<ReturnType<typeof createServerSupabase>>;
