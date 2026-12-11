# MyStyle 자동화 V2 구현·검증 보고

> 이 문서는 2026-12-10 로컬 V2 검증 당시의 이력이다. 2026-12-11에 실제 세 팀원 업로드를 다시 검사했고 현재 단발 원격 반영을 승인받았다. 최신 결과는 [팀원 전체 검사](TEAM_INSPECTION.md)와 [갱신 지연 해결안](REFRESH_PLAN.md)을 기준으로 한다. 아래 70개 테스트·미게시 상태는 해당 시점의 기록이며 현재 결과를 대신하지 않는다.

2026-12-10 KST. 원본 `parksunsu0113/MyStyle`의 `장경준선배` checkout에서 V2 로컬 구현을 완료했다. **V2는 미커밋·미게시 상태이며, Push·Issue·PR·Merge·외부 환경 생성을 수행하지 않았다.** 이전 V1 게시 승인을 재사용하지 않는다.

## 요청 항목별 구현

| 번호 | 구현 | 실제 검증 및 운영 상태 |
| --- | --- | --- |
| 1 | 09시·18시 KST 슬롯, 누락 구간 복구, 완료 슬롯 중복 방지, 7일·14구간 상한 | 늦은 22시 호출·재시작·실패 복구 fixture 통과. 상시 runner와 GitHub 정시 실행은 미연결/차단 |
| 2 | 검사 후 기존 README·SVG 로컬 자동 생성, 보고서 bundle·승인 후 별도 게시 job | 로컬 생성·bundle 검증·가짜 push adapter의 단일 정상 refspec 검사 통과. 실제 V2 push는 수행하지 않음 |
| 3 | state.json·schedule.json, 내용 hash별 상태 snapshot, append-only 실패·시도·작업 이력 | 재시작·snapshot 불변성·기존 ID/first_seen 보존 확인. 승인 후 Git 반영 전까지 로컬 영구 파일이 원장 |
| 4 | 기본 3회 재시도·지수 지연·실패 유형/원인·복구 이력, 슬롯 누적 6회 실패 상한 | timeout 재시도·실패 후 재시작·exhausted 후 무한 polling 방지 확인 |
| 5 | 고정 TypeScript 파서로 JS/JSX/MJS/CJS/TS/TSX/MTS/CTS syntactic diagnostics | 정상·비정상·JS에 TS 문법 사용·TSX·악성 코드 sentinel·파서 누락 fixture 확인 |
| 6 | Git blob·정책 캐시, 변경 파일 및 영향을 받는 importer 중심 검사 | good.py 하나 변경 시 그 파일만 재분석, import 대상 삭제·manifest 변경 시 관련 재검사 확인 |
| 7 | critical/high/medium/low/info → P0/P1/P2/P3/P4, 확인 수준 별도 기록 | priority와 issue 재발·기존 first_seen 유지 확인; ERROR_LOG는 priority 순 |
| 8 | 팀원 쌍의 격리 Git 3-way merge-tree 계산 | 같은 파일의 서로 떨어진 변경은 clean, 같은 줄은 conflict, 사용자 merge driver 실행 없음 확인 |
| 9 | import AST·잠금 파일 누락/불일치·설치 lifecycle·고정 버전·제한된 advisory·비밀/TLS 후보 | lockfile·known advisory·자격 증명 값 비기록·주석/문자열 오탐 방지 fixture 확인 |
| 10 | 규칙·함수·문제 줄 hash anchor와 Git 파일 rename을 이용한 ID 연결, 위치 이력 | 줄 이동과 파일 rename 후 동일 issue ID·location_history 유지 확인 |
| 11 | 실제 ref 목록의 생성·삭제·고유 동일 SHA rename 후보 기록 | 생성/삭제/추정 및 여러 ref가 같은 SHA인 모호한 경우를 구분하는 fixture 확인 |
| 12 | 원장·README·SVG·관리 문서·복구 백업을 트랜잭션으로 갱신 | 마지막 문서 생성 단계 실패 시 전체 이전 bytes 복원, 중단된 prepared 상태의 다음 실행 복구 확인 |
| 13 | 기존 테스트 파일 보존 + 신규 V2 회귀 테스트 | 기존 34개 + 신규 36개 = **70개 통과**, 실제 로그 보존 |
| 14 | 게시 기본 비활성, 정확한 source SHA, 보고서 allowlist·hash·run receipt·변경 없음·skip-ci·bot/path 필터 | 승인 없음·미커밋 분석 코드·오래된 bundle·변조·경로 탈출·빈 commit 방지 fixture 확인 |

## 실제 명령과 증빙

| 명령 | 실제 결과 |
| --- | --- |
| `npm ci --prefix scripts/tooling --ignore-scripts --no-audit --no-fund` | 고정된 신뢰 파서만 설치; 팀원 의존성/설치 스크립트 실행 없음 |
| `python scripts/control.py inspect` | V2 원격 10개 최초 정적 검사, 다음 실행에서는 10개 모두 동일 SHA 캐시 재사용 |
| `python scripts/control.py verify` | **70개 통과, 종료 코드 0**, Markdown·SVG·링크·통계 검증 통과 |
| `actionlint -no-color .github/workflows/control-center.yml` | actionlint 1.7.12 종료 코드 0 |
| `python scripts/control.py render` | 같은 작업 원장에서 TODO·AI_COMPACT·WORKING_SUMMARY·README·SVG 동기화 |
| `python scripts/publisher.py export` 및 `plan` | 로컬 보고서 bundle과 게시 계획만 생성. enabled=false; 원격 쓰기 없음 |

