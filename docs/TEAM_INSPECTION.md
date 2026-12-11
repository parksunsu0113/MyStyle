# 2026-12-11 실제 팀원 최신 전체 검사

검사·분석 갱신: 2026-12-11T13:39:33+09:00. 원본 parksunsu0113/MyStyle 원격 10개를 `inspect --rescan`으로 검사했다. 사용자 제공 세 SHA와 실제 원격 head가 일치했다. **팀원 코드 실행·설치·빌드·서비스 접속은 하지 않았다.** Git 객체를 읽고 신뢰된 TypeScript 파서와 격리 Git merge-tree만 실행했다.

## 업로드 및 실제 검사

| 브랜치 | 커밋 | 전체 파일 | 코드 파일 | JS/TS 구문 검사 파일 | 잠금 버전 대조 항목 |
| --- | --- | --- | --- | --- | --- |
| 백수민 | 0240d54bcd99 | 21 | 11 | 9 | 294 |
| 신선혜 | 551d2f0ebc15 | 24 | 12 | 7 | 70 |
| 이가흔 | 93075ab104c1 | 32 | 25 | 24 | 350 |

백수민 0240d54는 독립 root 이력이다. 신선혜 551d2f0와 이가흔 93075ab는 기존 초기 커밋을 공통 조상으로 갖는다. 나머지 팀원 5개 branch는 아직 README만 있어 `검사 대상 코드 없음`이다. 정상 코드로 집계하지 않는다.

세 프로젝트 **자동 JS·TS 구문 진단 40개 파일에서 0건**, 자동 정적 규칙에서 새 확정 오류 0건이다. 이는 build·전체 type check·배포·외부 API 성공을 보증하지 않는다. 아래 수동 검토 후보 5개를 오류·검토 원장에 구분해 등록했다.

## 수동 정적 검토 — 실행 실패로 단정하지 않음

| 우선순위 | 브랜치 | 파일:행 | 검토 내용 | 제안 |
| --- | --- | --- | --- | --- |
| P1 | 백수민 | server.ts:245 | 코드 내부에서 코디 생성 API의 인증·요청 제한을 확인하지 못함 | 배포 전 인증·사용자별 quota·rate limit·timeout을 확인하고 공개 health 진단 범위를 제한 |
| P2 | 백수민 | src/lib/coordiDbBridge.ts:45 | 반환 타입 없는 gender 리터럴과 소비 측 GenderOption 계약의 타입 확장 검토 | Promise<UserBodySpecFromDB> 반환 타입을 명시하고 팀원 환경의 tsc --noEmit으로 확인 |
| P2 | 백수민 | src/App.tsx:117 | 이미지 포함 이력 저장 실패를 catch에서 무시함 | 이미지는 별도 저장소/IndexedDB로 분리하거나 저장 크기를 제한하고 실패를 사용자에게 알림 |
| P2 | 신선혜 | body-info-form/src/constants/body.js:8 | 입력 폼 허용 범위와 코디 API 허용 범위가 다름 | 통합 전에 공통 범위·단위·gender 미선택 값과 추가 치수 필드를 합의하고 경계값 계약 테스트 추가 |
| P2 | 이가흔 | README.md:16 | Bun lockfile과 npm 설치 안내의 재현성 정책 불일치 | Bun을 표준화해 frozen-lockfile 안내를 하거나 npm package-lock을 팀원이 생성·검증해 커밋 |

저장소 밖 인증 gateway·브라우저 quota·팀원 설치 환경은 확인하지 않았다. 타입 검토는 전체 tsc 결과가 아니다. 입력 범위 차이는 향후 통합 시의 계약 위험이며, 독립 입력 폼의 현재 실행 실패를 의미하지 않는다.

## 오탐 보정

첫 검사에서 .d.ts import, Next의 .next/dev/types 생성 참조 2개, Bun lockfile을 처리하지 못해 검토 후보 4개가 나왔다. `.d.ts` 해석과 생성 파일 분류, Bun JSONC 파싱을 보정하고 같은 불변 SHA를 전체 재검사했다. 해당 4개는 dismissed로 보존하며 발견 오류·해결 오류 수에서 제외한다. 팀원 코드 수정이나 오류 해결로 꾸미지 않는다. 주석 속 export/function 예시도 실제 코드 오류로 세지 않는다.

## 실제 충돌·이력 분석

36개 pair를 영구 캐시 없이 다시 분석했다. 동일 SHA 10쌍, clean-text-merge 17쌍, unrelated-history 8쌍, 실제 텍스트 충돌 1쌍이다.

