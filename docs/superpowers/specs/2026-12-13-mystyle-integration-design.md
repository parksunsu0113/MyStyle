# MyStyle 통합 앱 설계

작성일: 2026-12-13 · 위치: `Fianl/`

## 1. 목적

팀원 4명이 각자 브랜치에서 따로 만든 기능을 **로그인해서 실제로 쓰는 Next.js 앱 하나**로 합친다. 신체 정보와 장소(TPO)에 맞춘 AI 코디 추천, 코디 기록, 옷장 관리가 한 앱에서 이어지고, 데이터는 Supabase에 사용자별로 저장되어 새로고침이나 재로그인 후에도 남는다.

| 가져올 코드 | 원래 담당 | 통합 앱에서의 역할 |
|---|---|---|
| `이/` 앱 틀 (Navbar, HomePage, 6개 경로) | 이가흔 | 앱 뼈대·홈·메뉴 |
| `신/body-info-form` (BodyInfoForm, BodyFigure, bodySize) | 신선혜 | 프로필 → 신체 정보 입력 |
| `백/` (server.ts `/api/coordinate`, App.tsx, KakaoPlaceMap) | 백수민 | 코디 → 장소 선택 + AI 코디·마네킹 이미지 |
| `조/` (app/page.js, api/scan) | 조예지 | 옷장 → 사진 분석·상품 이미지 |

## 2. 목표 / 비목표 / 실패 조건

**목표**
- 이메일·비밀번호 회원가입/로그인 (Supabase Auth)
- 신체 정보: **성별·키·몸무게 필수**, 어깨너비·허벅지·가슴·허리·팔둘레·신발 사이즈 **선택**
- 코디: 카카오맵 장소 선택 → Gemini가 코디 글 + 영문 이미지 프롬프트 → Cloudflare가 9:16 마네킹 이미지
- 코디 기록: 생성한 코디가 DB에 쌓이고 목록으로 보임
- 옷장: 사진 업로드 → Gemini 의류 판별·이름/특징/종류 → Cloudflare 흰 배경 상품 이미지 → DB 저장
- AI 호출은 한 곳(`lib/ai/`)에 모아, 나중에 모델·제공자 교체 시 그 폴더만 수정

**비목표 (이번에 안 함)**
- 호불호(취향 분석) 기능 — 빈 페이지 유지
- 소셜 로그인(카카오·구글), 배포, 팀 원본 저장소로 push
- 팀원 원본 폴더(`박/백/신/이/조/선배`) 수정

**실패 조건**
- 로그인 안 한 사람이 AI API를 호출해 요금·한도를 소모할 수 있음
- 다른 사용자의 신체 정보·코디·옷장 데이터가 보이거나 수정됨
- API 키가 브라우저 코드나 Git에 노출됨 (카카오 JS 키는 원래 공개용이라 예외)

## 3. 결정된 사항 (사용자 결정)

- 프레임워크: **Next.js** (App Router)
- 신체 데이터 형식: **신선혜 폼 형식** — `gender: 'male' | 'female'`, 치수 9개
- 필수/선택: 성별·키·몸무게 필수, 나머지 6개 선택
- AI: **글(코디·의류 분석)은 Gemini**, **이미지 생성은 Cloudflare Workers AI** (무료 한도 내 사용). 나중에 변경 가능하게.
- DB·로그인: **사용자의 Supabase 계정**
- API 키는 작업 중 필요한 시점에 링크와 함께 요청
- Supabase 프로젝트: `mystyle` (ref `tlsfkgzqayktitrgatum`, 서울 ap-northeast-2, 조직 Andevstu, 무료) — Claude가 생성
- 가입 확인 메일: **끔** (시연 중 무료 메일 한도 문제 방지). 대시보드에서 사용자가 끈다:
  https://supabase.com/dashboard/project/tlsfkgzqayktitrgatum/auth/providers → Email → "Confirm email" 해제