[전체 V2 검증 원장](evidence/v2-verification.json), [실제 테스트 결과와 stdout/stderr](TEST_REPORT.md), [Actions 로컬 lint 결과](evidence/v2-actionlint.json), [파일·스타일 보존 증빙](evidence/v2-design.json), [변경 파일 목록](evidence/v2-file-manifest.json), [실제 로컬 게시 계획](evidence/v2-publish-plan.json).

Windows 환경변수 mock의 빈 Git 설정값 복원 문제를 발견해 OS 환경을 변경하지 않는 mock으로 수정했고, 전체 테스트를 다시 통과했다. [상세 작업 기록](raw/V2_IMPLEMENTATION.md).

## 실제 원격 검사와 모의 검증의 구분

실제 원격 team branch는 여전히 8개, 코드 파일은 0개다. 모두 검사 대상 코드 없음으로 유지하며 정상 코드로 집계하지 않는다. 실제 원격 10개는 시작 시 SHA와 모두 동일하다. 장경준선배의 원격 HEAD도 `bd41be8e114424d40affd5577a47839ae8117d5c` 그대로다.

실제 ref 기준 36쌍은 동일 커밋 28쌍·clean-text-merge 8쌍이었다. 코드가 있는 작업 branch와 초기 커밋 branch의 비교가 포함된 결과다. 실제 team 간 코드 충돌을 발견했다고 보고하지 않는다. 충돌·문법 오류·비밀정보·재시도는 격리 fixture에서 검증했으며 실제 오류 수에 섞지 않았다.

원격 검사는 **이미 게시된 V1 소스**를 읽었다. 로컬 V2 소스는 자체 회귀 테스트·Python AST·JS 파서·actionlint로 검증했다. V2가 원격에서 실행됐다는 의미가 아니다. 테스트의 push 성공 경로는 격리 저장소의 mock adapter이며 실제 원격 push가 아니다.

## 기존 디자인 유지

대시보드의 주요 섹션, 카드 수·크기·정렬, 색상 palette, SVG viewBox·도형 위치·폰트·배지 형식을 유지했다. 값과 V2 미게시 상태 설명만 변경했다. 기존 svg/picture/table 함수 AST와 SVG 16개 스타일·레이아웃을 V1 HEAD와 비교했다. 진행률과 7일 그래프의 데이터에 따른 막대 크기 변화는 허용했다.

[로컬 README 미리보기](evidence/README.preview.html), [데스크톱 다크](evidence/dashboard-desktop-dark.png), [모바일 다크](evidence/dashboard-mobile-dark.png). 실제 Chrome에서 1100px·390px의 라이트·다크 4가지 화면을 검수했고, 각 SVG 8개 로드와 페이지 가로 넘침 없음을 확인했다. [시각 검수 원장](evidence/visual-review.json). 원격 GitHub의 새 V2 화면은 아직 없다.

## 파일 및 운영 방법

- scripts/analysis_v2.py, js_syntax.cjs, tooling/package.json·package-lock.json, advisories.json: 코드 비실행 분석·파서·제한된 버전 규칙.
- scripts/v2_engine.py, conflicts.py: 증분·issue identity·branch 수명·격리 3-way merge.
- scripts/persistence.py, schedule_v2.py: 영구 이력·문서 rollback·제한된 누락 복구.
- scripts/publisher.py, ci_failure.py 및 수정한 workflow: 보고서 bundle·실패 증빙·명시적 승인 후 게시 준비.
- scripts/control.py·dashboard.py·scheduled_run.py: 기존 CLI/테스트 API와 디자인을 유지하며 V2 경로 연결.
- tests/test_v2.py: 신규 36개 회귀 테스트. tests/test_control.py는 변경하지 않았다.
- TODO·AI_COMPACT·WORKING_SUMMARY·README 및 보고 문서: 실제 원장으로 동기화.

자세한 실행·복구·상태 파일·상한은 [운영 문서](AUTOMATION.md), 현재 작업 상태는 [TODO](TODO.md)와 [AI 인계](AI_COMPACT.md) 참조.

## 활성화하지 않은 부분과 한계

1. **정시 실행:** GitHub schedule은 기본 branch의 workflow에서만 작동한다. main 수정·외부 환경 생성이 금지돼 현재 활성화하지 않았다. 다음에는 별도 승인을 받아 외부 스케줄러 또는 별도 controller를 연결해야 한다. [공식 근거](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).
2. **자동 원격 반영:** remote_publish_enabled=false. 현재 bundle은 미커밋 V2 코드에서 생성돼 검토 전용이다. V2 source가 승인·반영된 뒤 정확한 SHA와 별도 승인 조건을 갖춰야 게시할 수 있다. 현재 V2 workflow의 실제 Ubuntu 실행·서버 write 정책은 미검증이다.
3. **영구 저장:** 로컬 JSON·Git 이력을 원장으로 준비했다. 승인 없이 원격 상태 저장을 활성화하지 않는다. 14일 artifact를 영구 저장이라고 부르지 않는다.
4. **분석 범위:** TypeScript 5.9.3 문법 기준이며 타입·빌드·Vue/Svelte 전체 컴파일·팀원 실행·전체 실시간 취약점 DB는 검사하지 않는다. advisory 목록은 명시한 소수 패키지의 정확한 버전만 다룬다. workspace·alias·복잡한 dependency 해석 후보는 검토가 필요하다.
5. **동일성·충돌:** 줄·파일 이동의 모든 의미적 재작성을 추적할 수는 없다. ref rename은 후보만 알 수 있다. clean-text-merge는 실행 호환성·의미적 충돌 없음의 보증이 아니다.

원격 반영 승인과 runner 연결 전에도 로컬 수동 검사·누락 복구·문서 생성·회귀 테스트를 사용할 수 있다. 현재 남은 작업은 해당 운영 활성화에 대한 사용자 승인과 이후 실제 환경 검증이다.
