# MyStyle AI Control Center

<!-- CONTROL:CENTER:START -->
<!-- dashboard-updated-at: 2026-12-13T21:19:25+09:00 -->
저장소 `parksunsu0113/MyStyle`<br>
브랜치 `박경은`

**결과 갱신:** 12/13 21:19 KST — 결과가 바뀌거나 정시(09·18시) 검사를 마칠 때만 갱신됩니다.<br>
**지금 자동 검사 상태(실시간):** [![MyStyle Clock](https://github.com/parksunsu0113/MyStyle-Clock/actions/workflows/clock.yml/badge.svg)](https://github.com/parksunsu0113/MyStyle-Clock/actions) · 문제가 생기면 [알림 이슈](https://github.com/parksunsu0113/MyStyle-Clock/issues)가 자동으로 열립니다

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/progress-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/progress-light.svg"><img alt="읽기 전용 코드 검사. 팀원 코드는 실행하거나 수정하지 않습니다." src="assets/dashboard/progress-light.svg" width="430"></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/findings-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/findings-light.svg"><img alt="확인할 문제 수와 우선순위" src="assets/dashboard/findings-light.svg" width="49%"></picture> <picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/branches-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/branches-light.svg"><img alt="코드를 올린 팀원 수" src="assets/dashboard/branches-light.svg" width="49%"></picture><br>
<picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/runs-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/runs-light.svg"><img alt="최근 검사 결과" src="assets/dashboard/runs-light.svg" width="49%"></picture> <picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/runner-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/runner-light.svg"><img alt="자동화 운영 상태" src="assets/dashboard/runner-light.svg" width="49%"></picture>

## 팀원 현황

| 팀⁠원 | 코⁠드⁠ ⁠업⁠로⁠드 | 검⁠사⁠ ⁠상⁠태 | 문⁠제 |
| --- | --- | --- | --- |
| 백⁠수⁠민 | 있⁠음⁠ ⁠·⁠ ⁠1⁠1⁠개 | 검⁠토⁠ ⁠필⁠요 | 3⁠건 |
| 신⁠선⁠혜 | 있⁠음⁠ ⁠·⁠ ⁠1⁠2⁠개 | 검⁠토⁠ ⁠필⁠요 | 1⁠건 |
| 이⁠가⁠흔 | 있⁠음⁠ ⁠·⁠ ⁠2⁠5⁠개 | 검⁠토⁠ ⁠필⁠요 | 1⁠건 |
| 장⁠경⁠준⁠선⁠배 | 있⁠음⁠ ⁠·⁠ ⁠2⁠4⁠개 | 통⁠과 | 0⁠건 |
| 조⁠예⁠지 | 있⁠음⁠ ⁠·⁠ ⁠9⁠개 | 통⁠과 | 0⁠건 |
| 박⁠윤⁠우 | 없⁠음 | 코⁠드⁠ ⁠없⁠음 | — |
| 변⁠지⁠현 | 없⁠음 | 코⁠드⁠ ⁠없⁠음 | — |
| 안⁠지⁠민 | 없⁠음 | 코⁠드⁠ ⁠없⁠음 | — |

## 우선 확인할 문제

- **높음 · 백수민** · `server.ts:245` — 코드 내부에서 코디 생성 API의 인증·요청 제한을 확인하지 못함

<details><summary>백수민 · server.ts:245 상세</summary>

원인: createServer의 express.json 뒤 /api/coordinate가 등록되고 외부 AI 서비스를 호출한다. 저장소 밖 gateway 정책은 알 수 없다.

권장 확인: 배포 전 인증·사용자별 quota·rate limit·timeout을 확인하고 공개 health 진단 범위를 제한

</details>

<details><summary>일반 확인 항목 4건 보기</summary>

- **백수민** · `src/App.tsx:117` — 이미지 포함 이력 저장 실패를 catch에서 무시함
- **백수민** · `src/lib/coordiDbBridge.ts:45` — 반환 타입 없는 gender 리터럴과 소비 측 GenderOption 계약의 타입 확장 검토
- **신선혜** · `body-info-form/src/constants/body.js:8` — 입력 폼 허용 범위와 코디 API 허용 범위가 다름
- **이가흔** · `README.md:16` — Bun lockfile과 npm 설치 안내의 재현성 정책 불일치

</details>

## 통합 시 충돌 후보

팀원 브랜치 **3개 조합**에서 같은 파일을 서로 다르게 고쳤습니다. 합치기 전에 담당자끼리 확인하세요.

- **이가흔 · 조예지** — `README.md`, `next.config.mjs`, `package.json`
- **장경준선배 · 조예지** — `.gitignore`, `AGENTS.md`, `README.md`
- **이가흔 · 장경준선배** — `README.md`

<details><summary>자동화 브랜치 `박경은` 관련 조합 3개 (README·대시보드 파일, 팀원 작업과 무관)</summary>

- **박경은 · 이가흔** — `README.md`
- **박경은 · 장경준선배** — `README.md`, `assets/dashboard/branches-dark.svg`, `assets/dashboard/branches-light.svg` 외 11개
- **박경은 · 조예지** — `.gitignore`, `AGENTS.md`, `README.md`

</details>

실제 병합은 하지 않았습니다. 정적 비교 결과라 실제 충돌 여부는 합칠 때 다시 확인해야 합니다.

<details>
<summary><b>브랜치 SHA · 상세 테스트 · 기술 문서</b></summary>

<p><strong>● PUBLISHED</strong> · <code>READ ONLY SCAN</code> · <code>ACTIONS VERIFIED</code> · <code>SCHEDULE VERIFYING</code></p>

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/history-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/history-light.svg"><img alt="최근 7일 실제 원격 검사 실행 횟수" src="assets/dashboard/history-light.svg" width="100%"></picture>

### 자동화·테스트 상세

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/tests-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/tests-light.svg"><img alt="자동화 자체 테스트 수" src="assets/dashboard/tests-light.svg" width="400"></picture> <picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/tasks-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/tasks-light.svg"><img alt="작업 진행률" src="assets/dashboard/tasks-light.svg" width="400"></picture>

| 항목 | 현재 값 |
| --- | --- |
| 최근 검사 | success · 2개 브랜치 · 2026-12-13T21:19:25+09:00 |
| 오늘 검사 | 5 |
| 자동화 예약 | 작동 중 · 5분마다 자동 확인 |
| 정시 전체 검사 (09·18시) | 12/13 18시 완료 |
| 결과 게시 | 작동 중 |
| 테스트 | 122개 |
| 작업 진행 | 45/49 · 대기 4 · 실패 0 |
| 작업 브랜치 | `박경은` |

### 브랜치 SHA와 검사 상태

- **main** (기준) · `a8922a50ea9d` · 정적 규칙 통과<br>검사 시각 2026-12-13T21:19:24+09:00 · 코드 파일 93
- **박경은** (작업) · `b5a30cfd0c66` · 정적 규칙 통과<br>검사 시각 2026-12-13T21:19:24+09:00 · 코드 파일 24
- **박윤우** (팀원) · `206709f2221b` · 검사 대상 코드 없음<br>검사 시각 2026-12-13T18:28:13+09:00 · 코드 파일 0
- **백수민** (팀원) · `0240d54bcd99` · 검토 항목 발견<br>검사 시각 2026-12-13T18:28:13+09:00 · 코드 파일 11
- **변지현** (팀원) · `206709f2221b` · 검사 대상 코드 없음<br>검사 시각 2026-12-13T18:28:13+09:00 · 코드 파일 0
- **신선혜** (팀원) · `105eb9352a0a` · 검토 항목 발견<br>검사 시각 2026-12-13T18:28:13+09:00 · 코드 파일 12
- **안지민** (팀원) · `206709f2221b` · 검사 대상 코드 없음<br>검사 시각 2026-12-13T18:28:13+09:00 · 코드 파일 0
- **이가흔** (팀원) · `93075ab104c1` · 검토 항목 발견<br>검사 시각 2026-12-13T18:28:13+09:00 · 코드 파일 25
- **장경준선배** (팀원) · `fd76dfd800b5` · 정적 규칙 통과<br>검사 시각 2026-12-13T18:28:13+09:00 · 코드 파일 24
- **조예지** (팀원) · `81d8fc9474c2` · 정적 규칙 통과<br>검사 시각 2026-12-13T18:28:13+09:00 · 코드 파일 9

### 주요 문서

[현재 상태](docs/WORKING_SUMMARY.md) · [작업 목록](docs/TODO.md) · [브랜치](docs/BRANCH_REPORT.md) · [오류](docs/ERROR_LOG.md) · [테스트](docs/TEST_REPORT.md) · [자동화 실행](docs/AUTOMATION.md) · [다음 AI 인계](docs/AI_COMPACT.md)

[프로젝트 개요](docs/PROJECT_SUMMARY.md) · [변경 이력](docs/CHANGELOG.md) · [지식](docs/KNOWLEDGE.md) · [결정](docs/DECISIONS.md) · [AI 규칙](AGENTS.md) · [원장](docs/evidence/state.json) · [대시보드 데이터](docs/evidence/dashboard.json)

```powershell
python scripts/control.py guard
python scripts/control.py inspect
python scripts/control.py verify
```

</details>

<details>
<summary><b>검사 기록과 기술 문서</b> · 전체 운영 이력 · 최근 7일 검사</summary>

> 이 기록은 운영·검사 상세 정보입니다. 마지막 원격 검사: 2026-12-13T21:19:25+09:00. 정시 예약 상태: 별도 Controller 생성 / 실제 예약 검증 중.

### 상세 운영 기록

| 항목 | 실제 기록 |
| --- | --- |
| AI 자동화 | GitHub Actions push 검사 성공 / 지속 AI 세션 미연결 |
| 현재 작업 | 진행 중인 로컬 작업 없음 |
| 작업 수 | 전체 49 · 완료 45 · 진행 0 · 대기 4 · 실패 0 |
| 팀원 브랜치 | 전체 8 · 검사 8 · 정적 정상 2 · 코드 없음 3 |
| 오류·검토 항목 | 발견 5 · 해결 0 · 미해결 5 |
| 실제 테스트 | 122개 / 종료 코드 0 / 2026-12-13T21:19:23+09:00 (자동화 fixture 테스트) |
| 오늘 검사 | 5 |
| 다음 검사 | 실제 예약 없음 / 설정상 후보 2026-12-14T09:00:00+09:00 |
| 브랜치 보호 | 로컬 안전장치 설치 / GitHub 서버 보호 설정 미검증·변경 없음 |
| 다음 작업 | 09시·18시 KST 정시 실행 환경 연결 |

작업 원장 기준 전체 진행률: **92%**. 대기·진행 항목은 [작업 목록](docs/TODO.md)을 따릅니다.

### 최근 7일 검사 수

12/07: 0 · 12/08: 0 · 12/09: 0 · 12/10: 5 · 12/11: 14 · 12/12: 4 · 12/13: 5

### 최근 활동

```text
2026-12-13T18:28:13+09:00 [script] 자동화 자체 테스트 종료 코드 0
2026-12-13T18:28:16+09:00 [script] V2 원격 정적 검사 10개 / SHA 재사용 0개; 팀원 코드 실행 없음
2026-12-13T21:13:51+09:00 [script] 자동화 자체 테스트 종료 코드 0
2026-12-13T21:13:52+09:00 [script] V2 원격 정적 검사 2개 / SHA 재사용 8개; 팀원 코드 실행 없음
2026-12-13T21:19:23+09:00 [script] 자동화 자체 테스트 종료 코드 0
2026-12-13T21:19:25+09:00 [script] V2 원격 정적 검사 2개 / SHA 재사용 8개; 팀원 코드 실행 없음
```

최근 기준 커밋: `b5a30cfd0c666d6b2a7b8e29b803f1732a96b330` — chore(control-center): reports e4f6b174c8f1 [skip ci]

### 주요 문서·명령

[현재 상태](docs/WORKING_SUMMARY.md) · [작업 목록](docs/TODO.md) · [브랜치](docs/BRANCH_REPORT.md) · [오류](docs/ERROR_LOG.md) · [테스트](docs/TEST_REPORT.md) · [자동화 실행](docs/AUTOMATION.md) · [다음 AI 인계](docs/AI_COMPACT.md)

[프로젝트 개요](docs/PROJECT_SUMMARY.md) · [변경 이력](docs/CHANGELOG.md) · [지식](docs/KNOWLEDGE.md) · [결정](docs/DECISIONS.md) · [AI 규칙](AGENTS.md) · [원장](docs/evidence/state.json) · [대시보드 데이터](docs/evidence/dashboard.json)

```powershell
python scripts/control.py guard
python scripts/control.py inspect
python scripts/control.py verify
```

원본 저장소 `parksunsu0113/MyStyle`의 `박경은` 게시 상태: 게시 확인 완료. 외부 실행 상태: 별도 Controller 생성 / 실제 예약 검증 중. 원본 main은 변경하지 않았습니다.

[최종 구축 보고서](docs/FINAL_REPORT.md) · [로컬 화면 미리보기](docs/evidence/README.preview.html)

[V2 개선·검증 보고서](docs/V2_REPORT.md)

[팀원 최신 전체 검사·기능 분석](docs/TEAM_INSPECTION.md) · [갱신 지연 해결안](docs/REFRESH_PLAN.md)

[5분 운영 개선 · 외부 실행 권한·비용](docs/OPERATIONS_REPORT.md) · [Controller 검증](docs/CONTROLLER_REPORT.md)

보고서 게시 설정: **ON — 실제 실행 검증은 별도** · 검사 정책: `167f24491d8c`

[실제 GitHub Actions 실행 결과](https://github.com/parksunsu0113/MyStyle/actions/runs/48767052202) · 검증 결과: success

</details>
<!-- CONTROL:CENTER:END -->
