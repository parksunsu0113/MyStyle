import { PROTECTED_PATHS } from '@/lib/routes';

const isUnder = (path: string, base: string) => path === base || path.startsWith(base + '/');

export function isProtected(path: string): boolean {
  return PROTECTED_PATHS.some((p) => isUnder(path, p));
}

/**
 * 경로·로그인 여부·프로필 여부로 보낼 곳을 정한다. 이동이 필요 없으면 null.
 * proxy는 프로필을 조회하지 않으므로 hasProfile=true로 호출한다.
 */
export function decideRedirect(path: string, loggedIn: boolean, hasProfile: boolean): string | null {
  if (isUnder(path, '/auth')) return loggedIn ? '/' : null;
  if (!isProtected(path)) return null;
  if (!loggedIn) return `/auth?next=${encodeURIComponent(path)}`;
  if (!hasProfile && !isUnder(path, '/profile')) return '/profile';
  return null;
}

/** 로그인 후 돌아갈 경로: 같은 사이트 안의 경로만 허용 (외부 주소로 튕기는 것 방지) */
export function safeNext(next: unknown): string {
  // 제어 문자·공백·역슬래시는 URL 해석 때 지워지거나 /로 바뀌어 //evil.com이 될 수 있으므로 거부
  if (typeof next !== 'string' || !next.startsWith('/') || /[\x00-\x20\x7f\\]/.test(next)) return '/';
  const base = 'http://local.invalid';
  let url: URL;
  try {
    url = new URL(next, base);
  } catch {
    return '/';
  }
  if (url.origin !== base) return '/';
  return url.pathname + url.search + url.hash;
}

/** 로그인 이동(307)은 화면을 여는 GET·HEAD에만. 서버 액션 POST를 이동시키면 액션이 HTML을 받아 앱 전체 오류가 난다 */
export function isPageNavigation(method: string, isServerAction: boolean): boolean {
  return (method === 'GET' || method === 'HEAD') && !isServerAction;
}
