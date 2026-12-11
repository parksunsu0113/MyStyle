# CLAUDE.md — AI 작업 인수인계 문서

> 이 파일은 다음에 이 프로젝트를 이어서 작업할 AI(Claude 등)를 위한 문서입니다.
> 작업을 마칠 때 "현재 진행 상황"과 "다음 할 일"을 최신 상태로 고쳐 주세요.

## 1. 프로젝트 개요

- **팀 프로젝트명**: MyStyle — 미림마이스터고등학교 1-4 협업 프로젝트
- **이 폴더의 역할**: 사용자의 신체 정보(성별, 키, 몸무게, 어깨넓이, 하체 굵기, 가슴·허리둘레)를 입력받고, 입력한 대로 변하는 체형 그림을 보여 주는 화면
- **담당자**: 신선혜
- **전체 서비스 흐름(추정)**: 신체 정보 입력 → (체형 분석) → (스타일 추천).
  현재는 첫 단계인 입력 화면(폼 + 체형 미리보기)까지 구현됨. 뒤 단계는 팀 기획에 맞춰 확인할 것.

## 2. GitHub / 브랜치 규칙

- 저장소: https://github.com/parksunsu0113/MyStyle (팀 원본 저장소. 여기에 푸시할 것)
  - ⚠️ `fressh1566/MyStyle`은 개인 **포크**라서 팀원에게 안 보임. 여기에 푸시하지 말 것.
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
| `src/App.jsx` | 최상위. 왼쪽 그림 / 오른쪽 폼 2단 배치. `preview`(입력 중 값)를 그림에, `result`(제출 값)는 **임시로 JSON `<pre>` 출력** (다음 화면 생기면 제거) |
| `src/App.css` | 2단 레이아웃, 카드 스타일. 720px 이하에서 1단 |
| `src/constants/body.js` | 공용 상수: `LIMITS`(키·몸무게·어깨너비·허벅지둘레·가슴둘레·허리둘레 범위), `GENDERS`, `SHAPE_SLIDERS`(어깨넓이·하체 굵기 슬라이더 문구), `GIRTH_SLIDERS`, `MEASURE_KEYS`(cm 치수 4개 이름), `DEFAULT_HEIGHT` |
| `src/utils/bodySize.js` | 폼·그림 공용 계산: `resolveBody()`(빈 키·몸무게 → 기본값, BMI), `estimateMeasures()`(어깨너비·허벅지둘레·가슴둘레·허리둘레 추정), `shapeParam()`(어깨너비·허벅지둘레 cm → 그림의 `sh`/`lo`), `bmiToFat()`, `lerp`/`clamp`/`inRange` |
| `src/components/BodyInfoForm.jsx` | **입력 폼.** 성별·키·몸무게·어깨넓이·하체 굵기·가슴/허리둘레 입력, 검증, onChange/onSubmit |
| `src/components/BodyInfoForm.css` | 폼 스타일 (BEM 클래스명) |
| `src/components/BodyFigure.jsx` | **체형 그림.** 입력값으로 2D SVG 사람 실루엣을 그리고 부드럽게 변형 |
| `src/components/BodyFigure.css` | 그림 색상·눈금자 스타일 |
| `src/index.css` | 전역 스타일 (배경색 등) |
| `src/assets/*` | Vite 템플릿 기본 이미지 — 현재 사용 안 함 |

## 6. 컴포넌트 상세

### 6-1. 화면 구성 (팀 스케치 기준)
왼쪽: 사람 그림(BodyFigure) / 오른쪽: [남자][여자] 버튼 → 키 입력 → 몸무게 입력
→ 어깨넓이 슬라이더(왼쪽 "넓습니다!" ↔ 오른쪽 "좁습니다..", 오른쪽 위에 "어깨너비 OOcm")
→ 하체 굵기 슬라이더(왼쪽 "두껍습니다.." ↔ 오른쪽 "얇습니다!!", 오른쪽 위에 "허벅지둘레 OOcm")
→ 둘레 박스(가슴둘레·허리둘레 슬라이더, 오른쪽에 cm 값) → [저장] 버튼.
어깨너비·허벅지둘레·가슴둘레·허리둘레의 cm 숫자는 입력칸이라 직접 타이핑할 수도 있다 (슬라이더와 양방향 연동).
사용자가 무엇이든 바꾸면 왼쪽 사람 체형이 바로 바뀐다.

### 6-2. 데이터 형식 (다른 팀원 기능과 연결할 때 이 형식을 기준으로)
```js
{
  height: number,            // cm (onChange에서는 빈 칸이면 null)
  weight: number,            // kg (onChange에서는 빈 칸이면 null)
  gender: 'male' | 'female', // onChange에서는 선택 전이면 ''
  shoulderWidth: number,     // 어깨너비 cm (25~70)
  thigh: number,             // 허벅지둘레 cm (40~200)
  chest: number,             // 가슴둘레 cm (60~200)
  waist: number,             // 허리둘레 cm (50~250)
  // ↑ 4개 모두 직접 안 정하면 키·몸무게·성별로 추정한 값 (estimateMeasures). 범위는 LIMITS
}
```
⚠️ 어깨넓이·하체 굵기 슬라이더는 스케치대로 왼쪽이 "넓음/두꺼움"이라 실제 `<input type=range>` 값은 `min + max - cm`로 뒤집어 씀 (`measureRange(name, true)`).
(예전 데이터의 `shoulder`·`lowerBody`(0~100)는 2026-12-11에 없앴고 cm 값 `shoulderWidth`·`thigh`로 바뀜)

