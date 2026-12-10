/**
 * bodySize.js — 키·몸무게 정리, 가슴·허리둘레 추정, 어깨너비·허벅지둘레(cm) 계산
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

/** BMI → 그림의 몸 두께 배율 fat (BMI 21 = 1.0). BodyFigure와 measureShape()가 같이 씀 */
export const bmiToFat = (bmi) => clamp(1 + (bmi - 21) * 0.045, 0.75, 1.6);

/**
 * 어깨넓이·하체 굵기 슬라이더(0~100) → 실제 cm 값.
 * BodyFigure.buildShape()의 어깨 반폭(sw)·다리 두께(legScale) 식과 같은 비율을 써서
 * 화면의 cm 숫자와 그림이 같이 움직이게 했다. (대략적인 값, 정확한 통계식 아님)
 *   기준(슬라이더 50, BMI 21, 키 167cm): 어깨너비 남 44 / 여 38.5, 허벅지둘레 남 52 / 여 54
 * @returns {{ shoulderWidth: number, thigh: number }} 정수 cm
 */
export function measureShape({ gender = '', height = null, weight = null, shoulder = 50, lowerBody = 50 }) {
  const { h, bmi } = resolveBody({ gender, height, weight });
  const f = gender === 'female' ? 1 : gender === 'male' ? 0 : 0.5;
  const fat = bmiToFat(bmi);
  const hF = h / 167;
  // 어깨: 그림의 lerp(0.82, 1.18, sh)와 같은 배율 (50일 때 1.0), 살이 찌면 조금 넓어짐
  const shoulderWidth = lerp(44, 38.5, f) * hF * lerp(0.82, 1.18, shoulder / 100) * (1 + (fat - 1) * 0.18);
  // 허벅지: 그림의 lerp(0.85, 1.2, lo)와 같은 배율 (50일 때 1.0이 되게 1.025로 나눔), BMI에 따라 굵어짐
  const thigh =
    lerp(52, 54, f) * Math.sqrt(hF) * (clamp(bmi, 12, 50) / 21) ** 0.75 * (lerp(0.85, 1.2, lowerBody / 100) / 1.025);
  return { shoulderWidth: Math.round(shoulderWidth), thigh: Math.round(thigh) };
}
