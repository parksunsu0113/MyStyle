# MyStyle 통합 앱 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 팀원 4명의 기능(앱 틀·신체 입력·AI 코디·옷장)을 로그인·Supabase 저장이 되는 Next.js 앱 하나로 `Fianl/`에 합친다.

**Architecture:** 새 Next.js(App Router, TypeScript, Tailwind) 앱에 팀원 화면을 옮겨 넣는다. 데이터·로그인·이미지 저장은 Supabase(RLS로 사용자별 격리), AI 호출은 `src/lib/ai/` 한 곳(글·비전 = Gemini, 이미지 = Cloudflare Workers AI)에 모은다. 모든 AI API는 로그인 세션과 하루 사용 상한을 거친다.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind 4, `@supabase/ssr` + `@supabase/supabase-js`, `@google/genai`, `sharp`, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-13-mystyle-integration-design.md`

원본 코드 위치(읽기 전용, 절대 수정 금지): `C:\Users\user\Desktop\새 폴더 (2)\코드\{이,신,백,조}\MyStyle--`

## Global Constraints

- 팀원 원본 폴더(`박/백/신/이/조/선배`)는 읽기만 한다.
- 성별·키·몸무게 필수, 어깨너비·허벅지·가슴·허리·팔둘레·신발 사이즈 선택(빈 칸은 DB NULL).
- 범위: height 50~250, weight 10~300, shoulderWidth 25~70, thigh 40~200, chest 60~200, waist 50~250, arm 15~60 (cm/kg), shoeSize 200~320 (mm).
- `gender`는 `'male' | 'female'`만.
- 글·비전은 Gemini, 이미지는 Cloudflare. 모델명은 환경변수 `GEMINI_TEXT_MODEL`(기본 `gemini-3.5-flash-lite`, 조예지 코드 값), `CLOUDFLARE_IMAGE_MODEL`(기본 `@cf/black-forest-labs/flux-1-schnell`, 백수민 코드 값).
- 비밀 키는 서버 코드에서만 읽고 `NEXT_PUBLIC_` 접두사 금지. 예외: Supabase URL·publishable 키, 카카오 JS 키. Supabase service role 키 사용 금지.
- 하루 상한: 코디 20회, 스캔 30회 (사용자별, KST 날짜 기준).
- 업로드: JPG/PNG/WEBP, 최대 4MB.
- 이 Next.js 버전은 학습 데이터와 다를 수 있다. 라우팅·미들웨어(Next 16에서 `proxy.ts`로 바뀌었는지 등)·서버 액션 API는 구현 전 `node_modules/next/dist/docs/` 또는 Context7로 확인한다.
- 화면 문구는 한국어.
- 키 요청: 해당 Task 시작 시 사용자에게 받는 곳 링크와 함께 요청하고, 사용자가 `.env.local`에 직접 넣는다(채팅에 키를 붙여 넣게 하지 않는다).

## Review Focus

1. 키·몸무게에 빈 문자열·문자·범위 밖 값 → 저장 거부 + 한국어 오류 메시지 (Task 2 테스트).
2. 사용자 B가 사용자 A의 profiles/coordi_history/wardrobe_items 행이나 Storage 파일을 읽기·수정 → 0행/거부 (Task 3 검증).
3. Gemini가 JSON이 아닌 응답을 주거나 Cloudflare 이미지 생성 실패 → 코디는 글만 저장(`image_path` NULL), 옷장은 원본 사진으로 등록 (Task 7·9 테스트).
4. 로그인 없이 `/api/coordinate`·`/api/scan` 호출 → 401, 하루 상한 초과 → 429 (Task 6·7·9 테스트).
5. 프로필 필수값이 없는 상태로 코디 생성 → 400 + 프로필로 안내 (Task 7 테스트).

---

### Task 1: 앱 뼈대 + 이가흔 앱 틀

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `vitest.config.ts`, `.gitignore`, `.env.example`
- Create: `src/app/layout.tsx`, `src/app/page.tsx`(홈), `src/app/{coordi,history,preference,wardrobe,profile,auth}/page.tsx`
- Create: `src/lib/routes.ts` (이가흔 `src/types/routes.ts` 이식), `src/components/Navbar.tsx`, `src/components/CardIllustrations.tsx`, `src/components/HomeCards.tsx`
- Test: `src/lib/routes.test.ts`

**Interfaces:**
- Produces: `ROUTES: { id: PageRoute; label: string; path: string; fullTitle: string }[]`, `type PageRoute = 'home'|'coordi'|'history'|'preference'|'wardrobe'|'profile'`, `PROTECTED_PATHS: string[]` (`/coordi`,`/history`,`/preference`,`/wardrobe`,`/profile`)

- [ ] **Step 1:** `git init`, `create-next-app`(TypeScript, Tailwind, App Router, `src/`, ESLint)로 `Fianl/`에 생성(기존 `docs/` 유지). Vitest 추가, `npm test` 스크립트 = `vitest run`.
- [ ] **Step 2:** `.env.example`에 키 이름만: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `GEMINI_API_KEY`, `GEMINI_TEXT_MODEL`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_IMAGE_MODEL`, `NEXT_PUBLIC_KAKAO_MAP_JS_KEY`. `.gitignore`에 `.env*.local`.
- [ ] **Step 3: 실패 테스트** `routes.test.ts`: ROUTES의 path가 `['/','/coordi','/history','/preference','/wardrobe','/profile']`이고, `PROTECTED_PATHS`에 `/`와 `/auth`가 없음.
- [ ] **Step 4:** `npm test` → FAIL.
- [ ] **Step 5:** 이가흔 `routes.ts`·`Navbar.tsx`·`HomePage.tsx`·`CardIllustrations.tsx`를 `next/link` 기반으로 이식(`onNavigate` prop 제거). 홈 외 페이지는 제목 + "준비 중" 자리표시.
- [ ] **Step 6:** `npm test` PASS, `npm run build` 성공, `npm run dev` 후 6개 경로 200.
- [ ] **Step 7:** Commit `feat: 앱 뼈대와 이가흔 앱 틀 이식`