### 6-3. BodyInfoForm
**Props**
- `onChange(data)` — 입력이 바뀔 때마다 호출 (useEffect). **매 렌더 같은 함수(setState 등)를 넘길 것** — 인라인 화살표 함수를 넘기면 무한 호출됨
- `onSubmit(data)` — 모든 값이 유효할 때 "저장" 버튼 누르면 호출
- `initialValues` — `{ height?, weight?, gender?, shoulderWidth?, thigh?, chest?, waist? }` 초기값 (선택)

**검증 규칙**
- 키: 50 ~ 250 cm, 몸무게: 10 ~ 300 kg (`constants/body.js`의 `LIMITS`에서 변경)
- 숫자는 소수점 이하 한 자리까지만 입력 가능 (정규식 `/^\d*\.?\d{0,1}$/`로 입력 자체를 막음)
- 성별 필수 선택, 슬라이더는 검증 없음
- 에러 메시지는 필드를 한 번 건드린 뒤(`touched`) 또는 제출 시도 시에만 표시
- 하나라도 유효하지 않으면 "저장" 버튼 disabled

**설계상 결정 사항 (바꾸기 전에 이유 확인)**
- 키·몸무게는 state에 **문자열**로 저장 → 입력 중 `"17."` 같은 상태를 허용하기 위해. 넘길 때 `toData()`에서 `Number()` 변환.
- `type="number"` 대신 `type="text"` + `inputMode="decimal"` → 모바일 숫자 키패드는 띄우면서 number input의 브라우저별 이상 동작을 피함.
- 에러는 state가 아니라 매 렌더마다 `validate()`로 계산하는 파생 값.
- cm 입력칸(`measureInput()`): 정수 3자리까지만 입력. 타이핑 중인 글자는 `drafts` state에 따로 두고, 범위 안의 값이 되는 순간 바로 반영(슬라이더·그림 이동). 포커스가 빠지거나 Enter면 `drafts`를 지우고 실제 값을 표시(범위 밖 값은 버려짐). 범위 밖이면 빨간 테두리 + "OO~OOcm 사이로 입력해 주세요." (입력 도중 자릿수가 모자랄 땐 에러를 안 띄움). Enter는 폼 제출을 막음.
- 치수 4개(어깨너비·허벅지둘레·가슴둘레·허리둘레, `MEASURE_KEYS`)는 모두 같은 방식: state에서 `null` = "아직 직접 안 정함". 이때는 `estimateMeasures()` 추정값을 보여 주고("추정" 표시) 데이터로도 넘김. 슬라이더를 움직이거나 cm를 입력하면 그 값으로 고정되고 "자동" 버튼으로 다시 `null`로 되돌림. 그래서 키·몸무게를 바꾸면 직접 안 정한 둘레는 따라 바뀜. 직접 정한 값은 키·몸무게를 바꿔도 그대로.
- 성별 라디오는 숨기고 `<label>`을 버튼처럼 스타일링 (접근성 위해 `opacity: 0` 사용, `display:none` 아님).

### 6-4. BodyFigure (2D SVG, 외부 라이브러리 없음)
- 입력 → 그림 반영: 성별(남: 어깨 넓고 일자 허리 + 짧은 머리 / 여: 잘록한 허리·넓은 골반 + 긴 머리 / 미선택: 중간, 머리카락 없음),
  키(발바닥 기준 전체 scale, 200cm = scale 1, 왼쪽 눈금자 50cm 간격), 몸무게(키와 BMI 계산 → 두께 `fat`, BMI 21 = 1.0),
  어깨너비(`shapeParam()` → `sh`), 허벅지둘레(`shapeParam()` → `lo` → 골반·허벅지·종아리. 추정값이면 sh = lo = 0.5),
  가슴·허리둘레(`cr`/`wr` = 입력 둘레 ÷ `estimateMeasures()` 추정 둘레. 1이면 기본 체형 그대로. 가슴이 넓어지면 `chestDelta`만큼 몸통 위쪽과 팔이 바깥으로 이동, 허리는 `wa`에 곱함). 가슴(`CHEST_Y`)·허리(`WAIST_Y`) 위치에 점선 타원으로 둘레 표시.
  극단적인 값(예: 가슴 200 + 허리 50)에서 그림이 무너지지 않게 `cr`·`wr`·`sh`·`lo`는 범위를 잘라서 씀 → 그림 변형에는 한계가 있고, 넘기는 데이터는 입력값 그대로.
