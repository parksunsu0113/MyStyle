import { BodyInfo, Gender, LIMITS, MEASURE_KEYS, rangeMessage } from './limits';

export type BodyErrors = Partial<Record<keyof BodyInfo, string>>;
export type ValidateResult = { ok: true; value: BodyInfo } | { ok: false; errors: BodyErrors };

/** '' · null · undefined → null, 숫자/숫자 문자열 → number, 그 밖 → NaN */
function toNumber(v: unknown): number | null {
  if (v === null || v === undefined) return null;
  if (typeof v === 'string' && v.trim() === '') return null;
  if (typeof v === 'number') return v;
  if (typeof v === 'string') return Number(v.trim());
  return NaN;
}

function inRange(n: number, key: keyof typeof LIMITS) {
  return Number.isFinite(n) && n >= LIMITS[key].min && n <= LIMITS[key].max;
}

/** 성별·키·몸무게는 필수, 나머지 치수 6개는 선택(빈 칸이면 null) */
export function validateBody(input: unknown): ValidateResult {
  if (!input || typeof input !== 'object') return { ok: false, errors: { gender: '성별을 선택해 주세요.' } };
  const src = input as Record<string, unknown>;
  const errors: BodyErrors = {};

  const gender = src.gender === 'male' || src.gender === 'female' ? (src.gender as Gender) : null;
  if (!gender) errors.gender = '성별을 선택해 주세요.';

  const required = {} as Record<'height' | 'weight', number>;
  for (const key of ['height', 'weight'] as const) {
    const n = toNumber(src[key]);
    if (n === null || !inRange(n, key)) errors[key] = rangeMessage(key);
    else required[key] = n;
  }

  const optional = {} as Record<(typeof MEASURE_KEYS)[number], number | null>;
  for (const key of MEASURE_KEYS) {
    const n = toNumber(src[key]);
    if (n !== null && !inRange(n, key)) errors[key] = rangeMessage(key);
    else optional[key] = n;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { gender: gender!, ...required, ...optional } };
}
