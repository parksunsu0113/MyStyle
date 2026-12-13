'use client';
/**
 * BodyInfoForm — 신선혜 components/BodyInfoForm.jsx 이식 (TSX).
 * 바뀐 점: 검증은 lib/body/validate.ts, 선택 치수는 건드리지 않으면 null로 저장(그림은 추정값),
 * 선택 항목에 "(선택)" 표시, 저장은 부모가 넘긴 onSubmit(서버 액션)으로.
 */
import { useEffect, useState, type ChangeEvent, type FocusEvent, type FormEvent } from 'react';
import { GENDERS, LIMITS, MEASURE_KEYS, type BodyInfo, type Gender, type MeasureKey } from '@/lib/body/limits';
import { estimateMeasures } from '@/lib/body/estimate';
import { validateBody } from '@/lib/body/validate';
import type { BodyFigureProps } from './BodyFigure';
import './BodyInfoForm.css';

const NUMBER_FIELDS = [
  { name: 'height', label: '키', placeholder: '키 입력 (예: 170)' },
  { name: 'weight', label: '몸무게', placeholder: '몸무게 입력 (예: 65)' },
] as const;

const SHAPE_SLIDERS = [
  { name: 'shoulderWidth', label: '어깨넓이', measureLabel: '어깨너비', leftText: '넓습니다!', rightText: '좁습니다..' },
  { name: 'thigh', label: '하체 굵기', measureLabel: '허벅지둘레', leftText: '두껍습니다..', rightText: '얇습니다!!' },
] as const;

const GIRTH_SLIDERS = [
  { name: 'chest', label: '가슴둘레' },
  { name: 'waist', label: '허리둘레' },
  { name: 'arm', label: '팔둘레' },
] as const;

type FormState = { height: string; weight: string; gender: Gender | '' } & Record<MeasureKey, number | null>;
type Touched = Partial<Record<'height' | 'weight' | 'gender', boolean>>;

export type SubmitResult = { ok: true } | { ok: false; errors: Record<string, string | undefined> };

interface Props {
  initialValues?: BodyInfo | null;
  onChange?: (preview: BodyFigureProps) => void;
  onSubmit: (data: BodyInfo) => Promise<SubmitResult>;
}

const Optional = () => <span className="body-form__optional"> (선택)</span>;