- 키·몸무게가 비었거나 범위 밖(입력 도중 "17" 등)이면 기본값(성별별 기본 키, BMI 21)으로 그림 → 타이핑 중 그림이 튀지 않음.
- 좌표 계산은 `buildShape()` 한 함수에 모여 있음. 체형 비율 조절은 여기 숫자만 고치면 됨 (y 기준점 주석 참고).
- 몸통·다리·팔 모두 곡선 path 채우기. 골반이 가장 넓은 곳(`HIP_Y`)에서 몸통 곡선과 다리 바깥선이 둘 다 수직 방향이라 허리→골반→허벅지가 꺾임 없이 이어짐 (여자 엉덩이 곡선). 팔은 중심선(어깨→팔꿈치→손목, `ARM_Y`)을 따라 `ARM_PROFILE` 두께표(삼각근·이두·팔꿈치·아래팔 근육)대로 점을 찍고 `smoothPath()`(Catmull-Rom 곡선)로 이음. 몸통 어깨 끝과 겨드랑이는 팔 도형 안쪽으로 들어가 있어서 어깨선은 팔 도형이 그림. 몸 색은 `BodyFigure.css`의 `.body-figure__body`.
- 손은 **차렷 자세 옆모습**(손바닥이 허벅지 쪽, 손등이 바깥 옆): 윤곽 `HAND_PATH`(엄지가 앞쪽으로 살짝 나오고 손가락은 손바닥 쪽으로 살짝 말림) + 엄지·손가락 경계선 `HAND_LINES`. 팔 도형은 손목에서 직선으로 끝나고 손이 그 위를 덮음(곡선으로 닫으면 손목에 혹이 생김). 발은 `FOOT_PATH` + 발가락 구분선 `FOOT_LINES`. 둘 다 손목·발목 위치로 옮겨 그림. 손은 아래팔 각도로 회전(`handAngle`), 왼쪽은 `scale(-1)`로 좌우 반전 → 엄지가 몸 안쪽. 크기는 몸 두께에 따라 `handScale`/`footScale`.
- 애니메이션: `useSmooth()` 훅이 requestAnimationFrame으로 목표값에 매 프레임 20%씩 접근. 목표값 객체는 `useMemo`로 만들어야 함.

## 7. 현재 진행 상황 (2026-12-11 기준)

- [x] Vite + React 프로젝트 생성
- [x] 키 · 몸무게 · 성별 입력 폼 + 검증 + 스타일
- [x] 코드 주석, README, CLAUDE.md 작성
- [x] GitHub `신선혜` 브랜치의 `body-info-form/` 폴더에 업로드 (폼까지)
- [x] 팀 스케치대로 레이아웃 변경 + 어깨넓이·하체 굵기 슬라이더 + 입력값에 따라 변하는 2D 체형 그림(BodyFigure)
- [x] 체형 그림 다듬기: 손(차렷 자세 옆모습), 발(정면 발 모양), 팔(근육 굴곡 + 겨드랑이 틈), 허리→골반→허벅지 이어지는 곡선
- [x] 체형 그림 + 손·발·팔·골반 곡선 다듬기까지 GitHub `신선혜` 브랜치에 업로드
- [x] 가슴둘레·허리둘레 슬라이더(cm, 키·몸무게로 자동 추정) + 그림 반영 (2026-12-11)
- [x] 어깨너비·허벅지둘레 cm 표시, 버튼 이름 "다음" → "저장" (2026-12-11)
- [x] 어깨너비·허벅지둘레·가슴둘레·허리둘레를 cm 입력칸으로 직접 입력 가능 (2026-12-11)
- [x] 치수 범위 고정: 어깨너비 25~70, 허벅지둘레 40~200, 가슴둘레 60~200, 허리둘레 50~250 cm. 어깨·하체도 cm로 저장(`shoulder`·`lowerBody` 0~100 제거) (2026-12-11)

## 8. 다음 할 일 (후보)

- 필요하면 엉덩이(힙)둘레도 같은 방식(`LIMITS` + `MEASURE_KEYS` + `GIRTH_SLIDERS` + `estimateMeasures`)으로 추가 가능
- 입력값을 사용하는 다음 화면 만들기 (예: 스타일 추천) — 팀 기획 확인 필요
- 다음 화면이 생기면 `App.jsx`의 임시 `<pre>` JSON 출력 제거, 화면 전환(step state 또는 react-router) 추가
- 팀에서 키/몸무게 허용 범위 기준을 정하면 `LIMITS` 수정
- 원하면 체형 그림을 3D(three.js / @react-three/fiber)로 교체 가능 — 데이터 형식(6-2)만 유지하면 됨
- `index.html`의 `<title>`과 `lang="en"`을 서비스명 / `ko`로 변경
- 사용하지 않는 `src/assets/` 템플릿 이미지 정리

## 9. 작업 시 주의

- 코드에 한국어 주석을 달아 다른 팀원(그리고 다른 AI)이 이해할 수 있게 유지한다.
- `node_modules/`, `dist/`는 `.gitignore`에 있으므로 커밋하지 않는다.
- 새 컴포넌트는 `src/components/컴포넌트명.jsx` + 같은 이름의 `.css`로 만든다.
