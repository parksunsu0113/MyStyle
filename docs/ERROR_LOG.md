# 오류·검토 항목

<!-- CONTROL:CENTER:START -->
갱신: 2026-12-11T13:55:27+09:00

실제 원격 코드에서 발견된 항목만 이 문서에 집계합니다. 모의 오류는 테스트 증빙에만 존재합니다. 누락은 전체 검사 성공 시에만 해결로 전환합니다. 정적 미검출은 런타임 해결 검증이 아닙니다.

## 9e1a4141eb98bd96

| 필드 | 기록 |
| --- | --- |
| id | 9e1a4141eb98bd96 |
| branch | 백수민 |
| sha | 0240d54bcd9910735fcc3c261970a18d0b3688c2 |
| path | server.ts |
| line | 245 |
| type | api-access-review |
| message | 코드 내부에서 코디 생성 API의 인증·요청 제한을 확인하지 못함 |
| severity | high |
| cause | createServer의 express.json 뒤 /api/coordinate가 등록되고 외부 AI 서비스를 호출한다. 저장소 밖 gateway 정책은 알 수 없다. |
| suggestion | 배포 전 인증·사용자별 quota·rate limit·timeout을 확인하고 공개 health 진단 범위를 제한 |
| verification | 검토 필요 |
| evidence | Immutable Git source 0240d54bcd9910735fcc3c261970a18d0b3688c2:server.ts:245; line SHA256 dcd6eb2a93bc434fe3ff820c4e803a16eacd80a3cf615f7878040efcd6d4898b; static review only |
| status | open |
| origin | AI-static-review |
| confidence | review |
| priority | P1 |
| needs_revalidation | False |
| first_seen | 2026-12-11T13:39:32+09:00 |
| last_seen | 2026-12-11T13:39:32+09:00 |
| resolved_at | None |

## f18196a9aadd2237

| 필드 | 기록 |
| --- | --- |
| id | f18196a9aadd2237 |
| branch | 백수민 |
| sha | 0240d54bcd9910735fcc3c261970a18d0b3688c2 |
| path | src/App.tsx |
| line | 117 |
| type | history-storage-review |
| message | 이미지 포함 이력 저장 실패를 catch에서 무시함 |
| severity | medium |
| cause | Base64 이미지가 들어간 최근 12개 기록을 localStorage에 쓰며 할당량 초과 등 저장 예외를 표시하지 않는다. 브라우저 실행 검증은 하지 않았다. |
| suggestion | 이미지는 별도 저장소/IndexedDB로 분리하거나 저장 크기를 제한하고 실패를 사용자에게 알림 |
| verification | 검토 필요 |
| evidence | Immutable Git source 0240d54bcd9910735fcc3c261970a18d0b3688c2:src/App.tsx:117; line SHA256 1c13a2100f709f6b35c5fb10cbe60d7232a10a7faa9e25612345ae3eb3d05235; static review only |
| status | open |
| origin | AI-static-review |
| confidence | review |
| priority | P2 |
| needs_revalidation | False |
| first_seen | 2026-12-11T13:39:32+09:00 |
| last_seen | 2026-12-11T13:39:32+09:00 |
| resolved_at | None |

## 19cc807609f9be93

