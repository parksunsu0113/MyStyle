import { describe, expect, it } from 'vitest';
import { estimateMeasures, fillMissing } from './estimate';

describe('estimateMeasures (신선혜 bodySize.js 원본 실행값)', () => {
  it('남 175cm 70kg', () => {
    expect(estimateMeasures('male', 175, 70)).toEqual({ shoulderWidth: 47, thigh: 57, chest: 99, waist: 86, arm: 32, shoeSize: 270 });
  });
  it('여 161cm 56kg', () => {
    expect(estimateMeasures('female', 161, 56)).toEqual({ shoulderWidth: 37, thigh: 54, chest: 84, waist: 68, arm: 26, shoeSize: 235 });
  });
  it('여 150cm 90kg', () => {
    expect(estimateMeasures('female', 150, 90)).toEqual({ shoulderWidth: 38, thigh: 83, chest: 113, waist: 115, arm: 41, shoeSize: 220 });
  });
});

describe('fillMissing', () => {
  it('입력한 값은 그대로, 빈 칸만 추정값으로 채우고 이름을 기록', () => {
    const r = fillMissing({ gender: 'male', height: 175, weight: 70, shoulderWidth: 50, thigh: null, chest: null, waist: 80, arm: null, shoeSize: null });
    expect(r.values).toEqual({ gender: 'male', height: 175, weight: 70, shoulderWidth: 50, thigh: 57, chest: 99, waist: 80, arm: 32, shoeSize: 270 });
    expect(r.estimated).toEqual(['thigh', 'chest', 'arm', 'shoeSize']);
  });
});
