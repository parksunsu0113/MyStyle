# MyStyle — AI 코디 추천

---
미림 마이스터고 1-4 공동 협업 작업
---

갈 장소를 고르면 내 체형에 맞는 코디를 글과 마네킹 이미지로 추천하고, 내 옷을 사진으로 등록해 관리하는 웹 앱입니다.
팀원 코드(이가흔 앱 틀 · 신선혜 신체 입력 · 백수민 장소 기반 코디 · 조예지 옷장)를 Next.js 앱 하나로 합쳤습니다.

| 화면 | 하는 일 |
| --- | --- |
| `/auth` | 이메일 가입·로그인 (Supabase Auth) |
| `/profile` | 성별·키·몸무게(필수) + 치수 6개(선택) 저장. 빈 치수는 코디 때 키·몸무게로 추정 |
| `/coordi` | 카카오맵에서 장소 선택 → Gemini가 코디 글 작성 → Cloudflare가 마네킹 이미지 생성 → 기록 저장 |
| `/history` | 내 코디 기록 (최신순, 삭제 가능) |
| `/wardrobe` | 옷 사진 분석(Gemini) + 흰 배경 상품 이미지(Cloudflare), 직접 입력도 가능 |

하루 사용 한도: 코디 생성 20회, 사진 분석 30회 (계정별).

## 실행 방법

Node.js 20 이상이 필요합니다.

```bash
npm install
cp .env.example .env.local   # 아래 "필요한 키"를 채운다
npm run dev                  # http://localhost:3000
```

| 명령 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 |
| `npm run build` / `npm run start` | 배포용 빌드 / 실행 |
| `npm test` | 단위·API 테스트 (Vitest) |
| `npm run lint` | ESLint |
| `npm run ai:smoke` | 실제 키로 Gemini 글·Cloudflare 이미지 호출 확인 |

## 필요한 키 (`.env.local`)

`.env.local`은 git에 올라가지 않습니다. 키를 채팅이나 코드에 붙여 넣지 마세요.
`NEXT_PUBLIC_`이 붙은 값만 브라우저에 공개되며, 나머지는 서버에서만 읽습니다.

| 변수 | 받는 곳 | 비고 |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | [Supabase 대시보드](https://supabase.com/dashboard) → 프로젝트 → Project Settings → API | 공개해도 되는 값 |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | 같은 화면의 Publishable key (`sb_publishable_…`) | 공개 키. **service_role / secret 키는 쓰지 않음** |
| `GEMINI_API_KEY` | [Google AI Studio → API keys](https://aistudio.google.com/apikey) | 서버 전용 |
| `GEMINI_TEXT_MODEL` | — | 기본 `gemini-3.5-flash-lite` (모델 변경 시 여기만 바꾸면 됨) |
| `CLOUDFLARE_ACCOUNT_ID` | [Cloudflare 대시보드](https://dash.cloudflare.com/) → Workers AI → 계정 ID | 서버 전용 |
| `CLOUDFLARE_API_TOKEN` | [Cloudflare → API 토큰 만들기](https://dash.cloudflare.com/profile/api-tokens) → "Workers AI" 템플릿 | 서버 전용 |
| `CLOUDFLARE_IMAGE_MODEL` | — | 코디 마네킹, 기본 `@cf/black-forest-labs/flux-1-schnell` |
| `CLOUDFLARE_WARDROBE_MODEL` | — | 옷장 상품 이미지, 기본 `@cf/black-forest-labs/flux-2-klein-4b` |
| `NEXT_PUBLIC_KAKAO_MAP_JS_KEY` | [Kakao Developers → 내 애플리케이션](https://developers.kakao.com/console/app) → 앱 → 플랫폼 키 → JavaScript 키 | 같은 앱에서 **카카오맵 사용 ON**, **JavaScript SDK 도메인에 `http://localhost:3000`** 등록 필요 |

## 데이터베이스 (Supabase)

`supabase/migrations/`의 SQL을 순서대로 적용합니다 (Supabase 대시보드 SQL Editor 또는 Supabase CLI).

- 테이블: `profiles`, `coordi_history`, `wardrobe_items`, `usage_counters` — 모두 RLS로 **본인 행만** 읽기·쓰기
- 비공개 Storage 버킷: `coordi-images`, `wardrobe-images` — 경로 `{사용자 id}/…`, 본인 폴더만 접근, 화면에는 1시간짜리 서명 URL
- `consume_quota(p_kind)` 함수: 하루 한도(코디 20 · 분석 30)를 DB 안에서 고정해 증가
- 가입 확인 메일은 꺼 두었습니다 (Authentication → Sign In / Providers → Email → Confirm email OFF). 실제 배포 시에는 켜는 것을 권장합니다.

## 실패했을 때의 동작

- 이미지 생성(Cloudflare) 실패 → 코디는 글만 저장, 옷장은 원본 사진으로 등록
- 글 생성(Gemini) 실패 → 아무것도 저장하지 않고 다시 시도 안내
- 로그인 안 함 → API 401, 하루 한도 초과 → 429

## 폴더 구조

```
src/
  app/            화면과 API (api/coordinate, api/scan, api/wardrobe)
  components/     화면 조각 (body, coordi, wardrobe, Navbar…)
  lib/
    ai/           Gemini·Cloudflare 호출 (AI 교체 시 여기만 수정)
    body/         신체 값 검증·추정
    coordi/       코디 프롬프트·생성·기록
    wardrobe/     업로드 검증·사진 분석·옷 목록
    supabase/     Supabase 클라이언트·DB 타입
supabase/migrations/   DB 스키마
docs/superpowers/      설계 문서와 구현 계획
```