| 필드 | 기록 |
| --- | --- |
| id | 19cc807609f9be93 |
| branch | 백수민 |
| sha | 0240d54bcd9910735fcc3c261970a18d0b3688c2 |
| path | src/components/KakaoPlaceMap.tsx |
| line | 10 |
| type | missing-relative-import |
| message | 상대 import 대상 파일 없음 |
| severity | medium |
| cause | 정적 분석에서 규칙 일치 |
| suggestion | 해당 위치를 확인하고 수정 후 재검사 |
| verification | 검토 필요 |
| evidence | git blob e14fd059cabe62c4e549a1c1c122b23b8ec30604 at 0240d54bcd9910735fcc3c261970a18d0b3688c2:src/components/KakaoPlaceMap.tsx; parsed 2026-12-11T13:27:19+09:00; scanner 2.0.0 |
| status | dismissed |
| anchor | ac1e0fb4e2f9d9e467fbf82b |
| priority | P2 |
| confidence | review |
| location_history | [{&#x27;sha&#x27;: &#x27;0240d54bcd9910735fcc3c261970a18d0b3688c2&#x27;, &#x27;path&#x27;: &#x27;src/components/KakaoPlaceMap.tsx&#x27;, &#x27;line&#x27;: 10}] |
| branch_presence | present |
| first_seen | 2026-12-11T13:27:19+09:00 |
| last_seen | 2026-12-11T13:27:19+09:00 |
| resolved_at | None |
| resolution_sha | 0240d54bcd9910735fcc3c261970a18d0b3688c2 |
| resolution | 검사 규칙 보정 후 같은 불변 SHA에서 오탐 제외; 팀원 코드 수정으로 집계하지 않음 |
| dismissed_at | 2026-12-11T13:34:10+09:00 |

## a2e3ec83c4adb12b

| 필드 | 기록 |
| --- | --- |
| id | a2e3ec83c4adb12b |
| branch | 백수민 |
| sha | 0240d54bcd9910735fcc3c261970a18d0b3688c2 |
| path | src/lib/coordiDbBridge.ts |
| line | 45 |
| type | body-spec-return-type-review |
| message | 반환 타입 없는 gender 리터럴과 소비 측 GenderOption 계약의 타입 확장 검토 |
| severity | medium |
| cause | 함수는 고정 gender 문자열을 반환하며 App.tsx:78,110-111은 UserBodySpecFromDB 상태에 전달한다. 전체 tsc 타입 검사는 수행하지 않았다. |
| suggestion | Promise&lt;UserBodySpecFromDB&gt; 반환 타입을 명시하고 팀원 환경의 tsc --noEmit으로 확인 |
| verification | 검토 필요 |
| evidence | Immutable Git source 0240d54bcd9910735fcc3c261970a18d0b3688c2:src/lib/coordiDbBridge.ts:45; line SHA256 2a3bb1186b61b3531861fce068b3206e1bf785268b6199cab48358cd64ce6826; static review only |
| status | open |
| origin | AI-static-review |
| confidence | review |
| priority | P2 |
| needs_revalidation | False |
| first_seen | 2026-12-11T13:39:32+09:00 |
| last_seen | 2026-12-11T13:39:32+09:00 |
| resolved_at | None |

## 38e191fe02fe8ed8

| 필드 | 기록 |
| --- | --- |
| id | 38e191fe02fe8ed8 |
| branch | 신선혜 |
| sha | 551d2f0ebc15c4e8c5385e5f8f8991c58000aca8 |
| path | body-info-form/src/constants/body.js |
| line | 8 |
| type | cross-branch-body-contract |
| message | 입력 폼 허용 범위와 코디 API 허용 범위가 다름 |
| severity | medium |
| cause | 폼은 height 50..250 / weight 10..300, 백수민 server.ts:73,78은 100..240 / 25..220이다. 아직 통합되지 않은 모듈 사이의 계약 위험이다. |
| suggestion | 통합 전에 공통 범위·단위·gender 미선택 값과 추가 치수 필드를 합의하고 경계값 계약 테스트 추가 |
| verification | 검토 필요 |
| evidence | Immutable Git source 551d2f0ebc15c4e8c5385e5f8f8991c58000aca8:body-info-form/src/constants/body.js:8; line SHA256 20821ef24c5cd6e716805350ca76c2179ad04f8ce24aa5c5a0298b97a48b505d; static review only |
| status | open |
| origin | AI-static-review |
| confidence | review |
| priority | P2 |
| needs_revalidation | False |
| first_seen | 2026-12-11T13:39:32+09:00 |
| last_seen | 2026-12-11T13:39:32+09:00 |
| resolved_at | None |

## e621861c5aa49db4

| 필드 | 기록 |
| --- | --- |
| id | e621861c5aa49db4 |
| branch | 이가흔 |
| sha | 93075ab104c1990ee35a44e60b91926bd3b75243 |
| path | README.md |
| line | 16 |
| type | package-manager-guide-review |
| message | Bun lockfile과 npm 설치 안내의 재현성 정책 불일치 |
| severity | medium |
| cause | 원격에는 bun.lock만 있고 README는 npm install을 안내한다. lockfile 누락 오류가 아니라 서로 다른 설치 경로의 재현성 검토다. |
| suggestion | Bun을 표준화해 frozen-lockfile 안내를 하거나 npm package-lock을 팀원이 생성·검증해 커밋 |
| verification | 검토 필요 |
| evidence | Immutable Git source 93075ab104c1990ee35a44e60b91926bd3b75243:README.md:16; line SHA256 79dbb9bfdd71c27d44eee777ff9610bf3f419d54503dd099110c5ed5bafda4f6; static review only |
| status | open |
| origin | AI-static-review |
| confidence | review |
| priority | P2 |
| needs_revalidation | False |
| first_seen | 2026-12-11T13:39:32+09:00 |
| last_seen | 2026-12-11T13:39:32+09:00 |
| resolved_at | None |

## 2df38f8d4b488b17

| 필드 | 기록 |
| --- | --- |
| id | 2df38f8d4b488b17 |
| branch | 이가흔 |
| sha | 93075ab104c1990ee35a44e60b91926bd3b75243 |
| path | next-env.d.ts |
| line | 4 |
| type | missing-relative-import |
| message | 상대 import 대상 파일 없음 |
| severity | medium |
| cause | 정적 분석에서 규칙 일치 |
| suggestion | 해당 위치를 확인하고 수정 후 재검사 |
| verification | 검토 필요 |
| evidence | git blob ac48aef8eb9675336a996ba600f37607120d8efc at 93075ab104c1990ee35a44e60b91926bd3b75243:next-env.d.ts; parsed 2026-12-11T13:27:19+09:00; scanner 2.0.0 |
| status | dismissed |
| anchor | 115aa3e9ae3f47af57c49ae4 |
| priority | P2 |
| confidence | review |
| location_history | [{&#x27;sha&#x27;: &#x27;93075ab104c1990ee35a44e60b91926bd3b75243&#x27;, &#x27;path&#x27;: &#x27;next-env.d.ts&#x27;, &#x27;line&#x27;: 4}] |
| branch_presence | present |
| first_seen | 2026-12-11T13:27:19+09:00 |
| last_seen | 2026-12-11T13:27:19+09:00 |
| resolved_at | None |
| resolution_sha | 93075ab104c1990ee35a44e60b91926bd3b75243 |
| resolution | 검사 규칙 보정 후 같은 불변 SHA에서 오탐 제외; 팀원 코드 수정으로 집계하지 않음 |
| dismissed_at | 2026-12-11T13:34:10+09:00 |

## 3055d11e0c391463

| 필드 | 기록 |
| --- | --- |
| id | 3055d11e0c391463 |
| branch | 이가흔 |
| sha | 93075ab104c1990ee35a44e60b91926bd3b75243 |
| path | next-env.d.ts |
| line | 5 |
| type | missing-relative-import |
| message | 상대 import 대상 파일 없음 |
| severity | medium |
| cause | 정적 분석에서 규칙 일치 |
| suggestion | 해당 위치를 확인하고 수정 후 재검사 |
| verification | 검토 필요 |
| evidence | git blob ac48aef8eb9675336a996ba600f37607120d8efc at 93075ab104c1990ee35a44e60b91926bd3b75243:next-env.d.ts; parsed 2026-12-11T13:27:19+09:00; scanner 2.0.0 |
| status | dismissed |
| anchor | 0e1aad1f60323749ebd7f2d3 |
| priority | P2 |
| confidence | review |
| location_history | [{&#x27;sha&#x27;: &#x27;93075ab104c1990ee35a44e60b91926bd3b75243&#x27;, &#x27;path&#x27;: &#x27;next-env.d.ts&#x27;, &#x27;line&#x27;: 5}] |
| branch_presence | present |
| first_seen | 2026-12-11T13:27:19+09:00 |
| last_seen | 2026-12-11T13:27:19+09:00 |
| resolved_at | None |
| resolution_sha | 93075ab104c1990ee35a44e60b91926bd3b75243 |
| resolution | 검사 규칙 보정 후 같은 불변 SHA에서 오탐 제외; 팀원 코드 수정으로 집계하지 않음 |
| dismissed_at | 2026-12-11T13:34:10+09:00 |

## bf9b1cbcf8799ec8

| 필드 | 기록 |
| --- | --- |
| id | bf9b1cbcf8799ec8 |
| branch | 이가흔 |
| sha | 93075ab104c1990ee35a44e60b91926bd3b75243 |
| path | package.json |
| line | 1 |
| type | missing-lockfile |
| message | 의존성은 있으나 같은 package의 lockfile 없음 |
| severity | medium |
| cause | 정적 분석에서 규칙 일치 |
| suggestion | 보고서의 근거를 확인하고 lockfile과 의존성을 함께 갱신 |
| verification | 검토 필요 |
| evidence | git blob a2c52fa92d62443e340883e2b02313010faacda9 at 93075ab104c1990ee35a44e60b91926bd3b75243:package.json; parsed 2026-12-11T13:27:19+09:00; scanner 2.0.0 |
| status | dismissed |
| anchor | 6062601aa20c051bda787714 |
| priority | P2 |
| confidence | review |
| location_history | [{&#x27;sha&#x27;: &#x27;93075ab104c1990ee35a44e60b91926bd3b75243&#x27;, &#x27;path&#x27;: &#x27;package.json&#x27;, &#x27;line&#x27;: 1}] |
| branch_presence | present |
| first_seen | 2026-12-11T13:27:19+09:00 |
| last_seen | 2026-12-11T13:27:19+09:00 |
| resolved_at | None |
| resolution_sha | 93075ab104c1990ee35a44e60b91926bd3b75243 |
| resolution | 검사 규칙 보정 후 같은 불변 SHA에서 오탐 제외; 팀원 코드 수정으로 집계하지 않음 |
| dismissed_at | 2026-12-11T13:34:10+09:00 |

## 515968301b7468bb

| 필드 | 기록 |
| --- | --- |
| id | 515968301b7468bb |
| branch | 백수민 |
| sha | 0240d54bcd9910735fcc3c261970a18d0b3688c2 |
| path | bun.lock |
| line | 1 |
| type | lock-parser-unavailable |
| message | 신뢰 JSONC 파서 출력/실행 실패; lockfile 구문 오류로 단정하지 않음 |
| severity | info |
| cause | 정적 분석에서 규칙 일치 |
| suggestion | 보고서의 근거를 확인하고 lockfile과 의존성을 함께 갱신 |
| verification | 검토 필요 |
| evidence | git blob a016e2552b748878ece33a78d2614388f4dc125c at 0240d54bcd9910735fcc3c261970a18d0b3688c2:bun.lock; parsed 2026-12-11T13:50:01+09:00; scanner 2.1.1 |
| status | dismissed |
| anchor | ec15891645fd1bdcf6526110 |
| priority | P4 |
| confidence | review |
| location_history | [{&#x27;sha&#x27;: &#x27;0240d54bcd9910735fcc3c261970a18d0b3688c2&#x27;, &#x27;path&#x27;: &#x27;bun.lock&#x27;, &#x27;line&#x27;: 1}] |
| branch_presence | present |
| first_seen | 2026-12-11T13:50:01+09:00 |
| last_seen | 2026-12-11T13:50:01+09:00 |
| resolved_at | None |
| resolution_sha | 0240d54bcd9910735fcc3c261970a18d0b3688c2 |
| resolution | 검사기 출력 전송 문제 복구; 팀원 소스 수정 아님 |
| dismissed_at | 2026-12-11T13:55:22+09:00 |

## 0fbec1066f04a0a9

| 필드 | 기록 |
| --- | --- |
| id | 0fbec1066f04a0a9 |
| branch | 이가흔 |
| sha | 93075ab104c1990ee35a44e60b91926bd3b75243 |
| path | bun.lock |
| line | 1 |
| type | lock-parser-unavailable |
| message | 신뢰 JSONC 파서 출력/실행 실패; lockfile 구문 오류로 단정하지 않음 |
| severity | info |
| cause | 정적 분석에서 규칙 일치 |
| suggestion | 보고서의 근거를 확인하고 lockfile과 의존성을 함께 갱신 |
| verification | 검토 필요 |
| evidence | git blob 1173591981b9230772e0fb21a141cd775a8964d7 at 93075ab104c1990ee35a44e60b91926bd3b75243:bun.lock; parsed 2026-12-11T13:50:01+09:00; scanner 2.1.1 |
| status | dismissed |
| anchor | ec15891645fd1bdcf6526110 |
| priority | P4 |
| confidence | review |
| location_history | [{&#x27;sha&#x27;: &#x27;93075ab104c1990ee35a44e60b91926bd3b75243&#x27;, &#x27;path&#x27;: &#x27;bun.lock&#x27;, &#x27;line&#x27;: 1}] |
| branch_presence | present |
| first_seen | 2026-12-11T13:50:01+09:00 |
| last_seen | 2026-12-11T13:50:01+09:00 |
| resolved_at | None |
| resolution_sha | 93075ab104c1990ee35a44e60b91926bd3b75243 |
| resolution | 검사기 출력 전송 문제 복구; 팀원 소스 수정 아님 |
| dismissed_at | 2026-12-11T13:55:22+09:00 |
<!-- CONTROL:CENTER:END -->
