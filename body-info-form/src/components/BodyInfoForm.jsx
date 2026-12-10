/**
 * ============================================================================
 * BodyInfoForm.jsx — 성별 · 키 · 몸무게 · 어깨넓이 · 하체 굵기 입력 폼
 * ============================================================================
 * [프로젝트] MyStyle (미림마이스터고 1-4 협업 프로젝트)
 * [역할]     사용자의 신체 정보를 입력받아 검증한다.
 *            - 입력이 바뀔 때마다 onChange로 현재 값을 알려준다 → 옆의 체형 그림(BodyFigure)이 실시간으로 변함
 *            - "다음" 버튼을 누르면 onSubmit으로 최종 값을 넘긴다 → 이후 단계(스타일 추천 등)의 입력값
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
 *     shoulder: number,         // 0~100, 클수록 어깨가 넓음
 *     lowerBody: number,        // 0~100, 클수록 하체가 두꺼움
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
import { DEFAULT_SHAPE, GENDERS, LIMITS, SHAPE_SLIDERS } from '../constants/body';
import './BodyInfoForm.css';

/** 키·몸무게 입력칸 정보 (같은 구조라 배열로 반복 렌더링) */
const NUMBER_FIELDS = [
  { name: 'height', label: '키', placeholder: '키 입력 (예: 170)' },
  { name: 'weight', label: '몸무게', placeholder: '몸무게 입력 (예: 65)' },
];

/**
 * 폼 값을 검사해서 에러 메시지 객체를 반환한다.
 * 에러가 없으면 빈 객체 {} → isValid 판단에 사용.
 * (슬라이더는 항상 0~100 안의 값이라 검사하지 않음)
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

/** form state(문자열 포함) → 바깥으로 넘길 데이터(숫자)로 변환. 빈 칸은 null */
function toData(form) {
  return {
    height: form.height === '' ? null : Number(form.height),
    weight: form.weight === '' ? null : Number(form.weight),
    gender: form.gender,
    shoulder: form.shoulder,
    lowerBody: form.lowerBody,
  };
}

/**
 * @param {object}   props
 * @param {(data) => void} [props.onChange]  입력이 바뀔 때마다 호출 (체형 그림 실시간 반영용)
 * @param {(data) => void} [props.onSubmit]  모든 값이 유효할 때 "다음" 버튼을 누르면 호출
 * @param {object}   [props.initialValues]   처음 화면에 채워 둘 값. 생략 가능.
 */
export default function BodyInfoForm({ onChange, onSubmit, initialValues = {} }) {
  // 입력값 state — 키·몸무게는 문자열, 슬라이더는 숫자(0~100)
  const [form, setForm] = useState({
    height: initialValues.height?.toString() ?? '',
    weight: initialValues.weight?.toString() ?? '',
    gender: initialValues.gender ?? '',
    shoulder: initialValues.shoulder ?? DEFAULT_SHAPE,
    lowerBody: initialValues.lowerBody ?? DEFAULT_SHAPE,
  });
  // 사용자가 한 번이라도 건드린(blur 된) 필드 목록. 처음부터 에러가 빨갛게 뜨는 걸 막기 위함.
  const [touched, setTouched] = useState({});

  // 파생 값: state가 바뀔 때마다 다시 계산 (별도 state 불필요)
  const errors = validate(form);
  const isValid = Object.keys(errors).length === 0;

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
    onSubmit?.(toData(form));
  };

  // touched 된 필드에 에러가 있을 때만 에러 메시지 문자열을 반환 (없으면 falsy)
  const showError = (name) => touched[name] && errors[name];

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

      {/* ── 체형 슬라이더(어깨넓이, 하체 굵기) ──
          스케치대로 왼쪽 = 넓음/두꺼움 이라서, 슬라이더 값은 (100 - 데이터 값)으로 뒤집어서 씀 */}
      {SHAPE_SLIDERS.map(({ name, label, leftText, rightText }) => (
        <div className="body-form__slider-box" key={name}>
          <label className="body-form__label" htmlFor={name}>{label}</label>
          <input
            id={name}
            className="body-form__range"
            type="range"
            min="0"
            max="100"
            value={100 - form[name]}
            onChange={(e) => setField(name, 100 - Number(e.target.value))}
          />
          <div className="body-form__range-labels">
            <span>{leftText}</span>
            <span>{rightText}</span>
          </div>
        </div>
      ))}

      {/* 모든 값이 유효해야 활성화 */}
      <button type="submit" className="body-form__submit" disabled={!isValid}>
        다음
      </button>
    </form>
  );
}
