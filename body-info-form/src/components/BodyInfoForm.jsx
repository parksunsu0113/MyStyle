/**
 * ============================================================================
 * BodyInfoForm.jsx — 키 · 몸무게 · 성별 입력 폼 컴포넌트
 * ============================================================================
 * [프로젝트] MyStyle (미림마이스터고 1-4 협업 프로젝트)
 * [역할]     사용자의 신체 정보(키, 몸무게, 성별)를 입력받아 검증한 뒤
 *            부모 컴포넌트에 onSubmit 콜백으로 전달한다.
 *            이 데이터는 이후 단계(예: 체형 분석 / 스타일 추천)의 입력값이 된다.
 *
 * [사용 예]
 *   <BodyInfoForm
 *     onSubmit={(data) => console.log(data)}   // { height: 170, weight: 65, gender: 'female' }
 *     initialValues={{ height: 170 }}          // 선택: 이전 입력값 복원용
 *   />
 *
 * [동작 요약]
 *   1. 입력값은 문자열로 state(form)에 보관한다. (입력 중 "17." 같은 중간 상태를 허용하기 위해)
 *   2. 매 렌더마다 validate()로 에러를 계산한다. (에러를 state로 따로 두지 않음)
 *   3. 에러 메시지는 사용자가 해당 필드를 한 번 건드린 뒤(touched)에만 보여준다.
 *   4. 제출 시 문자열 → 숫자로 변환해서 onSubmit에 넘긴다.
 *
 * [수정 시 참고]
 *   - 입력 범위를 바꾸려면 LIMITS만 고치면 된다. (검증 문구·단위 표시에 자동 반영)
 *   - 성별 옵션을 추가하려면 GENDERS 배열에 항목을 추가한다. (CSS는 2열 grid라 함께 조정 필요)
 *   - 숫자 필드를 추가하려면: LIMITS에 범위 추가 → validate()의 필드 목록에 추가
 *     → JSX 하단 숫자 입력 필드 배열에 추가 → handleChange의 숫자 필드 조건에 추가
 *   - 스타일은 BodyInfoForm.css (BEM 방식 클래스명: body-form__요소, is-상태)
 * ============================================================================
 */
import { useState } from 'react';
import './BodyInfoForm.css';

/**
 * 숫자 입력 허용 범위와 단위.
 * 검증(validate)과 화면의 단위 표시(body-form__unit)에서 함께 사용한다.
 * 팀 기준이 정해지면 여기 값만 바꾸면 된다.
 */
const LIMITS = {
  height: { min: 50, max: 250, unit: 'cm' },
  weight: { min: 10, max: 300, unit: 'kg' },
};

/**
 * 성별 선택지.
 * value: onSubmit으로 넘어가는 실제 값 (다른 기능에서 'male' | 'female'로 비교함)
 * label: 화면에 보이는 글자
 */
const GENDERS = [
  { value: 'male', label: '남성' },
  { value: 'female', label: '여성' },
];

/**
 * 폼 값을 검사해서 에러 메시지 객체를 반환한다.
 * 에러가 없으면 빈 객체 {} → isValid 판단에 사용.
 *
 * @param {{height: string, weight: string, gender: string}} values  form state (모두 문자열)
 * @returns {{height?: string, weight?: string, gender?: string}}    필드별 에러 메시지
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
 * 키 · 몸무게 · 성별 입력 폼
 * @param {object}   props
 * @param {(data: {height: number, weight: number, gender: 'male'|'female'}) => void} [props.onSubmit]
 *        모든 값이 유효할 때 "다음" 버튼을 누르면 호출된다. 숫자는 number 타입으로 변환되어 전달됨.
 * @param {{height?: number, weight?: number, gender?: string}} [props.initialValues]
 *        처음 화면에 채워 둘 값 (뒤로 가기 후 재진입 등). 생략 가능.
 */
export default function BodyInfoForm({ onSubmit, initialValues = {} }) {
  // 입력값 state — input 제어를 위해 전부 문자열로 관리 (number로 두면 "17." 입력이 깨짐)
  const [form, setForm] = useState({
    height: initialValues.height?.toString() ?? '',
    weight: initialValues.weight?.toString() ?? '',
    gender: initialValues.gender ?? '',
  });
  // 사용자가 한 번이라도 건드린(blur 된) 필드 목록. 처음부터 에러가 빨갛게 뜨는 걸 막기 위함.
  const [touched, setTouched] = useState({});

  // 파생 값: state가 바뀔 때마다 다시 계산 (별도 state 불필요)
  const errors = validate(form);
  const isValid = Object.keys(errors).length === 0;

  const handleChange = (e) => {
    const { name, value } = e.target;
    // 숫자 필드는 "숫자 + 소수점 이하 한 자리"까지만 허용 (예: 170, 170.5)
    // 정규식에 맞지 않는 입력은 state에 반영하지 않아서 아예 타이핑이 안 된다.
    if ((name === 'height' || name === 'weight') && !/^\d*\.?\d{0,1}$/.test(value)) return;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // 포커스가 빠지면 해당 필드를 touched로 표시 → 이때부터 에러 메시지 노출
  const handleBlur = (e) => setTouched((prev) => ({ ...prev, [e.target.name]: true }));

  const handleSubmit = (e) => {
    e.preventDefault(); // 페이지 새로고침 방지
    // 제출 시도 시에는 모든 필드의 에러를 보여준다
    setTouched({ height: true, weight: true, gender: true });
    if (!isValid) return;
    // 부모에게는 숫자 타입으로 변환해서 전달
    onSubmit?.({
      height: Number(form.height),
      weight: Number(form.weight),
      gender: form.gender,
    });
  };

  // touched 된 필드에 에러가 있을 때만 에러 메시지 문자열을 반환 (없으면 falsy)
  const showError = (name) => touched[name] && errors[name];

  return (
    // noValidate: 브라우저 기본 검증 말풍선 대신 위의 validate()만 사용
    <form className="body-form" onSubmit={handleSubmit} noValidate>
      <h2 className="body-form__title">신체 정보 입력</h2>
      <p className="body-form__desc">정확한 결과를 위해 키, 몸무게, 성별을 입력해 주세요.</p>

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

      {/* ── 숫자 입력 필드(키, 몸무게): 같은 구조라 배열로 반복 렌더링 ── */}
      {[
        { name: 'height', label: '키', placeholder: '예: 170' },
        { name: 'weight', label: '몸무게', placeholder: '예: 65' },
      ].map(({ name, label, placeholder }) => (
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

      {/* 모든 값이 유효해야 활성화 */}
      <button type="submit" className="body-form__submit" disabled={!isValid}>
        다음
      </button>
    </form>
  );
}
