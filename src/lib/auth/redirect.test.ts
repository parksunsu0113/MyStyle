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
