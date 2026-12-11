/**
 * ============================================================================
 * [파일명] src/types/routes.ts
 * [역할] 페이지 라우팅 타입 및 상단 메뉴 정보 정의 파일
 * [설명]
 *   - 앱에서 이동할 수 있는 모든 페이지 식별자(PageRoute)를 정의합니다.
 *   - 상단 내비게이션 바에 표시되는 메뉴 이름과 URL 경로 매핑 테이블을 관리합니다.
 * ============================================================================
 */

// 앱 내 이동 가능한 전체 페이지 식별자
export type PageRoute =
  | 'home'
  | 'coordi'
  | 'history'
  | 'preference'
  | 'wardrobe'
  | 'profile'
  | 'auth';

export interface NavItem {
  id: PageRoute;
  label: string;
  path: string;
  fullTitle: string;
}

// 상단 내비게이션 메뉴 목록 및 연결 경로 설정
export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: '홈', path: '/', fullTitle: '홈' },
  { id: 'coordi', label: '코디', path: '/coordi', fullTitle: '코디 (AI 코디 추천)' },
  { id: 'history', label: '코디기록', path: '/history', fullTitle: '코디기록 (내 코디 아카이브)' },
  { id: 'preference', label: '호불호', path: '/preference', fullTitle: '호불호 (스타일 취향 분석)' },
  { id: 'wardrobe', label: '옷장', path: '/wardrobe', fullTitle: '옷장 (나의 옷장 관리)' },
  { id: 'profile', label: '프로필', path: '/profile', fullTitle: '프로필 (사용자 정보 설정)' },
];

// URL 경로로 페이지 식별자를 찾기 위한 매핑 테이블
export const ROUTE_BY_PATH: Record<string, PageRoute> = {
  '/': 'home',
  '/coordi': 'coordi',
  '/history': 'history',
  '/preference': 'preference',
  '/wardrobe': 'wardrobe',
  '/profile': 'profile',
  '/auth': 'auth',
};
