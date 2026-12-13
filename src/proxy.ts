import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { decideRedirect, isPageNavigation } from '@/lib/auth/redirect';

/** 요청마다 Supabase 세션을 갱신하고, 비로그인 사용자를 보호 경로에서 로그인 화면으로 보낸다 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
          for (const [k, v] of Object.entries(headers ?? {})) response.headers.set(k, v as string);
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const loggedIn = Boolean(data?.claims?.sub);

  const path = request.nextUrl.pathname;
  if (path.startsWith('/api/')) return response; // API는 각자 401을 돌려준다
  if (!isPageNavigation(request.method, request.headers.has('next-action'))) return response; // 서버 액션은 각자 오류를 돌려준다

  const target = decideRedirect(path, loggedIn, true);
  if (target) {
    const redirect = NextResponse.redirect(new URL(target, request.url));
    for (const c of response.cookies.getAll()) redirect.cookies.set(c);
    const cacheControl = response.headers.get('cache-control');
    if (cacheControl) redirect.headers.set('cache-control', cacheControl);
    return redirect;
  }
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
