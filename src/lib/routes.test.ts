import { describe, expect, it } from 'vitest';
import { ROUTES, PROTECTED_PATHS, findRouteByQuery } from './routes';

describe('routes', () => {
  it('메뉴 경로는 홈과 기능 5개', () => {
    expect(ROUTES.map((r) => r.path)).toEqual(['/', '/coordi', '/history', '/preference', '/wardrobe', '/profile']);
  });

  it('홈과 로그인 화면은 보호 경로가 아니다', () => {
    expect(PROTECTED_PATHS).not.toContain('/');
    expect(PROTECTED_PATHS).not.toContain('/auth');
    expect(PROTECTED_PATHS).toEqual(['/coordi', '/history', '/preference', '/wardrobe', '/profile']);
  });

  it('검색어로 메뉴를 찾는다', () => {
    expect(findRouteByQuery('옷장')?.path).toBe('/wardrobe');
    expect(findRouteByQuery('  AI 코디 ')?.path).toBe('/coordi');
    expect(findRouteByQuery('없는메뉴')).toBeNull();
    expect(findRouteByQuery('  ')).toBeNull();
  });
});