### Task 2: 신체 정보 도메인 (범위·검증·추정)

**Files:**
- Create: `src/lib/body/limits.ts`, `src/lib/body/validate.ts`, `src/lib/body/estimate.ts`
- Test: `src/lib/body/validate.test.ts`, `src/lib/body/estimate.test.ts`

**Interfaces:**
- Produces:
  - `LIMITS` (Global Constraints 값, 신선혜 `constants/body.js`와 같은 모양 + `shoeSize.step: 5`)
  - `type Gender = 'male'|'female'`
  - `interface BodyInfo { gender: Gender; height: number; weight: number; shoulderWidth: number|null; thigh: number|null; chest: number|null; waist: number|null; arm: number|null; shoeSize: number|null }`
  - `validateBody(input: unknown): { ok: true; value: BodyInfo } | { ok: false; errors: Partial<Record<keyof BodyInfo, string>> }`
  - `estimateMeasures(gender: Gender, height: number, weight: number): Record<'shoulderWidth'|'thigh'|'chest'|'waist'|'arm'|'shoeSize', number>` (신선혜 `utils/bodySize.js` 이식)
  - `fillMissing(body: BodyInfo): { values: Record<keyof BodyInfo, number|Gender>; estimated: (keyof BodyInfo)[] }`

- [ ] **Step 1: 실패 테스트** `validate.test.ts`:
  - `{gender:'female',height:170,weight:65}` → ok, 선택 6개 모두 `null`
  - `gender` 없음 / `'unselected'` → `errors.gender`
  - `height: ''`, `'abc'`, `49`, `251` → `errors.height`; `weight: 301` → `errors.weight`
  - `shoulderWidth: 24` → `errors.shoulderWidth`; `shoulderWidth: ''` → ok, `null`
  - 숫자 문자열 `'170'` → `170`
- [ ] **Step 2: 실패 테스트** `estimate.test.ts`: 신선혜 `bodySize.js`를 원본에서 실행한 값 3쌍(male 175/70, female 161/56, female 150/90)을 기대값으로 고정하고 일치; `fillMissing`은 입력값 있는 칸을 그대로 두고 `estimated`에 빈 칸 이름만 담음.
- [ ] **Step 3:** `npm test` → FAIL.
- [ ] **Step 4:** 구현. 오류 문구 형식: `"키는 50~250cm 사이로 입력해 주세요."`
- [ ] **Step 5:** `npm test` PASS.
- [ ] **Step 6:** Commit `feat: 신체 정보 범위·검증·추정 로직`

