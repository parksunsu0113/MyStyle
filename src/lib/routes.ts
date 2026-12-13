/**
 * 앱 메뉴와 경로 정의 (이가흔 src/types/routes.ts 이식)
 */
export type PageRoute = 'home' | 'coordi' | 'history' | 'preference' | 'wardrobe' | 'profile';

export interface NavItem {
  id: PageRoute;
  label: string;
  path: string;
  fullTitle: string;
}

export const ROUTES: NavItem[] = [
  { id: 'home', label: '홈', path: '/', fullTitle: '홈' },
  { id: 'coordi', label: '코디', path: '/coordi', fullTitle: '코디 (AI 코디 추천)' },
  { id: 'history', label: '코디기록', path: '/history', fullTitle: '코디기록 (내 코디 아카이브)' },
  { id: 'preference', label: '호불호', path: '/preference', fullTitle: '호불호 (스타일 취향 분석)' },
  { id: 'wardrobe', label: '옷장', path: '/wardrobe', fullTitle: '옷장 (나의 옷장 관리)' },
  { id: 'profile', label: '프로필', path: '/profile', fullTitle: '프로필 (사용자 정보 설정)' },
];

/** 로그인해야 들어갈 수 있는 경로 */
export const PROTECTED_PATHS: string[] = ROUTES.filter((r) => r.id !== 'home').map((r) => r.path);

/** 상단 검색창: 메뉴 이름·제목에 검색어가 들어간 첫 메뉴 */
export function findRouteByQuery(query: string): NavItem | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  return (
    ROUTES.find((r) => r.label.toLowerCase().includes(q) || r.fullTitle.toLowerCase().includes(q)) ?? null
  );
}
