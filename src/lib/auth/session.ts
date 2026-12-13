import 'server-only';
import { redirect } from 'next/navigation';
import { createServerSupabase, type ServerSupabase } from '@/lib/supabase/server';

export interface SessionUser {
  id: string;
  email: string | null;
}

async function readUser(supabase: ServerSupabase): Promise<SessionUser | null> {
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;
  return { id: claims.sub, email: (claims.email as string | undefined) ?? null };
}

/** 로그인 사용자 (없으면 null) — Navbar 등 표시용 */
export async function getSessionUser(): Promise<SessionUser | null> {
  return readUser(await createServerSupabase());
}

/** 페이지용: 로그인 안 했으면 /auth로 보낸다 */
export async function requireUser(next = '/'): Promise<{ supabase: ServerSupabase; user: SessionUser }> {
  const supabase = await createServerSupabase();
  const user = await readUser(supabase);
  if (!user) redirect(`/auth?next=${encodeURIComponent(next)}`);
  return { supabase, user };
}

/** API용: 로그인 안 했으면 null (호출한 쪽이 401 응답) */
export async function getApiUser(): Promise<{ supabase: ServerSupabase; user: SessionUser } | null> {
  const supabase = await createServerSupabase();
  const user = await readUser(supabase);
  return user ? { supabase, user } : null;
}
