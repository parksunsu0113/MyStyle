/**
 * bodySize.js — 키·몸무게 정리, 어깨너비·허벅지둘레·가슴둘레·허리둘레(cm) 추정, 그림용 배율 계산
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

/** BMI → 그림의 몸 두께 배율 fat (BMI 21 = 1.0). BodyFigure와 추정 계산이 같이 씀 */
export const bmiToFat = (bmi) => clamp(1 + (bmi - 21) * 0.045, 0.75, 1.6);

/**
 * 키·몸무게·성별로 "보통 이 정도"인 치수(cm)를 추정한다. 직접 정하기 전 기본값이자 그림의 기준 체형.
 * 정확한 통계식이 아니라 그림·슬라이더 기본값용 대략적인 값.
 *   기준(BMI 21, 키 167cm): 어깨너비 남 44 / 여 38.5, 허벅지둘레 남 52 / 여 54,
 *                          가슴둘레 남 92 / 여 84, 허리둘레 남 78 / 여 68, 팔둘레 남 29 / 여 26
 *   신발 사이즈(mm)는 키에 비례: 남 키×1.53, 여 키×1.46 (남 173cm → 265, 여 161cm → 235), 5mm 단위로 반올림
 *   BMI가 오르면 허리가 가슴보다 더 빨리 늘어남(지수 0.9 vs 0.55)
 * @returns {{ shoulderWidth, thigh, chest, waist, arm, shoeSize }} 정수 (cm, 신발만 mm. LIMITS 범위 안)
 */
export function estimateMeasures(input) {
  const { h, bmi } = resolveBody(input);
  const f = input.gender === 'female' ? 1 : input.gender === 'male' ? 0 : 0.5;
  const bmiF = clamp(bmi, 12, 50) / 21;
  const hF = h / 167;
  const raw = {
    shoulderWidth: lerp(44, 38.5, f) * hF * (1 + (bmiToFat(bmi) - 1) * 0.18), // 키에 비례, 살찌면 조금 넓어짐
    thigh: lerp(52, 54, f) * Math.sqrt(hF) * bmiF ** 0.75,
    chest: lerp(92, 84, f) * bmiF ** 0.55 * Math.sqrt(hF),
    waist: lerp(78, 68, f) * bmiF ** 0.9 * Math.sqrt(hF),
    arm: lerp(29, 26, f) * bmiF ** 0.8 * Math.sqrt(hF),
    shoeSize: Math.round((lerp(1.53, 1.46, f) * h) / 5) * 5,
  };
  const out = {};
  for (const [key, v] of Object.entries(raw)) {
    out[key] = Math.round(clamp(v, LIMITS[key].min, LIMITS[key].max));
  }
  return out;
}

/**
 * 그림용: 어깨너비·허벅지둘레 cm → BodyFigure의 sh / lo 값.
 * 그림은 어깨 반폭에 lerp(0.82, 1.18, sh), 다리 두께에 lerp(0.85, 1.2, lo)를 곱하는데,
 * 추정값(보통 체형)일 때 sh = lo = 0.5가 되도록 "입력 cm ÷ 추정 cm" 배율을 거꾸로 계산한다.
 * 범위를 넘는 큰/작은 값도 그림이 깨지지 않게 잘라서 반환.
 * @param {object} input  { gender, height, weight }
 * @param {'shoulderWidth'|'thigh'} key
 * @param {number} cm
 */
export function shapeParam(input, key, cm) {
  const est = estimateMeasures(input)[key];
  const [lo, hi] = key === 'shoulderWidth' ? [0.82, 1.18] : [0.85, 1.2];
  const ratio = (cm / est) * lerp(lo, hi, 0.5); // 추정값일 때 배율 = 0.5 위치의 값
  return key === 'shoulderWidth'
    ? clamp((ratio - lo) / (hi - lo), -0.4, 1.5)
    : clamp((ratio - lo) / (hi - lo), -0.5, 2.2);
}
