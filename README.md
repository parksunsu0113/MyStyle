

# MyStyle AI — 나의 옷장
미림마이스터고등학교 1-4 협업 프로젝트입니다. 사용자가 의상 사진을 등록하면 Gemini가 의류 여부와 특징을 분석하고, Cloudflare Workers AI가 쇼핑몰 상품 이미지 스타일로 정리한 이미지를 생성하는 옷장 웹 애플리케이션입니다.

## 주요 기능
- 옷 이름, 특징, 종류(상의·하의·신발·기타)를 직접 입력해 옷장에 추가
- JPG, PNG, WEBP 사진 업로드 또는 모바일 카메라 촬영 (최대 4MB)
- Gemini를 이용한 의류 판별 및 한국어 이름·특징·종류 자동 입력
- Cloudflare 이미지 모델을 이용한 흰 배경 상품 사진 생성
- 이미지 생성에 실패해도 원본 사진으로 의류 등록 가능
## 기술 구성과 요청 흐름
- **웹 앱:** Next.js App Router, React, JavaScript
- **의류 분석:** `@google/genai`를 통해 서버에서 Gemini에 사진과 분석 지침을 전달
- **상품 이미지 생성:** `sharp`로 업로드 이미지를 다듬은 뒤 Cloudflare Workers AI에 전달
- **화면과 API:** `app/page.js`의 옷장 UI → `POST /api/scan` (`app/api/scan/route.js`) → `app/api/scan/generate.js`

사진 분석은 서버 API에서 처리합니다. 브라우저의 옷 목록은 현재 React 상태로만 관리되므로 페이지를 새로고침하면 등록 목록이 초기화됩니다. 영구 저장소나 로그인 기능은 아직 연결되어 있지 않습니다.

## 개발 환경 설정
Node.js와 npm을 설치한 다음 의존성을 설치합니다.

```bash
npm install
```

프로젝트 루트에 `.env.local`을 만들고 다음 서버 전용 환경 변수를 설정합니다. 실제 API 키와 계정 ID는 커밋하거나 공개하지 마세요.

```dotenv
GEMINI_API_KEY=your_gemini_api_key
CLOUDFLARE_API_TOKEN=your_cloudflare_api_token
CLOUDFLARE_ACCOUNT_ID=your_cloudflare_account_id
```

개발 서버를 실행합니다.

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 엽니다.

## 명령어
- `npm run dev` — 개발 서버 실행
- `npm run lint` — ESLint 검사
- `npm run build` — 프로덕션 빌드
- `npm run start` — 프로덕션 서버 실행 (먼저 `npm run build` 필요)

## 주요 파일
- `app/page.js` — 옷장 화면, 사진 업로드와 분석 상태, 옷 등록 및 목록 UI
- `app/home/page.js` — 앱 소개/홈 화면
- `app/api/scan/route.js` — 업로드 검증, Gemini 의류 분석, JSON 응답을 담당하는 서버 API
- `app/api/scan/generate.js` — Cloudflare 상품 이미지 생성 및 이미지 처리
- `app/globals.css` — 공통 옷장 화면 스타일
## 협업 및 보안 참고
- 비밀 키는 서버 API에서만 읽으며 `NEXT_PUBLIC_` 접두사를 붙이지 마세요.
- 이미지 형식과 용량은 화면과 API 양쪽에서 확인합니다.
- AI 분석은 외부 API 키와 네트워크 연결이 있어야 동작합니다. 이미지 생성 설정이 없거나 생성 요청이 실패하면 분석된 옷은 원본 사진으로 등록됩니다.
- 옷 목록의 영구 저장, 인증 및 배포 환경 설정은 별도 작업이 필요합니다.

기여 내용과 변경 범위를 커밋 메시지 및 Pull Request에 명확히 기록해 주세요.
