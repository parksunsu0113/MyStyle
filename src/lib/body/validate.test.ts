import { describe, expect, it } from 'vitest';
import { validateBody } from './validate';

const base = { gender: 'female', height: 170, weight: 65 };

describe('validateBody', () => {
  it('필수 3개만 있으면 통과하고 선택 6개는 null', () => {
    const r = validateBody(base);
    expect(r).toEqual({
      ok: true,
      value: { gender: 'female', height: 170, weight: 65, shoulderWidth: null, thigh: null, chest: null, waist: null, arm: null, shoeSize: null },
    });
  });

  it('성별이 없거나 unselected면 오류', () => {
    for (const gender of [undefined, '', 'unselected']) {
      const r = validateBody({ ...base, gender });
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.errors.gender).toBeTruthy();
    }
  });

  it('키가 빈칸·문자·범위 밖이면 오류', () => {
    for (const height of ['', 'abc', 49, 251, null, undefined]) {
      const r = validateBody({ ...base, height });
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.errors.height).toBe('키는 50~250cm 사이로 입력해 주세요.');
    }
  });

  it('몸무게 301은 오류', () => {
    const r = validateBody({ ...base, weight: 301 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.weight).toBe('몸무게는 10~300kg 사이로 입력해 주세요.');
  });

  it('선택 항목이 범위 밖이면 오류, 빈칸이면 null', () => {
    const bad = validateBody({ ...base, shoulderWidth: 24 });
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.errors.shoulderWidth).toBe('어깨너비는 25~70cm 사이로 입력해 주세요.');
    const empty = validateBody({ ...base, shoulderWidth: '' });
    expect(empty.ok && empty.value.shoulderWidth).toBeNull();
  });

  it('숫자 문자열은 숫자로 바꾼다', () => {
    const r = validateBody({ ...base, height: '170', shoeSize: '245' });
    expect(r.ok && r.value.height).toBe(170);
    expect(r.ok && r.value.shoeSize).toBe(245);
  });

  it('객체가 아니면 오류', () => {
    expect(validateBody(null).ok).toBe(false);
  });
});