## 4. 방식 (Approaches)

1. **새 Next.js 앱을 만들고 팀원 코드를 옮겨 넣기 — 선택 (Claude 판단)**
   이가흔 앱은 AI Studio 템플릿이라 Vite·Express 설정이 섞여 있고, 백수민 앱은 Express 서버다. 깨끗한 Next.js 틀에 화면·로직만 옮기면 충돌이 적다.
2. 이가흔 앱을 그대로 틀로 쓰기 — 6개 경로가 이미 있지만 쓰지 않는 Vite·Express 설정을 먼저 걷어내야 하고 그 과정이 꼬일 위험이 있어 제외.
3. 각 기능을 별도 앱으로 두고 링크로 잇기 — 로그인·DB를 공유하기 어려워 제외.

## 5. 화면과 흐름

```
[홈 /]  ── 누구나 접근
[로그인 /auth]  ── 회원가입·로그인
───────── 이하 로그인 필요 (미들웨어에서 /auth로 보냄) ─────────
[프로필 /profile]   신선혜 폼 + 체형 그림. 저장 → profiles
[코디 /coordi]      카카오맵 장소 선택 → [코디 만들기] → 결과 글 + 마네킹 이미지 → 자동 저장
                    필수 신체 정보(성별·키·몸무게)가 없으면 프로필로 안내
[코디기록 /history] 저장된 코디 카드 목록(최신순), 삭제 가능
[옷장 /wardrobe]    사진 업로드/촬영 → 분석 → 확인·수정 → 등록. 목록·삭제
[호불호 /preference] 준비 중 페이지
```

- 첫 로그인 후 신체 정보가 없으면 프로필로 보낸다 (Claude 판단).
- 코디 생성 시 선택 치수가 비어 있으면 `bodySize.estimateMeasures()` 추정값을 프롬프트에 쓰되, **DB에는 사용자가 입력한 값만 저장**한다 (빈 칸은 NULL).

## 6. 데이터 설계 (Supabase)

모든 테이블에 RLS를 켜고 **`user_id = auth.uid()`인 행만 읽기·쓰기** 가능.

**profiles** — 사용자당 1행
| 컬럼 | 타입 | 필수 | 범위(신선혜 LIMITS) |
|---|---|---|---|
| id | uuid PK = auth.users.id | ✓ | |
| gender | text check in ('male','female') | ✓ | |
| height | numeric | ✓ | 50~250 cm |
| weight | numeric | ✓ | 10~300 kg |
| shoulder_width | numeric | | 25~70 cm |
| thigh | numeric | | 40~200 cm |
| chest | numeric | | 60~200 cm |
| waist | numeric | | 50~250 cm |
| arm | numeric | | 15~60 cm |
| shoe_size | integer | | 200~320 mm |
| created_at / updated_at | timestamptz | ✓ | |

범위는 DB check 제약 + 서버 검증 + 폼 검증 세 곳에서 같은 값을 쓴다 (`lib/body/limits.ts` 하나에서 가져옴). → 관제센터가 지적한 "폼 범위와 API 범위 불일치" 해소.

**coordi_history**
| 컬럼 | 타입 |
|---|---|
| id | uuid PK |
| user_id | uuid → auth.users |
| place_name, category_name | text |
| place_lat, place_lng | double precision (nullable) |
| recommendation | jsonb (top, bottom, outer, shoes, accessories, reason) |
| body_snapshot | jsonb (생성 당시 사용한 신체값 + 추정 여부) |
| image_path | text (Storage 경로, 이미지 실패 시 NULL) |
| created_at | timestamptz |

**wardrobe_items**
| 컬럼 | 타입 |
|---|---|
| id | uuid PK |
| user_id | uuid → auth.users |
| name, feature | text |
| category | text check in ('상의','하의','신발','기타') |
| original_image_path | text |
| product_image_path | text (생성 실패 시 NULL → 원본 표시) |
| created_at | timestamptz |