- 백수민 ↔ 신선혜: 공통 조상 없음. 공통 파일 README.md의 내용이 다르다.
- 백수민 ↔ 이가흔: 공통 조상 없음. README.md, bun.lock, metadata.json, package.json, src/App.tsx, tsconfig.json의 경로와 내용이 겹친다. merge 충돌로 확정할 수 없지만 통합 시 덮어쓰기 위험이 높다.
- 신선혜 ↔ 이가흔: 공통 초기 커밋 기준 clean-text-merge. body-info-form 하위 디렉터리와 메인 앱이 분리돼 텍스트 충돌은 없지만 React 상태·라우팅·측정 데이터 계약 통합이 필요하다.
- 이가흔 ↔ 장경준선배: README.md 텍스트 충돌을 실제 격리 3-way 계산에서 확인했다. 다른 담당 기능의 런타임 실패는 아니다.

공통 조상 없음(exit 1), 잘못된 객체/명령 실패, 제한시간 초과를 구분한다. 이력 단절은 정상 분석 결과로 기록하고 다른 branch 검사를 계속한다. 작업 디렉터리 checkout·실제 merge·팀원 수정은 하지 않았다. 전체 pair는 [브랜치 보고서](BRANCH_REPORT.md)와 [상태 원장](evidence/state.json)에 있다.

## 백수민 — 기능·한계·의존성·전체 파일

관측 SHA: `0240d54bcd9910735fcc3c261970a18d0b3688c2`

기능: React/TypeScript + Vite UI와 Express server.ts / 카카오맵 키워드 검색·장소 선택 / XAI/Groq 코디 텍스트와 Cloudflare 이미지 요청 경로 / 추천 결과·이미지 다운로드·최근 12개 localStorage 이력

미연동·한계: DB bridge는 실제 Supabase 조회/저장이 아니라 고정 신체정보·빈 저장 함수 / API 키·외부 서비스 연결/지도 SDK·빌드·실행은 미검증 / src/App.tsx의 85행 예시와 bridge 53행 예시는 주석이므로 구문 오류로 세지 않음

package 경로: `package.json`. 선언된 test script: False (세 프로젝트 모두 test script 없음; 담당자가 별도 보유한 테스트 여부는 알 수 없음).

| 분류 | 이름 | 선언 버전/명령 |
| --- | --- | --- |
| dependencies | @google/genai | ^3.9.0 |
| dependencies | @tailwindcss/vite | ^4.3.3 |
| dependencies | @vitejs/plugin-react | ^6.1.1 |
| dependencies | dotenv | ^17.2.3 |
| dependencies | express | ^4.21.2 |
| dependencies | lucide-react | ^0.546.0 |
| dependencies | motion | ^12.23.24 |
| dependencies | react | ^19.0.1 |
| dependencies | react-dom | ^19.0.1 |
| dependencies | vite | ^8.3.0 |
| devDependencies | @types/node | ^22.14.0 |
| devDependencies | @types/react | ^19.3.0 |
| devDependencies | @types/react-dom | ^19.3.0 |
| devDependencies | autoprefixer | ^10.4.21 |
| devDependencies | esbuild | ^0.25.0 |
| devDependencies | tailwindcss | ^4.3.3 |
| devDependencies | tsx | ^4.21.0 |
| devDependencies | typescript | ^7.0.2 |
| devDependencies | @types/express | ^4.17.21 |
| scripts | dev | tsx server.ts |
| scripts | build | vite build |
| scripts | start | node server.ts |
| scripts | preview | vite preview |
| scripts | clean | rm -rf dist server.js |
| scripts | lint | tsc --noEmit |

검사 수: `{"python_syntax": 0, "json_syntax": 4, "relative_imports": 9, "dependency_manifests": 1, "conflict_markers": 11, "security_patterns": 11, "duplicate_files": 0, "js_ts_syntax": 9, "generated_type_imports": 0, "dependency_policy": 1, "advisory_versions": 294, "bun_lockfiles": 1}`