### Task 3: Supabase 스키마·RLS·Storage

**Files:**
- Create: `supabase/migrations/0001_init.sql` (적용은 Supabase MCP `apply_migration`, 프로젝트 `tlsfkgzqayktitrgatum`)
- Create: `src/lib/supabase/database.types.ts` (MCP `generate_typescript_types` 결과)

**Interfaces:**
- Produces: 테이블 `profiles`, `coordi_history`, `wardrobe_items`, `usage_counters`; 함수 `consume_quota(p_kind text, p_limit int) returns boolean`; 버킷 `coordi-images`, `wardrobe-images`(비공개)

- [ ] **Step 1:** SQL 작성 — 스펙 6장 컬럼·check 제약(범위는 Global Constraints 값 그대로), `updated_at` 트리거, 모든 테이블 RLS + `user_id = auth.uid()`(profiles는 `id = auth.uid()`) select/insert/update/delete 정책.
  - `usage_counters(user_id uuid, kind text check in ('coordinate','scan'), day date, count int, primary key(user_id,kind,day))`
  - `consume_quota`: `security definer`, `auth.uid()` 기준, KST(`(now() at time zone 'Asia/Seoul')::date`) 날짜 행을 upsert로 +1, 증가 후 값이 `p_limit` 초과면 되돌리고 `false`.
  - Storage 정책: 버킷별로 `(storage.foldername(name))[1] = auth.uid()::text`일 때만 select/insert/delete.
- [ ] **Step 2:** `apply_migration` 적용, `get_advisors(security)` 경고 0건(남으면 수정).
- [ ] **Step 3: RLS 검증** `execute_sql`로 테스트 사용자 A·B를 `auth.users`에 만들고 `set local role authenticated; set local request.jwt.claims = '{"sub":"<A>"}'`로 A 행 insert → B 클레임으로 select 0행, update 0행 확인. `consume_quota('coordinate',2)` 3회 → `true,true,false`. 확인 후 테스트 사용자 삭제.
- [ ] **Step 4:** 타입 생성해 `database.types.ts` 저장.
- [ ] **Step 5:** Commit `feat: Supabase 스키마·RLS·Storage`

### Task 4: Supabase 연결 + 로그인

**키 요청:** Claude가 MCP `get_project_url`·`get_publishable_keys`로 값을 가져와 사용자에게 `.env.local`에 넣을 두 줄을 안내. 사용자에게 "Confirm email" 끄기 요청: https://supabase.com/dashboard/project/tlsfkgzqayktitrgatum/auth/providers

**Files:**
- Create: `src/lib/supabase/server.ts`, `src/lib/supabase/client.ts`, `src/proxy.ts`(또는 이 버전의 미들웨어 파일명), `src/app/auth/page.tsx`, `src/app/auth/actions.ts`, `src/lib/auth/redirect.ts`
- Modify: `src/components/Navbar.tsx` (로그인 상태·로그아웃)
- Test: `src/lib/auth/redirect.test.ts`

**Interfaces:**
- Consumes: `PROTECTED_PATHS` (Task 1)
- Produces: `createServerSupabase(): Promise<SupabaseClient<Database>>`, `createBrowserSupabase()`, `requireUser(): Promise<{ supabase; user }>` (없으면 `redirect('/auth')`), `getApiUser(): Promise<{ supabase; user } | null>` (API용, 401 판단), `decideRedirect(path: string, loggedIn: boolean, hasProfile: boolean): string | null`

