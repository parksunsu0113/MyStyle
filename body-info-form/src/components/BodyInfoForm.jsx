/**
 * ============================================================================
 * BodyInfoForm.jsx — 성별 · 키 · 몸무게 · 어깨넓이 · 하체 굵기 · 가슴/허리둘레 입력 폼
 * ============================================================================
 * [프로젝트] MyStyle (미림마이스터고 1-4 협업 프로젝트)
 * [역할]     사용자의 신체 정보를 입력받아 검증한다.
 *            - 입력이 바뀔 때마다 onChange로 현재 값을 알려준다 → 옆의 체형 그림(BodyFigure)이 실시간으로 변함
 *            - "저장" 버튼을 누르면 onSubmit으로 최종 값을 넘긴다 → 이후 단계(스타일 추천 등)의 입력값
 *
 * [사용 예]
 *   <BodyInfoForm
 *     onChange={(data) => setPreview(data)}  // 입력 중 실시간 값 (미완성 값은 null)
 *     onSubmit={(data) => setResult(data)}   // 검증 통과한 최종 값
 *     initialValues={{ height: 170 }}        // 선택: 이전 입력값 복원용
 *   />
 *
 * [넘겨주는 데이터 형식] (onChange, onSubmit 공통)
 *   {
 *     height: number | null,    // cm. 비어 있으면 null (onSubmit 때는 항상 숫자)
 *     weight: number | null,    // kg
 *     gender: 'male' | 'female' | '',
 *     shoulderWidth: number,    // 어깨너비 cm (25~70)
 *     thigh: number,            // 허벅지둘레 cm (40~200)
 *     chest: number,            // 가슴둘레 cm (60~200)
 *     waist: number,            // 허리둘레 cm (50~250)
 *     arm: number,              // 팔둘레 cm (15~60)
 *     shoeSize: number,         // 신발 사이즈 mm (200~320)
 *     // ↑ 6개 모두 직접 정하지 않았으면 키·몸무게·성별로 추정한 값 (estimateMeasures)
 *   }
 *
 * [동작 요약]
 *   1. 키·몸무게는 문자열로 state(form)에 보관한다. (입력 중 "17." 같은 중간 상태를 허용하기 위해)
 *   2. 매 렌더마다 validate()로 에러를 계산한다. (에러를 state로 따로 두지 않음)
 *   3. 에러 메시지는 사용자가 해당 필드를 한 번 건드린 뒤(touched)에만 보여준다.
 *   4. 바깥으로 넘길 때는 toData()로 숫자 변환한다.
 *
 * [수정 시 참고]
 *   - 입력 범위·성별 옵션·슬라이더 문구는 src/constants/body.js 에서 바꾼다.
 *   - 스타일은 BodyInfoForm.css (BEM 방식 클래스명: body-form__요소, is-상태)
 * ============================================================================
 */
import { useEffect, useState } from 'react';
import { GENDERS, GIRTH_SLIDERS, LIMITS, MEASURE_KEYS, SHAPE_SLIDERS } from '../constants/body';
import { estimateMeasures } from '../utils/bodySize';
import './BodyInfoForm.css';

/** 키·몸무게 입력칸 정보 (같은 구조라 배열로 반복 렌더링) */
const NUMBER_FIELDS = [
  { name: 'height', label: '키', placeholder: '키 입력 (예: 170)' },
  { name: 'weight', label: '몸무게', placeholder: '몸무게 입력 (예: 65)' },
];

/**
 * 폼 값을 검사해서 에러 메시지 객체를 반환한다.
 * 에러가 없으면 빈 객체 {} → isValid 판단에 사용.
 * (치수 슬라이더·cm 입력칸은 범위 안의 값만 반영되므로 검사하지 않음)
 */
function validate({ height, weight, gender }) {
  const errors = {};

  if (!gender) errors.gender = '성별을 선택해 주세요.';

  // 키·몸무게는 같은 규칙(빈 값 / 숫자 아님 / 범위 밖)으로 검사
  for (const [key, label] of [['height', '키'], ['weight', '몸무게']]) {
    const value = key === 'height' ? height : weight;
    const { min, max, unit } = LIMITS[key];
    if (value === '') {
      errors[key] = `${label}를 입력해 주세요.`;
    } else if (Number.isNaN(Number(value))) {
      errors[key] = '숫자만 입력해 주세요.';
    } else if (Number(value) < min || Number(value) > max) {
      errors[key] = `${min}~${max}${unit} 사이로 입력해 주세요.`;
    }
  }
  return errors;
}