| 파일 | 크기 bytes | Git blob |
| --- | --- | --- |
| .gitignore | 73 | 5a86d2a8aeff |
| README.md | 542 | 1d20b45cf5c8 |
| bun.lock | 68514 | a016e2552b74 |
| index.html | 1297 | 9cd45ed4e9e6 |
| metadata.json | 312 | cac4c7a3b8a9 |
| package-lock.json | 145982 | 245bf4e8fe8b |
| package.json | 900 | 710e0d551669 |
| public/assets/aistudio/___AI______________1__adfa5557.png | 1394755 | ea0817a07765 |
| public/assets/aistudio/image_587e4d14.png | 206997 | 1fbecec7c84d |
| public/assets/aistudio/image_b6fdc4be.png | 272138 | 4b8ecc391bf3 |
| server.ts | 24892 | 3e258fa7c73b |
| src/App.tsx | 37267 | f992f73d888b |
| src/components/KakaoPlaceMap.tsx | 13441 | e14fd059cabe |
| src/index.css | 523 | 040a6f1814d1 |
| src/lib/coordiDbBridge.ts | 2899 | f7b10dc954fe |
| src/main.tsx | 159 | c1d9f920661c |
| src/types/coordinate.ts | 1511 | a19e3f71d058 |
| src/types/kakao.d.ts | 2300 | 9a2ee1b6b540 |
| src/vite-env.d.ts | 217 | 25e73814c6dd |
| tsconfig.json | 561 | fca23493e5d1 |
| vite.config.ts | 1518 | 13ef0d4e2e60 |

## 신선혜 — 기능·한계·의존성·전체 파일

관측 SHA: `551d2f0ebc15c4e8c5385e5f8f8991c58000aca8`

기능: body-info-form 하위 React/Vite 프로젝트 / 키·몸무게·성별 및 어깨·허벅지·가슴·허리·팔·신발 치수 입력 / cm/mm 범위·슬라이더·직접 입력, 추정치 계산 / SVG 체형 실시간 미리보기와 제출 JSON 표시

미연동·한계: 제출은 App의 React state/JSON preview로 연결되며 서버·DB 저장 경로 없음 / 측정 추정식은 화면 기본값용 heuristic으로 의학적 정확성 검증 대상 아님 / 코디 API와 값 범위·추가 치수 계약 통합 필요

package 경로: `body-info-form/package.json`. 선언된 test script: False (세 프로젝트 모두 test script 없음; 담당자가 별도 보유한 테스트 여부는 알 수 없음).

| 분류 | 이름 | 선언 버전/명령 |
| --- | --- | --- |
| dependencies | react | ^19.3.1 |
| dependencies | react-dom | ^19.3.1 |
| devDependencies | @types/react | ^19.3.0 |
| devDependencies | @types/react-dom | ^19.3.0 |
| devDependencies | @vitejs/plugin-react | ^6.3.0 |
| devDependencies | oxlint | ^1.94.0 |
| devDependencies | vite | ^8.4.0 |
| scripts | dev | vite |
| scripts | build | vite build |
| scripts | lint | oxlint |
| scripts | preview | vite preview |

검사 수: `{"python_syntax": 0, "json_syntax": 3, "relative_imports": 11, "dependency_manifests": 1, "conflict_markers": 12, "security_patterns": 12, "duplicate_files": 0, "js_ts_syntax": 7, "generated_type_imports": 0, "dependency_policy": 1, "advisory_versions": 70, "bun_lockfiles": 0}`

| 파일 | 크기 bytes | Git blob |
| --- | --- | --- |
| README.md | 74 | 9ce10458fca5 |
| body-info-form/.gitignore | 253 | a547bf36d8d1 |
| body-info-form/.oxlintrc.json | 231 | 1255078235d0 |
| body-info-form/CLAUDE.md | 13709 | b3075999e75f |
| body-info-form/README.md | 1705 | c600277ca8ea |
| body-info-form/index.html | 366 | 7dc573a083b0 |
| body-info-form/package-lock.json | 42202 | cb6185fb85aa |
| body-info-form/package.json | 464 | 81a8a9b60bc2 |
| body-info-form/public/favicon.svg | 9522 | 6893eb132370 |
| body-info-form/public/icons.svg | 5031 | e9522193d9f7 |
| body-info-form/src/App.css | 859 | 9eacc0ce0e9c |
| body-info-form/src/App.jsx | 1828 | 23518355c65f |
| body-info-form/src/assets/hero.png | 13057 | 02251f4b956c |
| body-info-form/src/assets/react.svg | 4126 | 6c87de9bb335 |
| body-info-form/src/assets/vite.svg | 8709 | 5101b674df39 |
| body-info-form/src/components/BodyFigure.css | 1477 | c9c806d893fa |
| body-info-form/src/components/BodyFigure.jsx | 21472 | 92a2b4879443 |
| body-info-form/src/components/BodyInfoForm.css | 5206 | 9677d4b41a00 |
| body-info-form/src/components/BodyInfoForm.jsx | 16878 | 582e0c5c607a |
| body-info-form/src/constants/body.js | 2631 | eb4a66e50c88 |
| body-info-form/src/index.css | 178 | a5d3b13f920e |
| body-info-form/src/main.jsx | 593 | f51051d46493 |
| body-info-form/src/utils/bodySize.js | 3998 | c328dd48c76a |
| body-info-form/vite.config.js | 161 | 9982072c1494 |