- [ ] **Step 1: 실패 테스트** `decideRedirect`: 비로그인 `/coordi` → `/auth?next=/coordi`; 비로그인 `/` → null; 로그인·프로필 없음 `/coordi` → `/profile`; 로그인·프로필 없음 `/profile` → null; 로그인 `/auth` → `/`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** 구현. `@supabase/ssr` 쿠키 방식(Context7로 현재 API 확인). 프로필 존재 여부는 proxy에서 조회하지 말고 보호 페이지의 서버 컴포넌트에서 `requireUser` 후 확인. 로그인 화면은 이메일·비밀번호, 회원가입/로그인 탭, 오류 한국어.
- [ ] **Step 4:** `npm test` PASS. 수동: 가입 → 로그인 → `/coordi` 접근 시 `/profile`로, 로그아웃 후 `/coordi` → `/auth`.
- [ ] **Step 5:** Commit `feat: Supabase 로그인과 보호 경로`

### Task 5: 프로필 = 신선혜 신체 입력 폼

**Files:**
- Create: `src/components/body/BodyInfoForm.tsx` + `.css`, `src/components/body/BodyFigure.tsx` + `.css` (신선혜 원본 이식, TSX 변환)
- Create: `src/app/profile/page.tsx`, `src/app/profile/actions.ts`
- Test: `src/app/profile/actions.test.ts`

**Interfaces:**
- Consumes: `LIMITS`, `validateBody`, `estimateMeasures`, `BodyInfo` (Task 2), `requireUser` (Task 4)
- Produces: `saveProfile(input: unknown): Promise<{ ok: true } | { ok: false; errors: Record<string,string> }>`, `getProfile(): Promise<BodyInfo | null>` (`src/lib/profile.ts`)

- [ ] **Step 1: 실패 테스트** `saveProfile`(Supabase 클라이언트 모킹): 유효 입력 → `profiles` upsert에 snake_case 컬럼(`shoulder_width` 등)과 `null` 전달; 키 누락 → upsert 호출 없음 + `errors.height`.
- [ ] **Step 2:** FAIL 확인.
- [ ] **Step 3:** 구현. 폼은 원본 UI(체형 그림·슬라이더·직접 입력 연동) 유지, 선택 항목에 "(선택)" 표시. 선택 항목을 건드리지 않으면 그림은 추정값, 저장은 `null`. 원본의 `<pre>` JSON 출력 제거, 저장 후 "저장했어요" 표시. "나가기"는 홈으로. 원본의 `LIMITS`·`bodySize` 대신 Task 2 모듈 사용.
- [ ] **Step 4:** PASS. 수동: 저장 → 새로고침 후 값 유지, 선택 칸 비워 저장 → DB NULL.
- [ ] **Step 5:** Commit `feat: 프로필 신체 정보 입력·저장`

### Task 6: AI 모듈 + 하루 상한

**키 요청:** Gemini https://aistudio.google.com/apikey · Cloudflare 토큰 https://dash.cloudflare.com/profile/api-tokens ("Workers AI" 템플릿) · 계정 ID https://dash.cloudflare.com (Workers AI 화면)

**Files:**
- Create: `src/lib/ai/text.ts`, `src/lib/ai/vision.ts`, `src/lib/ai/image.ts`, `src/lib/ai/errors.ts`, `src/lib/usage.ts`
- Test: `src/lib/ai/text.test.ts`, `src/lib/ai/image.test.ts`, `src/lib/usage.test.ts`

**Interfaces:**
- Produces:
  - `generateJson<T>(opts: { system: string; user: string; schema: object }): Promise<T>` — JSON 파싱 실패 시 `AiError('INVALID_JSON')`
  - `analyzeImage<T>(opts: { instruction: string; image: Buffer; mimeType: string; schema: object }): Promise<T>`
  - `generateImage(prompt: string, opts: { width: number; height: number; inputImage?: Buffer }): Promise<Buffer>` — 실패 시 `AiError('IMAGE_FAILED')`
  - `class AiError extends Error { code: 'NO_KEY'|'INVALID_JSON'|'IMAGE_FAILED'|'UPSTREAM' }`
  - `consumeQuota(supabase, kind: 'coordinate'|'scan'): Promise<boolean>` (RPC `consume_quota`, 상한 20/30)
  - `QUOTA = { coordinate: 20, scan: 30 }`

