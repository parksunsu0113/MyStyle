/**
 * 신체 정보 입력 범위 — 폼·서버·DB가 모두 이 값을 쓴다 (신선혜 constants/body.js 기준)
 */
export type Gender = 'male' | 'female';

export const MEASURE_KEYS = ['shoulderWidth', 'thigh', 'chest', 'waist', 'arm', 'shoeSize'] as const;
export type MeasureKey = (typeof MEASURE_KEYS)[number];

export interface Limit {
  min: number;
  max: number;
  unit: 'cm' | 'kg' | 'mm';
  label: string;
  step?: number;
}

export const LIMITS: Record<'height' | 'weight' | MeasureKey, Limit> = {
  height: { min: 50, max: 250, unit: 'cm', label: '키' },
  weight: { min: 10, max: 300, unit: 'kg', label: '몸무게' },
  shoulderWidth: { min: 25, max: 70, unit: 'cm', label: '어깨너비' },
  thigh: { min: 40, max: 200, unit: 'cm', label: '허벅지둘레' },
  chest: { min: 60, max: 200, unit: 'cm', label: '가슴둘레' },
  waist: { min: 50, max: 250, unit: 'cm', label: '허리둘레' },
  arm: { min: 15, max: 60, unit: 'cm', label: '팔둘레' },
  shoeSize: { min: 200, max: 320, unit: 'mm', label: '신발 사이즈', step: 5 },
};

/** 성별을 고르지 않았거나 키가 비었을 때 그림에 쓰는 기본 키 */
export const DEFAULT_HEIGHT: Record<Gender | '', number> = { male: 173, female: 161, '': 167 };

export const GENDERS: { value: Gender; label: string }[] = [
  { value: 'male', label: '남자' },
  { value: 'female', label: '여자' },
];

export interface BodyInfo {
  gender: Gender;
  height: number;
  weight: number;
  shoulderWidth: number | null;
  thigh: number | null;
  chest: number | null;
  waist: number | null;
  arm: number | null;
  shoeSize: number | null;
}

export function rangeMessage(key: keyof typeof LIMITS): string {
  const l = LIMITS[key];
  return `${l.label}는 ${l.min}~${l.max}${l.unit} 사이로 입력해 주세요.`;
}
