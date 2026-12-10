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

/*
 * 어깨넓이·하체 굵기 슬라이더(0~100) ↔ 실제 cm 값.
 * cm = 기준 cm(슬라이더 50일 때) × 배율(슬라이더 0 → 최소 배율, 100 → 최대 배율)
 * 배율은 BodyFigure.buildShape()의 어깨 반폭 lerp(0.82, 1.18, sh)·다리 두께 lerp(0.85, 1.2, lo)와 같아서
 * 화면의 cm 숫자와 그림이 같이 움직인다. (대략적인 값, 정확한 통계식 아님)
 *   기준(BMI 21, 키 167cm): 어깨너비 남 44 / 여 38.5, 허벅지둘레 남 52 / 여 54
 */
/** 슬라이더 이름 → [슬라이더 0일 때 배율, 100일 때 배율]. (하체는 50일 때 1.0이 되게 1.025로 나눔) */
const SHAPE_RANGE = {
  shoulder: [0.82, 1.18],
  lowerBody: [0.85 / 1.025, 1.2 / 1.025],
};
/** 슬라이더 이름 → 넘기는 cm 데이터 이름 */
const SHAPE_MEASURE = { shoulder: 'shoulderWidth', lowerBody: 'thigh' };

/** 슬라이더가 50(보통)일 때의 cm. 키·몸무게·성별에 따라 달라짐 */
function shapeBase({ gender = '', height = null, weight = null }) {
  const { h, bmi } = resolveBody({ gender, height, weight });
  const f = gender === 'female' ? 1 : gender === 'male' ? 0 : 0.5;
  const hF = h / 167;
  return {
    // 어깨: 키에 비례, 살이 찌면 조금 넓어짐
    shoulder: lerp(44, 38.5, f) * hF * (1 + (bmiToFat(bmi) - 1) * 0.18),
    // 허벅지: BMI에 따라 굵어짐
    lowerBody: lerp(52, 54, f) * Math.sqrt(hF) * (clamp(bmi, 12, 50) / 21) ** 0.75,
  };
}

/**
 * 슬라이더 값(0~100) → 어깨너비·허벅지둘레 cm (정수)
 * @returns {{ shoulderWidth: number, thigh: number }}
 */
export function measureShape(input) {
  const b = shapeBase(input);
  const out = {};
  for (const [name, [lo, hi]] of Object.entries(SHAPE_RANGE)) {
    out[SHAPE_MEASURE[name]] = Math.round(b[name] * lerp(lo, hi, (input[name] ?? 50) / 100));
  }
  return out;
}

/**
 * 지금 키·몸무게·성별에서 입력할 수 있는 cm 범위 (슬라이더 0~100에 해당)
 * @param {'shoulder'|'lowerBody'} name 슬라이더 이름
 * @returns {{ min: number, max: number }} 정수 cm
 */
export function shapeCmRange(input, name) {
  const b = shapeBase(input)[name];
  const [lo, hi] = SHAPE_RANGE[name];
  return { min: Math.ceil(b * lo), max: Math.floor(b * hi) };
}

/**
 * 직접 입력한 cm → 슬라이더 값(0~100). measureShape의 반대 계산.
 * @param {'shoulder'|'lowerBody'} name 슬라이더 이름
 */
export function cmToShape(input, name, cm) {
  const b = shapeBase(input)[name];
  const [lo, hi] = SHAPE_RANGE[name];
  return clamp(((cm / b - lo) / (hi - lo)) * 100, 0, 100);
}