- [ ] **Step 1: 실패 테스트**: `generateJson`이 SDK 응답 `'{"a":1}'` → `{a:1}`, `'not json'` → `INVALID_JSON`; 키 없음 → `NO_KEY`. `generateImage`가 fetch 모킹으로 Cloudflare `{ result: { image: <base64> } }` → Buffer, HTTP 500 → `IMAGE_FAILED`. `consumeQuota`가 `rpc('consume_quota',{p_kind:'scan',p_limit:30})` 호출.
- [ ] **Step 2:** FAIL 확인.
- [ ] **Step 3:** 구현. Gemini 호출은 조예지 `route.js` 방식(`ai.models.generateContent`, `responseMimeType: 'application/json'`, `responseSchema`); Cloudflare 호출·응답 처리는 백수민 `server.ts` 512행 부근 방식. 모델명은 Global Constraints 환경변수.
- [ ] **Step 4:** PASS. 실제 키로 한 번씩 호출하는 스크립트 `scripts/ai-smoke.ts` 실행(글 1회, 이미지 1장) 성공.
- [ ] **Step 5:** Commit `feat: AI 모듈(Gemini·Cloudflare)과 하루 상한`

### Task 7: 코디 생성 API + 코디 화면

**키 요청:** 카카오 JS 키 https://developers.kakao.com/console/app → 앱 → 앱 키 → JavaScript 키, 플랫폼 → Web에 `http://localhost:3000` 등록

**Files:**
- Create: `src/lib/coordi/prompts.ts`, `src/lib/coordi/generate.ts`, `src/app/api/coordinate/route.ts`, `src/lib/storage.ts` (`signedUrl`, Task 8 인터페이스 참고)
- Create: `src/components/coordi/KakaoPlaceMap.tsx`, `src/types/kakao.d.ts`, `src/app/coordi/page.tsx`, `src/components/coordi/CoordiResult.tsx`
- Test: `src/lib/coordi/generate.test.ts`, `src/app/api/coordinate/route.test.ts`

**Interfaces:**
- Consumes: `getProfile`, `fillMissing`, `generateJson`, `generateImage`, `consumeQuota`, `getApiUser`
- Produces:
  - `interface SelectedPlace { id; placeName; categoryName; addressName?; roadAddressName?; lat; lng }` (백수민 타입)
  - `interface OutfitRecommendation { top; bottom; outer; shoes; accessories; reason }`
  - `buildPrompts(place: SelectedPlace, body: ReturnType<typeof fillMissing>): { system: string; user: string }`
  - `createCoordi(deps, place): Promise<{ id: string; recommendation: OutfitRecommendation; imageUrl: string | null }>`
  - `POST /api/coordinate` body `{ place: SelectedPlace }` → 200 위 객체 | 400 `{ error, needProfile?: true }` | 401 | 429 | 502

- [ ] **Step 1: 실패 테스트** `generate.test.ts`(AI·Supabase 모킹): 정상 → Storage `coordi-images/{uid}/{id}.png` 업로드 + `coordi_history` insert(`body_snapshot.estimated` 포함); 이미지 `IMAGE_FAILED` → insert의 `image_path` null, 결과 `imageUrl: null`; `INVALID_JSON` → throw, insert 없음. `buildPrompts`: user 프롬프트에 입력 치수와 "추정" 표시된 치수 모두 포함.
- [ ] **Step 2: 실패 테스트** `route.test.ts`: 비로그인 401; 프로필 없음 400 + `needProfile: true`; 상한 초과 429 `"오늘 코디 생성 횟수(20회)를 모두 사용했어요."`; `placeName` 빈 값·120자 초과 400.
- [ ] **Step 3:** FAIL 확인.
- [ ] **Step 4:** 구현. 프롬프트는 백수민 `server.ts` 시스템 프롬프트·마네킹 템플릿을 그대로 옮기고 신체 줄에 치수 6개 추가. 이미지는 9:16(576×1024). 화면은 백수민 `App.tsx`의 지도·결과 UI를 옮기되 localStorage 기록 제거. 400 `needProfile`이면 프로필 링크 표시.
- [ ] **Step 5:** PASS. 수동: 장소 선택 → 코디 글·마네킹 이미지 표시, Supabase에 행·파일 생성.
- [ ] **Step 6:** Commit `feat: 장소 기반 AI 코디 생성`

### Task 8: 코디 기록 화면

**Files:**
- Create: `src/app/history/page.tsx`, `src/app/history/actions.ts` (`src/lib/storage.ts`는 Task 7에서 생성)
- Test: `src/app/history/actions.test.ts`