**preferences** — 이번엔 만들지 않음 (비목표).

**Storage**: 비공개 버킷 `coordi-images`, `wardrobe-images`. 경로는 `{user_id}/{uuid}.png`, 정책으로 자기 폴더만 접근. 화면에는 signed URL로 표시 (Claude 판단).

## 7. 서버 API (Next.js Route Handlers)

| 경로 | 하는 일 |
|---|---|
| `POST /api/coordinate` | 로그인 확인 → profiles에서 신체값 읽기 → Gemini 코디 JSON → Cloudflare 이미지 → Storage 업로드 → coordi_history 저장 → 결과 반환 |
| `POST /api/scan` | 로그인 확인 → 형식·4MB 검증 → Gemini 의류 판별 → Cloudflare 상품 이미지 → 결과 반환 (등록은 사용자가 확인 후) |
| `POST /api/wardrobe` | 확인된 옷 정보·이미지를 Storage·DB에 저장 |

- 모든 AI API는 **로그인 세션 필수** (관제센터 🔴 지적 해소).
- 사용자별 하루 호출 상한 (코디 20회, 스캔 30회)을 DB 카운트로 막는다 — Cloudflare 무료 한도(하루 10,000 Neurons, 이미지 약 150장) 보호 (Claude 판단, 숫자는 조정 가능).
- 이미지 생성 실패 시: 코디는 글만 저장, 옷장은 원본 사진으로 등록 (조예지 방식 유지).

## 8. AI 모듈

```
lib/ai/
  text.ts    generateJson(prompt, schema)  ← 지금은 Gemini
  image.ts   generateImage(prompt, {aspect}) ← 지금은 Cloudflare FLUX
  vision.ts  analyzeClothing(image)        ← 지금은 Gemini
```
모델명은 환경변수(`GEMINI_TEXT_MODEL`, `CLOUDFLARE_IMAGE_MODEL`)로, 기본값은 팀원 코드가 쓰던 값에서 시작해 구현 시 현재 문서로 확인한다. 프롬프트(TPO 스타일리스트, 마네킹 템플릿, 의류 판별 지침)는 백수민·조예지 원문을 그대로 옮기고, 신체 치수 9개를 프롬프트에 추가한다.

## 9. 필요한 키와 요청 시점

| 키 (`.env.local`) | 누가 | 받는 곳 | 요청 시점 |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Claude (Supabase 연결) | 프로젝트 생성: https://supabase.com/dashboard | DB 작업 시작 시 |
| `GEMINI_API_KEY` | 사용자 | https://aistudio.google.com/apikey | 코디·옷장 AI 작업 시 |
| `CLOUDFLARE_API_TOKEN` | 사용자 | https://dash.cloudflare.com/profile/api-tokens ("Workers AI" 템플릿) | 이미지 작업 시 |
| `CLOUDFLARE_ACCOUNT_ID` | 사용자 | https://dash.cloudflare.com → Workers AI 화면 | 이미지 작업 시 |
| `NEXT_PUBLIC_KAKAO_MAP_JS_KEY` | 사용자 | https://developers.kakao.com/console/app → 앱 → JavaScript 키, 플랫폼 Web에 `http://localhost:3000` 등록 | 코디 화면 작업 시 |

키는 사용자가 `Fianl/.env.local`에 직접 넣는다. `.env.example`에 이름만 적어 두고 `.env.local`은 `.gitignore`.
Supabase service role 키는 쓰지 않는다.

## 10. 남은 판단 (구현 시)

- 컴포넌트 스타일: 이가흔 Tailwind 기준으로 통일, 신선혜·조예지의 일반 CSS는 그대로 옮겨도 됨
- 테스트: 신체 범위 검증, 추정값 계산, 하루 상한, RLS(다른 사용자 데이터 차단)는 테스트로 확인
- 패키지 버전은 설치 시점 최신 안정판
