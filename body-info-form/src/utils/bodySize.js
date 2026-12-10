/**
 * bodySize.js — 키·몸무게 정리, 가슴·허리둘레 추정 계산
 * 입력 폼(BodyInfoForm)과 체형 그림(BodyFigure)이 같은 계산을 쓰도록 한곳에 모아 둠.
 * (폼에서 보여 주는 추정값과 그림의 기준 체형이 항상 일치해야 하기 때문)
 */
import { DEFAULT_HEIGHT, LIMITS } from '../constants/body';

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/** 값이 LIMITS 범위 안의 숫자면 true (입력 도중 "1", "17" 같은 값은 false) */
export const inRange = (v, key) =>
  typeof v === 'number' && v >= LIMITS[key].min && v <= LIMITS[key].max;

/**
 * 그림·추정에 쓸 키와 BMI. 키·몸무게가 비었거나 범위 밖이면 기본값(성별별 기본 키, BMI 21).
 * @returns {{ h: number, bmi: number, hasHeight: boolean, hasWeight: boolean }}
 */
export function resolveBody({ gender = '', height = null, weight = null }) {
  const hasHeight = inRange(height, 'height');
  const hasWeight = inRange(weight, 'weight');
  const h = hasHeight ? height : DEFAULT_HEIGHT[gender] ?? DEFAULT_HEIGHT[''];
  const bmi = hasWeight ? weight / (h / 100) ** 2 : 21;
  return { h, bmi, hasHeight, hasWeight };
}

/**
 * 키·몸무게·성별로 "보통 이 정도"인 가슴둘레·허리둘레(cm)를 추정한다.
 * 정확한 통계식이 아니라 그림·슬라이더 기본값용 대략적인 값.
 *   기준: BMI 21, 키 167cm일 때 남 가슴 92 / 허리 78, 여 가슴 84 / 허리 68
 *   BMI가 오르면 허리가 가슴보다 더 빨리 늘어남(지수 0.9 vs 0.55)
 * @returns {{ chest: number, waist: number }} 정수 cm
 */
export function estimateGirth(input) {
  const { h, bmi } = resolveBody(input);
  const f = input.gender === 'female' ? 1 : input.gender === 'male' ? 0 : 0.5;
  const bmiF = clamp(bmi, 12, 50) / 21;
  const hF = Math.sqrt(h / 167);
  const chest = lerp(92, 84, f) * bmiF ** 0.55 * hF;
  const waist = lerp(78, 68, f) * bmiF ** 0.9 * hF;
  return {
    chest: Math.round(clamp(chest, LIMITS.chest.min, LIMITS.chest.max)),
    waist: Math.round(clamp(waist, LIMITS.waist.min, LIMITS.waist.max)),
  };
}