**Interfaces:**
- Consumes: `requireUser`, `OutfitRecommendation`
- Produces: `signedUrl(supabase, bucket, path: string | null): Promise<string | null>` (1시간), `deleteCoordi(id: string): Promise<void>` (행 + Storage 파일 삭제)

- [ ] **Step 1: 실패 테스트** `deleteCoordi`: 행의 `image_path`가 있으면 Storage remove 후 행 delete, null이면 행만 delete.
- [ ] **Step 2:** FAIL 확인.
- [ ] **Step 3:** 구현. 최신순 카드(장소명·날짜·추천 5항목·이미지 또는 "이미지 없음"), 삭제 확인창. 비어 있으면 코디 화면 링크.
- [ ] **Step 4:** PASS. 수동: Task 7 결과가 보이고 삭제 시 DB·Storage에서 사라짐.
- [ ] **Step 5:** Commit `feat: 코디 기록 화면`

### Task 9: 옷장 (사진 분석 + 등록)

**Files:**
- Create: `src/lib/wardrobe/scan.ts`, `src/lib/wardrobe/upload.ts`, `src/app/api/scan/route.ts`, `src/app/api/wardrobe/route.ts`, `src/app/wardrobe/page.tsx`, `src/components/wardrobe/*` (조예지 `app/page.js` 이식)
- Test: `src/lib/wardrobe/upload.test.ts`, `src/app/api/scan/route.test.ts`, `src/app/api/wardrobe/route.test.ts`

**Interfaces:**
- Consumes: `analyzeImage`, `generateImage`, `consumeQuota`, `getApiUser`, `signedUrl`
- Produces:
  - `validateUpload(file: File): { ok: true } | { ok: false; error: string }` (형식·4MB)
  - `POST /api/scan` multipart `image` → `{ isClothing: boolean; name; feature; category: '상의'|'하의'|'신발'|'기타'|''; productImage: string | null }` (base64, 생성 실패 시 null)
  - `POST /api/wardrobe` multipart `image`, `productImage?`, `name`, `feature`, `category` → `{ id }`; `DELETE /api/wardrobe?id=` → 204

- [ ] **Step 1: 실패 테스트**: `validateUpload` — 4MB+1바이트 거부, `image/gif` 거부, `image/webp` 허용. `/api/scan` — 비로그인 401, 상한 초과 429, 이미지 생성 실패 시 200 + `productImage: null`. `/api/wardrobe` — `category`가 4종 밖이면 400, 정상 시 원본·상품 이미지 두 파일을 `wardrobe-images/{uid}/`에 올리고 insert.
- [ ] **Step 2:** FAIL 확인.
- [ ] **Step 3:** 구현. 분석 지침·스키마는 조예지 `route.js`, 이미지 전처리(`sharp`)·Cloudflare 호출은 조예지 `generate.js`에서 옮기되 `src/lib/ai/` 함수를 쓴다(모델은 `CLOUDFLARE_WARDROBE_MODEL` 기본 `@cf/black-forest-labs/flux-2-klein-4b`, `.env.example`에도 추가). 화면은 원본 흐름(직접 입력 / 사진 분석 → 확인·수정 → 등록), 목록은 DB에서 읽고 삭제 가능.
- [ ] **Step 4:** PASS. 수동: 옷 사진 등록 → 새로고침 후 목록 유지.
- [ ] **Step 5:** Commit `feat: 옷장 사진 분석·등록`

### Task 10: 마무리 검증

- [ ] **Step 1:** `npm test`, `npm run lint`, `npm run build` 모두 성공.
- [ ] **Step 2:** 새 계정으로 전체 흐름(가입 → 프로필 → 코디 → 기록 → 옷장) 수동 확인, 두 번째 계정에서 첫 계정 데이터가 안 보임 확인.
- [ ] **Step 3:** `get_advisors(security)` 재확인, `git grep`으로 키 문자열이 커밋되지 않았는지 확인.
- [ ] **Step 4:** `README.md`에 실행 방법·필요한 키·받는 곳 링크 작성. Commit `docs: 실행 방법과 키 안내`
