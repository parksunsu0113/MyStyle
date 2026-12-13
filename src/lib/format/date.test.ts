import { describe, expect, it } from 'vitest';
import { formatKstDateTime } from './date';

describe('formatKstDateTime', () => {
  it('UTC 시각을 한국 시간 "오후" 표기로 바꾼다 (서버·브라우저 결과가 같아야 함)', () => {
    expect(formatKstDateTime('2026-12-13T11:49:00Z')).toBe('2026년 12월 13일 오후 08:49');
  });
  it('자정 직후는 오전 12시로, 날짜는 한국 날짜로 넘어간다', () => {
    expect(formatKstDateTime('2026-12-31T15:05:00Z')).toBe('2027년 1월 1일 오전 12:05');
  });
  it('정오는 오후 12시', () => {
    expect(formatKstDateTime('2026-06-01T03:00:00Z')).toBe('2026년 6월 1일 오후 12:00');
  });
  it('잘못된 값이면 빈 문자열', () => {
    expect(formatKstDateTime('not a date')).toBe('');
  });
});