export function BodyInfoForm({ initialValues, onChange, onSubmit }: Props) {
  const [form, setForm] = useState<FormState>(() => {
    const init = {
      height: initialValues?.height?.toString() ?? '',
      weight: initialValues?.weight?.toString() ?? '',
      gender: initialValues?.gender ?? '',
    } as FormState;
    for (const key of MEASURE_KEYS) init[key] = initialValues?.[key] ?? null;
    return init;
  });
  const [touched, setTouched] = useState<Touched>({});
  const [drafts, setDrafts] = useState<Partial<Record<MeasureKey, string>>>({});
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ kind: 'saved' | 'error'; text: string } | null>(null);
  const [serverErrors, setServerErrors] = useState<Record<string, string | undefined>>({});

  const heightNum = form.height === '' ? null : Number(form.height);
  const weightNum = form.weight === '' ? null : Number(form.weight);
  const est = estimateMeasures(form.gender, heightNum, weightNum);
  /** 그림·슬라이더용 값: 직접 정하지 않은 치수는 추정값 */
  const shown = {} as Record<MeasureKey, number>;
  for (const key of MEASURE_KEYS) shown[key] = form[key] ?? est[key];

  /** 저장할 값: 직접 정하지 않은 치수는 null */
  const payload = { gender: form.gender, height: form.height, weight: form.weight, ...Object.fromEntries(MEASURE_KEYS.map((k) => [k, form[k]])) };
  const check = validateBody(payload);
  const errors: Record<string, string | undefined> = check.ok ? {} : check.errors;
  const isValid = check.ok;

  useEffect(() => {
    onChange?.({ gender: form.gender, height: heightNum, weight: weightNum, ...shown });
    // shown은 form에서 파생되므로 form만 보면 된다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, onChange]);

  const setField = <K extends keyof FormState>(name: K, value: FormState[K]) => {
    setStatus(null);
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if ((name === 'height' || name === 'weight') && !/^\d*\.?\d{0,1}$/.test(value)) return;
    setField(name as 'height' | 'weight' | 'gender', value as never);
  };

  const handleBlur = (e: FocusEvent<HTMLInputElement> | ChangeEvent<HTMLInputElement>) =>
    setTouched((prev) => ({ ...prev, [e.target.name]: true }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({ height: true, weight: true, gender: true });
    if (!check.ok) return;
    setSaving(true);
    setServerErrors({});
    try {
      const r = await onSubmit(check.value);
      if (r.ok) setStatus({ kind: 'saved', text: '저장했어요.' });
      else {
        setServerErrors(r.errors);
        setStatus({ kind: 'error', text: r.errors.form ?? '입력값을 확인해 주세요.' });
      }
    } catch {
      setStatus({ kind: 'error', text: '저장하지 못했어요. 잠시 후 다시 시도해 주세요.' });
    } finally {
      setSaving(false);
    }
  };

  const showError = (name: 'height' | 'weight' | 'gender') => (touched[name] && errors[name]) || serverErrors[name];

  const draftError = (key: MeasureKey) => {
    const { min, max, unit } = LIMITS[key];
    const draft = drafts[key];
    if (!draft) return null;
    const n = Number(draft);
    const tooSmall = n < min && draft.length >= String(min).length;
    return n > max || tooSmall ? `${min}~${max}${unit} 사이로 입력해 주세요.` : null;
  };

  const measureInput = (key: MeasureKey, label: string) => {
    const { min, max, unit } = LIMITS[key];
    return (
      <span className="body-form__measure">
        <input
          id={`${key}-input`}
          className="body-form__measure-input"
          type="text"
          inputMode="numeric"
          aria-label={`${label} 직접 입력 (${unit})`}
          aria-invalid={!!draftError(key)}
          value={drafts[key] ?? String(shown[key])}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const v = e.target.value;
            if (!/^\d{0,3}$/.test(v)) return;
            setDrafts((prev) => ({ ...prev, [key]: v }));
            if (v !== '' && Number(v) >= min && Number(v) <= max) setField(key, Number(v));
          }}
          onBlur={() => setDrafts((prev) => ({ ...prev, [key]: undefined }))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              e.currentTarget.blur();
            }
          }}
        />
        {unit}
      </span>
    );
  };

  const autoControl = (name: MeasureKey) =>
    form[name] === null ? (
      <span className="body-form__girth-tag">추정</span>
    ) : (
      <button type="button" className="body-form__girth-reset" onClick={() => setField(name, null)}>
        자동
      </button>
    );

  const measureRange = (name: MeasureKey, reverse = false) => {
    const { min, max, step = 1 } = LIMITS[name];
    const flip = (v: number) => (reverse ? min + max - v : v);
    return (
      <input
        id={name}
        className="body-form__range"
        type="range"
        min={min}
        max={max}
        step={step}
        value={flip(shown[name])}
        onChange={(e) => setField(name, flip(Number(e.target.value)))}
      />
    );
  };

  return (
    <form className="body-form" onSubmit={handleSubmit} noValidate>
      <h2 className="body-form__title">신체 정보 입력</h2>
      <p className="body-form__desc">입력한 대로 체형 그림이 바뀌어요. 성별·키·몸무게는 꼭 입력해 주세요.</p>

      <fieldset className="body-form__field">
        <legend className="body-form__label">성별</legend>
        <div className="body-form__gender">
          {GENDERS.map(({ value, label }) => (
            <label key={value} className={`body-form__gender-option ${form.gender === value ? 'is-selected' : ''}`}>
              <input
                type="radio"
                name="gender"
                value={value}
                checked={form.gender === value}
                onChange={(e) => {
                  handleChange(e);
                  handleBlur(e);
                }}
              />
              {label}
            </label>
          ))}
        </div>
        {showError('gender') && <p className="body-form__error">{showError('gender')}</p>}
      </fieldset>

      {NUMBER_FIELDS.map(({ name, label, placeholder }) => (
        <div className="body-form__field" key={name}>
          <label className="body-form__label" htmlFor={name}>
            {label}
          </label>
          <div className={`body-form__input-wrap ${showError(name) ? 'has-error' : ''}`}>
            <input
              id={name}
              name={name}
              type="text"
              inputMode="decimal"
              placeholder={placeholder}
              value={form[name]}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={!!showError(name)}
            />
            <span className="body-form__unit">{LIMITS[name].unit}</span>
          </div>
          {showError(name) && <p className="body-form__error">{showError(name)}</p>}
        </div>
      ))}

      {SHAPE_SLIDERS.map(({ name, label, measureLabel, leftText, rightText }) => {
        const error = draftError(name) ?? serverErrors[name];
        return (
          <div className="body-form__slider-box" key={name}>
            <div className="body-form__girth-head">
              <label className="body-form__label" htmlFor={name}>
                {label}
                <Optional />
              </label>
              <span className="body-form__girth-value">
                <label className="body-form__girth-label" htmlFor={`${name}-input`}>
                  {measureLabel}
                </label>
                {autoControl(name)}
                {measureInput(name, measureLabel)}
              </span>
            </div>
            {measureRange(name, true)}
            <div className="body-form__range-labels">
              <span>{leftText}</span>
              <span>{rightText}</span>
            </div>
            {error && <p className="body-form__error">{error}</p>}
          </div>
        );
      })}

      <div className="body-form__slider-box">
        <span className="body-form__label">
          둘레
          <Optional />
        </span>
        {GIRTH_SLIDERS.map(({ name, label }) => {
          const error = draftError(name) ?? serverErrors[name];
          return (
            <div className="body-form__girth" key={name}>
              <div className="body-form__girth-head">
                <label className="body-form__girth-label" htmlFor={name}>
                  {label}
                </label>
                <span className="body-form__girth-value">
                  {autoControl(name)}
                  {measureInput(name, label)}
                </span>
              </div>
              {measureRange(name)}
              {error && <p className="body-form__error">{error}</p>}
            </div>
          );
        })}
      </div>

      <div className="body-form__slider-box">
        <div className="body-form__girth-head">
          <label className="body-form__label" htmlFor="shoeSize">
            신발 사이즈
            <Optional />
          </label>
          <span className="body-form__girth-value">
            {autoControl('shoeSize')}
            {measureInput('shoeSize', '신발 사이즈')}
          </span>
        </div>
        {measureRange('shoeSize')}
        {(draftError('shoeSize') ?? serverErrors.shoeSize) && (
          <p className="body-form__error">{draftError('shoeSize') ?? serverErrors.shoeSize}</p>
        )}
      </div>

      <p className="body-form__hint">&quot;추정&quot; 항목은 저장하지 않고, 코디 추천 때 키·몸무게로 다시 계산해요.</p>

      <button type="submit" className="body-form__submit" disabled={!isValid || saving}>
        {saving ? '저장 중…' : '저장'}
      </button>
      {status && (
        <p role="status" className={status.kind === 'saved' ? 'body-form__saved' : 'body-form__error'}>
          {status.text}
        </p>
      )}
    </form>
  );
}
