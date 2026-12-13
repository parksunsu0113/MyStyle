/**
 * 키·몸무게·성별로 치수를 추정 (신선혜 utils/bodySize.js 이식 — 계산식 동일)
 */
import { BodyInfo, DEFAULT_HEIGHT, Gender, LIMITS, MEASURE_KEYS, MeasureKey } from './limits';

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

const inRange = (v: unknown, key: keyof typeof LIMITS): v is number =>
  typeof v === 'number' && v >= LIMITS[key].min && v <= LIMITS[key].max;

/** 그림·추정에 쓸 키와 BMI. 비었거나 범위 밖이면 기본값(성별별 기본 키, BMI 21) */
export function resolveBody(gender: Gender | '', height: number | null, weight: number | null) {
  const hasHeight = inRange(height, 'height');
  const hasWeight = inRange(weight, 'weight');
  const h = hasHeight ? (height as number) : DEFAULT_HEIGHT[gender] ?? DEFAULT_HEIGHT[''];
  const bmi = hasWeight ? (weight as number) / (h / 100) ** 2 : 21;
  return { h, bmi, hasHeight, hasWeight };
}

/** BMI → 그림의 몸 두께 배율 (BMI 21 = 1.0) */
export const bmiToFat = (bmi: number) => clamp(1 + (bmi - 21) * 0.045, 0.75, 1.6);

export function estimateMeasures(
  gender: Gender | '',
  height: number | null,
  weight: number | null,
): Record<MeasureKey, number> {
  const { h, bmi } = resolveBody(gender, height, weight);
  const f = gender === 'female' ? 1 : gender === 'male' ? 0 : 0.5;
  const bmiF = clamp(bmi, 12, 50) / 21;
  const hF = h / 167;
  const raw: Record<MeasureKey, number> = {
    shoulderWidth: lerp(44, 38.5, f) * hF * (1 + (bmiToFat(bmi) - 1) * 0.18),
    thigh: lerp(52, 54, f) * Math.sqrt(hF) * bmiF ** 0.75,
    chest: lerp(92, 84, f) * bmiF ** 0.55 * Math.sqrt(hF),
    waist: lerp(78, 68, f) * bmiF ** 0.9 * Math.sqrt(hF),
    arm: lerp(29, 26, f) * bmiF ** 0.8 * Math.sqrt(hF),
    shoeSize: Math.round((lerp(1.53, 1.46, f) * h) / 5) * 5,
  };
  const out = {} as Record<MeasureKey, number>;
  for (const key of MEASURE_KEYS) out[key] = Math.round(clamp(raw[key], LIMITS[key].min, LIMITS[key].max));
  return out;
}

/** 그림용: 어깨너비·허벅지둘레 cm → BodyFigure의 sh / lo 값 */
export function shapeParam(
  gender: Gender | '',
  height: number | null,
  weight: number | null,
  key: 'shoulderWidth' | 'thigh',
  cm: number,
) {
  const est = estimateMeasures(gender, height, weight)[key];
  const [lo, hi] = key === 'shoulderWidth' ? [0.82, 1.18] : [0.85, 1.2];
  const ratio = (cm / est) * lerp(lo, hi, 0.5);
  return key === 'shoulderWidth'
    ? clamp((ratio - lo) / (hi - lo), -0.4, 1.5)
    : clamp((ratio - lo) / (hi - lo), -0.5, 2.2);
}

export interface FilledBody {
  values: Omit<BodyInfo, MeasureKey> & Record<MeasureKey, number>;
  estimated: MeasureKey[];
}

/** 비어 있는 선택 치수를 추정값으로 채운다 (AI 프롬프트용, DB에는 저장하지 않음) */
export function fillMissing(body: BodyInfo): FilledBody {
  const est = estimateMeasures(body.gender, body.height, body.weight);
  const estimated: MeasureKey[] = [];
  const values = { ...body } as FilledBody['values'];
  for (const key of MEASURE_KEYS) {
    if (body[key] === null) {
      values[key] = est[key];
      estimated.push(key);
    }
  }
  return { values, estimated };
}
