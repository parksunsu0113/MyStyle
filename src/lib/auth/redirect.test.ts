import { describe, expect, it } from 'vitest';
import { decideRedirect } from './redirect';

describe('decideRedirect', () => {
  it('비로그인으로 보호 경로 → 로그인 화면 (돌아올 경로 포함)', () => {
    expect(decideRedirect('/coordi', false, false)).toBe('/auth?next=%2Fcoordi');
    expect(decideRedirect('/history/abc', false, false)).toBe('/auth?next=%2Fhistory%2Fabc');
  });
  it('비로그인으로 홈·로그인 화면 → 이동 없음', () => {
    expect(decideRedirect('/', false, false)).toBeNull();
    expect(decideRedirect('/auth', false, false)).toBeNull();
  });
  it('로그인했지만 프로필이 없으면 프로필로', () => {
    expect(decideRedirect('/coordi', true, false)).toBe('/profile');
    expect(decideRedirect('/wardrobe', true, false)).toBe('/profile');
  });
  it('프로필 화면 자체는 프로필이 없어도 그대로', () => {
    expect(decideRedirect('/profile', true, false)).toBeNull();
  });
  it('로그인 상태로 로그인 화면 → 홈', () => {
    expect(decideRedirect('/auth', true, true)).toBe('/');
  });
  it('로그인·프로필 있음 → 이동 없음', () => {
    expect(decideRedirect('/coordi', true, true)).toBeNull();
  });
});

import { safeNext } from './redirect';
describe('safeNext', () => {
  it('사이트 안 경로만 허용', () => {
    expect(safeNext('/coordi')).toBe('/coordi');
    expect(safeNext('//evil.com')).toBe('/');
    expect(safeNext('https://evil.com')).toBe('/');
    expect(safeNext('/\\evil.com')).toBe('/');
    expect(safeNext(undefined)).toBe('/');
  });
});

describe('safeNext — 제어 문자·역슬래시로 외부 이동 차단 (최종 리뷰)', () => {
  it('탭·줄바꿈·역슬래시가 섞인 경로는 외부 주소로 해석되지 않게 /로', () => {
    for (const bad of ['/\t/evil.com', '/\n/evil.com', '/\r/evil.com', '/\\/evil.com', '/ /evil.com', '\t//evil.com']) {
      const out = safeNext(bad);
      expect(new URL(out, 'http://app.test').origin).toBe('http://app.test');
    }
  });
  it('정상 경로·쿼리·해시는 유지', () => {
    expect(safeNext('/history?x=1#a')).toBe('/history?x=1#a');
  });
});

describe('isPageNavigation', () => {
  it('GET·HEAD 화면 요청만 로그인 이동 대상이다', async () => {
    const { isPageNavigation } = await import('./redirect');
    expect(isPageNavigation('GET', false)).toBe(true);
    expect(isPageNavigation('HEAD', false)).toBe(true);
  });
  it('서버 액션 POST는 이동시키지 않는다 (액션이 직접 한국어 오류를 돌려줌)', async () => {
    const { isPageNavigation } = await import('./redirect');
    expect(isPageNavigation('POST', true)).toBe(false);
    expect(isPageNavigation('POST', false)).toBe(false);
    expect(isPageNavigation('GET', true)).toBe(false);
  });
});