## 이가흔 — 기능·한계·의존성·전체 파일

관측 SHA: `93075ab104c1990ee35a44e60b91926bd3b75243`

기능: Next App Router + React/TypeScript 메인 화면 / 공통 Navbar·홈 카드·검색·모바일 메뉴 / NextAppShell context와 URL/history 연동 / 일곱 route와 기능별 view 연결용 구조

미연동·한계: 코디·기록·취향·옷장·프로필·로그인은 제목/홈 복귀 중심의 placeholder / Bun lockfile은 있으나 README 설치 명령은 npm install / 실제 인증·저장·AI 호출 등 업무 기능은 다른 담당 코드와 연결 전

package 경로: `package.json`. 선언된 test script: False (세 프로젝트 모두 test script 없음; 담당자가 별도 보유한 테스트 여부는 알 수 없음).

| 분류 | 이름 | 선언 버전/명령 |
| --- | --- | --- |
| dependencies | @google/genai | ^2.4.0 |
| dependencies | @tailwindcss/postcss | ^4.3.5 |
| dependencies | @tailwindcss/vite | ^4.3.3 |
| dependencies | @vitejs/plugin-react | ^6.1.1 |
| dependencies | dotenv | ^17.2.3 |
| dependencies | express | ^4.21.2 |
| dependencies | lucide-react | ^0.546.0 |
| dependencies | motion | ^12.23.24 |
| dependencies | next | ^16.5.1 |
| dependencies | postcss | ^8.5.34 |
| dependencies | react | ^19.0.1 |
| dependencies | react-dom | ^19.0.1 |
| dependencies | vite | ^8.3.0 |
| devDependencies | @types/node | ^22.14.0 |
| devDependencies | @types/react | ^19.3.0 |
| devDependencies | @types/react-dom | ^19.3.0 |
| devDependencies | autoprefixer | ^10.4.21 |
| devDependencies | esbuild | ^0.25.0 |
| devDependencies | tailwindcss | ^4.3.3 |
| devDependencies | tsx | ^4.21.0 |
| devDependencies | typescript | ^7.0.2 |
| devDependencies | @types/express | ^4.17.21 |
| scripts | dev | node scripts/dev.mjs |
| scripts | build | next build |
| scripts | start | next start -p 3000 -H 0.0.0.0 |
| scripts | clean | rm -rf .next dist server.js |
| scripts | lint | tsc --noEmit |

검사 수: `{"python_syntax": 0, "json_syntax": 3, "relative_imports": 46, "dependency_manifests": 1, "conflict_markers": 25, "security_patterns": 25, "duplicate_files": 0, "js_ts_syntax": 24, "generated_type_imports": 2, "dependency_policy": 1, "advisory_versions": 350, "bun_lockfiles": 1}`

| 파일 | 크기 bytes | Git blob |
| --- | --- | --- |
| README.md | 542 | 48ff992f8615 |
| bun.lock | 85162 | 1173591981b9 |
| metadata.json | 254 | 5170676d84c2 |
| next-env.d.ts | 362 | ac48aef8eb96 |
| next.config.mjs | 1113 | c0c3a8b6428d |
| package.json | 984 | a2c52fa92d62 |
| postcss.config.mjs | 387 | 5b32800cbd7a |
| public/assets/aistudio/image_8ded1e6f.png | 281206 | 48bad263ed84 |
| public/assets/aistudio/image_d2e4b2be.png | 983012 | 2e727d906f0a |
| scripts/dev.mjs | 777 | a6a099b410d8 |
| src/App.tsx | 3678 | 140dd5f17e7e |
| src/app/auth/page.tsx | 523 | 1b15220d014b |
| src/app/coordi/page.tsx | 515 | 18a40e3847a7 |
| src/app/globals.css | 628 | 4a6a825d547f |
| src/app/history/page.tsx | 544 | ab8298628b8c |
| src/app/layout.tsx | 1691 | e55023ff6ed3 |
| src/app/page.tsx | 722 | fb39aff1f7d8 |
| src/app/preference/page.tsx | 538 | f38285d8e40c |
| src/app/profile/page.tsx | 523 | 635388092fb4 |
| src/app/wardrobe/page.tsx | 525 | 2a875db258b0 |
| src/components/CardIllustrations.tsx | 8560 | 3af58c0f1955 |
| src/components/Navbar.tsx | 14569 | 3f8521f28813 |
| src/components/NextAppShell.tsx | 5209 | a92dd5293456 |
| src/types/routes.ts | 1782 | d72fb3372dc1 |
| src/views/AuthPage.tsx | 1476 | ea3f308efe51 |
| src/views/CoordiHistoryPage.tsx | 1535 | a2a4ccfe88f5 |
| src/views/CoordiPage.tsx | 1486 | 1c3696ecee65 |
| src/views/HomePage.tsx | 7262 | ef1264a09bcc |
| src/views/PreferencePage.tsx | 1521 | 06d60fccc426 |
| src/views/ProfilePage.tsx | 1515 | 26cbafbb3f69 |
| src/views/WardrobePage.tsx | 1495 | b7b0765405d8 |
| tsconfig.json | 637 | 52c70017b4c7 |

