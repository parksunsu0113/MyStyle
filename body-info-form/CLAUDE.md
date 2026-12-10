# CLAUDE.md — AI 작업 인수인계 문서

> 이 파일은 다음에 이 프로젝트를 이어서 작업할 AI(Claude 등)를 위한 문서입니다.
> 작업을 마칠 때 "현재 진행 상황"과 "다음 할 일"을 최신 상태로 고쳐 주세요.

## 1. 프로젝트 개요

- **팀 프로젝트명**: MyStyle — 미림마이스터고등학교 1-4 협업 프로젝트
- **이 폴더의 역할**: 사용자의 신체 정보(키, 몸무게, 성별)를 입력받는 화면
- **담당자**: 신선혜
- **전체 서비스 흐름(추정)**: 신체 정보 입력 → (체형 분석) → (스타일 추천).
  현재는 첫 단계인 입력 폼까지만 구현됨. 뒤 단계는 팀 기획에 맞춰 확인할 것.

## 2. GitHub / 브랜치 규칙

- 저장소: https://github.com/fressh1566/MyStyle
- **작업 브랜치: `신선혜`** (팀원마다 이름으로 된 개인 브랜치가 있음. main에 직접 push 하지 말 것)
- 저장소 안에서 이 프로젝트는 **`body-info-form/` 하위 폴더**에 있음.
  (팀원들 브랜치를 나중에 main에 합칠 때 파일 충돌을 줄이려고 루트가 아닌 폴더로 둠)
- 저장소 루트의 `README.md`는 팀 공용 파일이니 함부로 바꾸지 않는다.
- 커밋 메시지는 한국어로 무엇을 했는지 짧게 쓴다. (예: `키·몸무게 입력 범위 수정`)

## 3. 기술 스택

- React 19 (함수형 컴포넌트 + Hooks, TypeScript 아님 — `.jsx`)
- Vite 8 (개발 서버 / 빌드)
- oxlint (린트) — `npm run lint`
- 외부 UI 라이브러리, 라우터, 상태관리 라이브러리 **없음**. 스타일은 일반 CSS 파일.

## 4. 실행 명령

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run lint
```

## 5. 파일 구조와 역할

| 파일 | 역할 |
|---|---|
| `index.html` | Vite HTML 템플릿, `#root` 제공 |
| `src/main.jsx` | 진입점. `<App />`을 StrictMode로 렌더링 |
| `src/App.jsx` | 최상위. `BodyInfoForm`의 제출 결과를 `result` state에 저장하고 **임시로 JSON을 `<pre>`로 출력** (다음 화면 생기면 제거) |
| `src/components/BodyInfoForm.jsx` | **핵심 컴포넌트.** 입력, 검증, 제출 |
| `src/components/BodyInfoForm.css` | 폼 스타일 (BEM 클래스명) |
| `src/index.css` | 전역 스타일 (배경색 등) |
| `src/assets/*` | Vite 템플릿 기본 이미지 — 현재 사용 안 함 |

## 6. BodyInfoForm 상세

**Props**
- `onSubmit(data)` — 모든 값이 유효할 때 "다음" 버튼 누르면 호출
- `initialValues` — `{ height?, weight?, gender? }` 초기값 (선택)

**onSubmit으로 넘어가는 데이터 형식** (다른 팀원 기능과 연결할 때 이 형식을 기준으로)
```js
{ height: number /* cm */, weight: number /* kg */, gender: 'male' | 'female' }
```

**검증 규칙**
- 키: 50 ~ 250 cm, 몸무게: 10 ~ 300 kg (상수 `LIMITS`에서 변경)
- 숫자는 소수점 이하 한 자리까지만 입력 가능 (정규식 `/^\d*\.?\d{0,1}$/`로 입력 자체를 막음)
- 성별 필수 선택
- 에러 메시지는 필드를 한 번 건드린 뒤(`touched`) 또는 제출 시도 시에만 표시
- 하나라도 유효하지 않으면 "다음" 버튼 disabled

**설계상 결정 사항 (바꾸기 전에 이유 확인)**
- 입력값은 state에 **문자열**로 저장 → 입력 중 `"17."` 같은 상태를 허용하기 위해. 제출할 때 `Number()`로 변환.
- `type="number"` 대신 `type="text"` + `inputMode="decimal"` → 모바일 숫자 키패드는 띄우면서 number input의 브라우저별 이상 동작을 피함.
- 에러는 state가 아니라 매 렌더마다 `validate()`로 계산하는 파생 값.
- 성별 라디오는 숨기고 `<label>`을 버튼처럼 스타일링 (접근성 위해 `opacity: 0` 사용, `display:none` 아님).

## 7. 현재 진행 상황 (2026-12-10 기준)

- [x] Vite + React 프로젝트 생성
- [x] 키 · 몸무게 · 성별 입력 폼 + 검증 + 스타일
- [x] 코드 주석, README, CLAUDE.md 작성
- [x] GitHub `신선혜` 브랜치의 `body-info-form/` 폴더에 업로드

## 8. 다음 할 일 (후보)

- 입력값을 사용하는 다음 화면 만들기 (예: BMI/체형 계산, 스타일 추천) — 팀 기획 확인 필요
- 다음 화면이 생기면 `App.jsx`의 임시 `<pre>` JSON 출력 제거, 화면 전환(step state 또는 react-router) 추가
- 팀에서 키/몸무게 허용 범위 기준을 정하면 `LIMITS` 수정
- `index.html`의 `<title>`과 `lang="en"`을 서비스명 / `ko`로 변경
- 사용하지 않는 `src/assets/` 템플릿 이미지 정리

## 9. 작업 시 주의

- 코드에 한국어 주석을 달아 다른 팀원(그리고 다른 AI)이 이해할 수 있게 유지한다.
- `node_modules/`, `dist/`는 `.gitignore`에 있으므로 커밋하지 않는다.
- 새 컴포넌트는 `src/components/컴포넌트명.jsx` + 같은 이름의 `.css`로 만든다.