/**
 * form state(문자열 포함) → 바깥으로 넘길 데이터(숫자)로 변환. 빈 칸은 null.
 * 치수(MEASURE_KEYS)는 직접 정하지 않았으면(null) 키·몸무게·성별로 추정한 값을 넣는다.
 */
function toData(form) {
  const data = {
    height: form.height === '' ? null : Number(form.height),
    weight: form.weight === '' ? null : Number(form.weight),
    gender: form.gender,
  };
  const est = estimateMeasures(data);
  for (const key of MEASURE_KEYS) data[key] = form[key] ?? est[key];
  return data;
}

/**
 * @param {object}   props
 * @param {(data) => void} [props.onChange]  입력이 바뀔 때마다 호출 (체형 그림 실시간 반영용)
 * @param {(data) => void} [props.onSubmit]  모든 값이 유효할 때 "저장" 버튼을 누르면 호출
 * @param {object}   [props.initialValues]   처음 화면에 채워 둘 값. 생략 가능.
 */
export default function BodyInfoForm({ onChange, onSubmit, initialValues = {} }) {
  // 입력값 state — 키·몸무게는 문자열
  // 치수(MEASURE_KEYS: 어깨너비·허벅지둘레·가슴둘레·허리둘레·팔둘레·신발 사이즈)는 숫자. null = 아직 직접 안 정함 → 추정값 사용
  const [form, setForm] = useState(() => {
    const init = {
      height: initialValues.height?.toString() ?? '',
      weight: initialValues.weight?.toString() ?? '',
      gender: initialValues.gender ?? '',
    };
    for (const key of MEASURE_KEYS) init[key] = initialValues[key] ?? null;
    return init;
  });
  // 사용자가 한 번이라도 건드린(blur 된) 필드 목록. 처음부터 에러가 빨갛게 뜨는 걸 막기 위함.
  const [touched, setTouched] = useState({});
  // cm 입력칸에 직접 타이핑 중인 글자 { chest: '9', shoulderWidth: '45', ... }
  // 입력 중에는 이 글자를 보여 주고, 포커스가 빠지면 지우고 실제 값(슬라이더와 같은 값)을 보여 준다.
  const [drafts, setDrafts] = useState({});

  // 파생 값: state가 바뀔 때마다 다시 계산 (별도 state 불필요)
  const errors = validate(form);
  const isValid = Object.keys(errors).length === 0;
  const data = toData(form); // 숫자로 바꾼 현재 값 (치수 추정값 포함)

  // 입력이 바뀔 때마다 부모에게 현재 값을 알려줌 → 옆 체형 그림이 바로 변함
  // (주의: 부모가 넘기는 onChange는 setState처럼 매 렌더 같은 함수여야 무한 호출이 안 생김)
  useEffect(() => {
    onChange?.(toData(form));
  }, [form, onChange]);

  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const handleChange = (e) => {
    const { name, value } = e.target;
    // 숫자 필드는 "숫자 + 소수점 이하 한 자리"까지만 허용 (예: 170, 170.5)
    // 정규식에 맞지 않는 입력은 state에 반영하지 않아서 아예 타이핑이 안 된다.
    if ((name === 'height' || name === 'weight') && !/^\d*\.?\d{0,1}$/.test(value)) return;
    setField(name, value);
  };

  // 포커스가 빠지면 해당 필드를 touched로 표시 → 이때부터 에러 메시지 노출
  const handleBlur = (e) => setTouched((prev) => ({ ...prev, [e.target.name]: true }));

  const handleSubmit = (e) => {
    e.preventDefault(); // 페이지 새로고침 방지
    // 제출 시도 시에는 모든 필드의 에러를 보여준다
    setTouched({ height: true, weight: true, gender: true });
    if (!isValid) return;
    onSubmit?.(data);
  };

  // touched 된 필드에 에러가 있을 때만 에러 메시지 문자열을 반환 (없으면 falsy)
  const showError = (name) => touched[name] && errors[name];

  /** 치수 입력칸에 입력 중인 값이 범위 밖이면 에러 문구 (입력 도중 자릿수가 모자라면 아직 표시 안 함) */
  const draftError = (key, min, max) => {
    const { unit } = LIMITS[key];
    const draft = drafts[key];
    if (!draft) return null;
    const n = Number(draft);
    const tooSmall = n < min && draft.length >= String(min).length;
    return n > max || tooSmall ? `${min}~${max}${unit} 사이로 입력해 주세요.` : null;
  };

  /**
   * 슬라이더 옆 치수 입력칸 (모든 치수 공통, 단위는 LIMITS[key].unit)
   * - 숫자(정수 3자리까지)만 입력 가능. 범위 안의 값이 되면 바로 apply(cm)로 반영 → 슬라이더·그림이 따라 움직임
   * - 포커스가 빠지거나 Enter를 누르면 입력 중 글자를 지우고 실제 값을 보여 줌 (범위 밖 값은 버려짐)
   */
  const measureInput = ({ key, label, value, min, max, apply }) => (
    <span className="body-form__measure">
      <input
        id={`${key}-input`}
        className="body-form__measure-input"
        type="text"
        inputMode="numeric"
        aria-label={`${label} 직접 입력 (${LIMITS[key].unit})`}
        aria-invalid={!!draftError(key, min, max)}
        value={drafts[key] ?? String(value)}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const v = e.target.value;
          if (!/^\d{0,3}$/.test(v)) return; // 숫자 3자리까지만
          setDrafts((prev) => ({ ...prev, [key]: v }));
          if (v !== '' && Number(v) >= min && Number(v) <= max) apply(Number(v));
        }}
        onBlur={() => setDrafts((prev) => ({ ...prev, [key]: undefined }))}
        onKeyDown={(e) => {
          // Enter로 폼이 제출되지 않게 막고, 입력만 끝냄
          if (e.key === 'Enter') {
            e.preventDefault();
            e.currentTarget.blur();
          }
        }}
      />
      {LIMITS[key].unit}
    </span>
  );

  /** "추정" 표시(직접 안 정함) 또는 "자동" 버튼(누르면 다시 추정값으로) */
  const autoControl = (name) =>
    form[name] === null ? (
      <span className="body-form__girth-tag">추정</span>
    ) : (
      <button type="button" className="body-form__girth-reset" onClick={() => setField(name, null)}>
        자동
      </button>
    );

  /**
   * 치수 슬라이더 (cm 범위는 LIMITS)
   * reverse: true면 왼쪽이 큰 값 (스케치의 어깨넓이·하체 굵기: 왼쪽 = 넓음/두꺼움)
   */
  const measureRange = (name, reverse = false) => {
    const { min, max, step = 1 } = LIMITS[name];
    const flip = (v) => (reverse ? min + max - v : v);
    return (
      <input
        id={name}
        className="body-form__range"
        type="range"
        min={min}
        max={max}
        step={step}
        value={flip(data[name])}
        onChange={(e) => setField(name, flip(Number(e.target.value)))}
      />
    );
  };

  return (
    // noValidate: 브라우저 기본 검증 말풍선 대신 위의 validate()만 사용
    <form className="body-form" onSubmit={handleSubmit} noValidate>
      <h2 className="body-form__title">신체 정보 입력</h2>
      <p className="body-form__desc">입력한 대로 왼쪽 사람의 체형이 바뀌어요.</p>

      {/* ── 성별: 라디오 버튼을 숨기고 label 전체를 버튼처럼 보이게 함 (CSS 참고) ── */}
      <fieldset className="body-form__field">
        <legend className="body-form__label">성별</legend>
        <div className="body-form__gender">
          {GENDERS.map(({ value, label }) => (
            <label
              key={value}
              className={`body-form__gender-option ${form.gender === value ? 'is-selected' : ''}`}
            >
              <input
                type="radio"
                name="gender"
                value={value}
                checked={form.gender === value}
                onChange={(e) => {
                  // 라디오는 blur가 잘 안 일어나므로 선택 즉시 touched 처리
                  handleChange(e);
                  handleBlur(e);
                }}
              />
              {label}
            </label>
          ))}
        </div>
        {showError('gender') && <p className="body-form__error">{errors.gender}</p>}
      </fieldset>

      {/* ── 숫자 입력 필드(키, 몸무게) ── */}
      {NUMBER_FIELDS.map(({ name, label, placeholder }) => (
        <div className="body-form__field" key={name}>
          <label className="body-form__label" htmlFor={name}>{label}</label>
          <div className={`body-form__input-wrap ${showError(name) ? 'has-error' : ''}`}>
            {/* type="number" 대신 text + inputMode="decimal": 모바일에서 숫자 키패드를 띄우면서
                브라우저별 number input의 이상 동작(스크롤로 값 변경, 'e' 입력 등)을 피함 */}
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
          {showError(name) && <p className="body-form__error">{errors[name]}</p>}
        </div>
      ))}

      {/* ── 체형 슬라이더(어깨넓이 → 어깨너비 cm, 하체 굵기 → 허벅지둘레 cm) ──
          스케치대로 왼쪽 = 넓음/두꺼움 이라서 슬라이더를 뒤집어서 씀(reverse).
          오른쪽 위 cm 칸에 직접 입력할 수도 있음. 직접 정하기 전에는 추정값 + "추정" 표시 */}
      {SHAPE_SLIDERS.map(({ name, label, measureLabel, leftText, rightText }) => {
        const { min, max } = LIMITS[name];
        const error = draftError(name, min, max);
        return (
          <div className="body-form__slider-box" key={name}>
            <div className="body-form__girth-head">
              <label className="body-form__label" htmlFor={name}>{label}</label>
              <span className="body-form__girth-value">
                <label className="body-form__girth-label" htmlFor={`${name}-input`}>{measureLabel}</label>
                {autoControl(name)}
                {measureInput({ key: name, label: measureLabel, value: data[name], min, max, apply: (cm) => setField(name, cm) })}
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

      {/* ── 둘레 슬라이더(가슴둘레, 허리둘레, 팔둘레): 오른쪽에 cm 값 표시 ──
          직접 움직이기 전에는 키·몸무게로 추정한 값을 보여 주고 "추정" 표시를 붙임.
          한 번 움직이거나 cm를 직접 입력하면 그 값으로 고정되고, "자동" 버튼을 누르면 다시 추정값으로 돌아감 */}
      <div className="body-form__slider-box">
        <span className="body-form__label">둘레</span>
        {GIRTH_SLIDERS.map(({ name, label }) => {
          const { min, max } = LIMITS[name];
          const error = draftError(name, min, max);
          return (
            <div className="body-form__girth" key={name}>
              <div className="body-form__girth-head">
                <label className="body-form__girth-label" htmlFor={name}>{label}</label>
                <span className="body-form__girth-value">
                  {autoControl(name)}
                  {measureInput({ key: name, label, value: data[name], min, max, apply: (cm) => setField(name, cm) })}
                </span>
              </div>
              {measureRange(name)}
              {error && <p className="body-form__error">{error}</p>}
            </div>
          );
        })}
      </div>

      {/* ── 신발 사이즈(mm): 슬라이더는 5mm 간격, 입력칸에는 1mm 단위로 직접 입력 가능 ── */}
      {(() => {
        const { min, max } = LIMITS.shoeSize;
        const error = draftError('shoeSize', min, max);
        return (
          <div className="body-form__slider-box">
            <div className="body-form__girth-head">
              <label className="body-form__label" htmlFor="shoeSize">신발 사이즈</label>
              <span className="body-form__girth-value">
                {autoControl('shoeSize')}
                {measureInput({
                  key: 'shoeSize', label: '신발 사이즈', value: data.shoeSize, min, max,
                  apply: (mm) => setField('shoeSize', mm),
                })}
              </span>
            </div>
            {measureRange('shoeSize')}
            {error && <p className="body-form__error">{error}</p>}
          </div>
        );
      })()}

      {/* 모든 값이 유효해야 활성화 */}
      <button type="submit" className="body-form__submit" disabled={!isValid}>
        저장
      </button>
    </form>
  );
}