## V2 실제 코드 검증과 한계

이번 검사는 모든 branch cached=[] 및 모든 full coverage의 reused_files=[]로 완료했다. 실제 TS/TSX·JSX·MJS, npm/Bun lockfile, 생성 타입 참조와 독립 Git 이력에서 엔진이 중단되지 않았다. 이력 단절·객체 오류·캐시 강제 우회·Bun·선언 파일·생성 타입·오탐 제외·freshness를 회귀 테스트로 추가했다. 검사 fixture와 실제 branch 결과는 분리했다.

TypeScript 파서는 고정 5.9.3이며 팀원 package의 TypeScript 7.0.2를 설치하지 않았다. Vue/Svelte 전체 컴파일·실제 tsc·런타임·의존성 설치·실시간 전체 취약점 DB 감사는 미검증이다. advisory 버전 대조 수는 잠금 패키지 버전의 제한된 오프라인 규칙 대조 수이며, npm audit와 같지 않다. 소수 advisory 미검출을 전체 보안 정상으로 표현하지 않는다.

검사 스크립트의 정적 규칙과 AI가 읽고 판단한 기능·위험 분석은 origin과 verification 필드로 구분했다. AI 검토는 엔진이 자동 해결 처리하지 않으며 SHA가 바뀌면 재확인이 필요하다.

[구조화된 파일·기능 분석](evidence/team-analysis.json) · [실제 오류·검토 기록](ERROR_LOG.md) · [테스트 결과](TEST_REPORT.md) · [갱신 지연 별도 해결안](REFRESH_PLAN.md).

## 반영·검수 상태

현재 결과와 V2 구현을 원본 장경준선배에만 일반 Push하는 사용자 승인을 받았다. main·팀원 ref·저장소 설정은 변경하지 않는다. Issue·PR·Merge·강제 Push를 하지 않는다. 자동 게시 설정과 외부 예약 연결은 별도이며 현재 비활성 상태를 유지한다. 게시 후 실제 GitHub README·SVG와 Actions 결과, 보호 대상 SHA를 확인하고 증빙한다.

## 이번 실제 검증 증빙

[전체 재검사·검증 원장](evidence/team-inspection-verification.json): 기존 70개에 신규 13개를 더한 **83개 테스트 통과**, actionlint 종료 코드 0. 원격 10개 full, cached=[], reused_files=[]를 검증했다. 이전 34개 테스트 파일은 보존했다.

첫 Actions 48715627532는 80개 테스트와 검사 실행이 성공했지만 artifact의 Bun JSONC 출력 절단 및 검사기 문자열 오탐이 확인됐다. 대용량 출력 flush 완료 후 종료하도록 수정하고 파서 전송 실패를 소스 구문 오류와 분리했다. Python 명령 규칙은 AST 호출을 확인하고, 선언된 설치 모듈 경로를 구분했다. 200KB 이상 응답·전송 실패·규칙 문자열 회귀 검증을 추가했다. 이는 검사기 보정이며 팀원 코드를 수정하거나 팀원 오류가 해결됐다는 뜻이 아니다.

## 원본 반영 후 실제 검수

[Actions 48716855516](https://github.com/parksunsu0113/MyStyle/actions/runs/48716855516): 원본 `0a89c8c`에서 **83개 테스트 통과**, 캐시 없는 10개 전체 검사 완료. artifact를 별도로 내려받아 Bun 350개 잠금 버전 분석, JS·TS 40개 검사, 미해결 5개 모두 AI 정적 검토 후보임을 확인했다. 자동 게시 job과 schedule 복구 step은 이번 push event에서 실행하지 않았다. GitHub 실제 화면은 light/dark 데스크톱·390px 모바일에서 SVG 이미지 8개 로드 및 가로 넘침 없음으로 검수했다. 최종 증빙 갱신 commit도 같은 대상에만 반영하고 재확인한다.
