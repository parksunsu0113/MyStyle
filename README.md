# MyStyle AI Control Center

<!-- CONTROL:CENTER:START -->
<!-- dashboard-updated-at: 2026-12-11T21:29:42+09:00 -->
저장소 `parksunsu0113/MyStyle`<br>
브랜치 `장경준선배`

**검사 기록 기준:** 12/11 21:29 KST

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/progress-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/progress-light.svg"><img alt="읽기 전용 코드 검사. 팀원 코드는 실행하거나 수정하지 않습니다." src="assets/dashboard/progress-light.svg" width="430"></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/findings-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/findings-light.svg"><img alt="확인할 문제 수와 우선순위" src="assets/dashboard/findings-light.svg" width="400"></picture> <picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/branches-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/branches-light.svg"><img alt="코드를 올린 팀원 수" src="assets/dashboard/branches-light.svg" width="400"></picture><br>
<picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/runs-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/runs-light.svg"><img alt="최근 검사 결과" src="assets/dashboard/runs-light.svg" width="400"></picture> <picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/runner-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/runner-light.svg"><img alt="자동화 운영 상태" src="assets/dashboard/runner-light.svg" width="400"></picture>

## 팀원 현황

| 팀원 | 코드 업로드 | 검사 상태 | 문제 |
| --- | --- | --- | --- |
| 백수민 | 있음 · 11개 | 검토 필요 | 3건 |
| 신선혜 | 있음 · 12개 | 검토 필요 | 1건 |
| 이가흔 | 있음 · 25개 | 검토 필요 | 1건 |
| 박경은 | 없음 | 코드 없음 | — |
| 박윤우 | 없음 | 코드 없음 | — |
| 변지현 | 없음 | 코드 없음 | — |
| 안지민 | 없음 | 코드 없음 | — |
| 조예지 | 없음 | 코드 없음 | — |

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

**1개 브랜치 조합**에서 `README.md` 경로가 겹칩니다.

<details><summary>브랜치 조합과 위치 보기</summary>

- **이가흔 · 장경준선배** — README.md

실제 병합은 수행하지 않았으며, 통합 전에 담당자 확인이 필요합니다.

</details>

<details>
<summary><b>브랜치 SHA · 상세 테스트 · 기술 문서</b></summary>

<p><strong>● PUBLISHED</strong> · <code>READ ONLY SCAN</code> · <code>ACTIONS VERIFIED</code> · <code>SCHEDULE VERIFYING</code></p>

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/history-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/history-light.svg"><img alt="최근 7일 실제 원격 검사 실행 횟수" src="assets/dashboard/history-light.svg" width="100%"></picture>

### 자동화·테스트 상세

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/tests-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/tests-light.svg"><img alt="자동화 자체 테스트 수" src="assets/dashboard/tests-light.svg" width="400"></picture> <picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/tasks-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/tasks-light.svg"><img alt="작업 진행률" src="assets/dashboard/tasks-light.svg" width="400"></picture>

| 항목 | 현재 값 |
| --- | --- |
| 최근 검사 | success · 10개 브랜치 · 2026-12-11T19:52:54+09:00 |
| 오늘 검사 | 12 |
| 자동화 예약 | 확인 중 · 시계 연결 · 예약 실행 관찰 중 |
| 결과 게시 | 꺼짐 |
| 테스트 | 105개 |
| 작업 진행 | 41/44 · 대기 3 · 실패 0 |
| 작업 브랜치 | `장경준선배` |

### 브랜치 SHA와 검사 상태

- **main** (기준) · `206709f2221b` · 검사 대상 코드 없음<br>검사 시각 2026-12-11T19:52:38+09:00 · 코드 파일 0
- **박경은** (팀원) · `206709f2221b` · 검사 대상 코드 없음<br>검사 시각 2026-12-11T19:52:38+09:00 · 코드 파일 0
- **박윤우** (팀원) · `206709f2221b` · 검사 대상 코드 없음<br>검사 시각 2026-12-11T19:52:38+09:00 · 코드 파일 0
- **백수민** (팀원) · `0240d54bcd99` · 검토 항목 발견<br>검사 시각 2026-12-11T19:52:38+09:00 · 코드 파일 11
- **변지현** (팀원) · `206709f2221b` · 검사 대상 코드 없음<br>검사 시각 2026-12-11T19:52:38+09:00 · 코드 파일 0
- **신선혜** (팀원) · `551d2f0ebc15` · 검토 항목 발견<br>검사 시각 2026-12-11T19:52:38+09:00 · 코드 파일 12
- **안지민** (팀원) · `206709f2221b` · 검사 대상 코드 없음<br>검사 시각 2026-12-11T19:52:38+09:00 · 코드 파일 0
- **이가흔** (팀원) · `93075ab104c1` · 검토 항목 발견<br>검사 시각 2026-12-11T19:52:38+09:00 · 코드 파일 25
- **장경준선배** (작업) · `71749f5ffe24` · 정적 규칙 통과<br>검사 시각 2026-12-11T19:52:38+09:00 · 코드 파일 24
- **조예지** (팀원) · `206709f2221b` · 검사 대상 코드 없음<br>검사 시각 2026-12-11T19:52:38+09:00 · 코드 파일 0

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

> 이 기록은 운영·검사 상세 정보입니다. 마지막 원격 검사: 2026-12-11T19:52:54+09:00. 정시 예약 상태: 별도 Controller 생성 / 실제 예약 검증 중.

### 상세 운영 기록

| 항목 | 실제 기록 |
| --- | --- |
| AI 자동화 | GitHub Actions push 검사 성공 / 지속 AI 세션 미연결 |
| 현재 작업 | 진행 중인 로컬 작업 없음 |
| 작업 수 | 전체 44 · 완료 41 · 진행 0 · 대기 3 · 실패 0 |
| 팀원 브랜치 | 전체 8 · 검사 8 · 정적 정상 0 · 코드 없음 5 |
| 오류·검토 항목 | 발견 5 · 해결 0 · 미해결 5 |
| 실제 테스트 | 105개 / 종료 코드 0 / 2026-12-11T19:43:35+09:00 (자동화 fixture 테스트) |
| 오늘 검사 | 12 |
| 다음 검사 | 실제 예약 없음 / 설정상 후보 2026-12-12T09:00:00+09:00 |
| 브랜치 보호 | 로컬 안전장치 설치 / GitHub 서버 보호 설정 미검증·변경 없음 |
| 다음 작업 | 09시·18시 KST 정시 실행 환경 연결 |

작업 원장 기준 전체 진행률: **93%**. 대기·진행 항목은 [작업 목록](docs/TODO.md)을 따릅니다.

### 최근 7일 검사 수

12/05: 0 · 12/06: 0 · 12/07: 0 · 12/08: 0 · 12/09: 0 · 12/10: 5 · 12/11: 12

### 최근 활동

```text
2026-12-11T15:04:19+09:00 [script] V2 원격 정적 검사 10개 / SHA 재사용 0개; 팀원 코드 실행 없음
2026-12-11T19:29:51+09:00 [script] V2 원격 정적 검사 10개 / SHA 재사용 0개; 팀원 코드 실행 없음
2026-12-11T19:43:35+09:00 [script] 자동화 자체 테스트 종료 코드 0
2026-12-11T19:46:40+09:00 [AI] Controller partial verification: original 98 retained + 7 regressions (105), controller 17. Git recovery, protected history, stop and web notifications verified; schedule events 0, owner auth/automatic publication pending.
2026-12-11T19:52:54+09:00 [script] V2 원격 정적 검사 10개 / SHA 재사용 0개; 팀원 코드 실행 없음
2026-12-11T21:29:39+09:00 [AI] Final evidence: source Actions 105 and Controller 17 passed; full real-remote rescan without cache. Permanent Git recovery, stop, web notification verified. Scheduled events remain 0; original owner policy HTTP403 and Secrets empty. Operational completion remains pending.
```

최근 기준 커밋: `8240d6fd34da0ce7882140b8f03dcb5caefcd609` — docs: record verified controller delivery and pending operational gates

### 주요 문서·명령

[현재 상태](docs/WORKING_SUMMARY.md) · [작업 목록](docs/TODO.md) · [브랜치](docs/BRANCH_REPORT.md) · [오류](docs/ERROR_LOG.md) · [테스트](docs/TEST_REPORT.md) · [자동화 실행](docs/AUTOMATION.md) · [다음 AI 인계](docs/AI_COMPACT.md)

[프로젝트 개요](docs/PROJECT_SUMMARY.md) · [변경 이력](docs/CHANGELOG.md) · [지식](docs/KNOWLEDGE.md) · [결정](docs/DECISIONS.md) · [AI 규칙](AGENTS.md) · [원장](docs/evidence/state.json) · [대시보드 데이터](docs/evidence/dashboard.json)

```powershell
python scripts/control.py guard
python scripts/control.py inspect
python scripts/control.py verify
```

원본 저장소 `parksunsu0113/MyStyle`의 `장경준선배` 게시 상태: 게시 확인 완료. 외부 실행 상태: 별도 Controller 생성 / 실제 예약 검증 중. 원본 main은 변경하지 않았습니다.

[최종 구축 보고서](docs/FINAL_REPORT.md) · [로컬 화면 미리보기](docs/evidence/README.preview.html)

[V2 개선·검증 보고서](docs/V2_REPORT.md)

[팀원 최신 전체 검사·기능 분석](docs/TEAM_INSPECTION.md) · [갱신 지연 해결안](docs/REFRESH_PLAN.md)

[5분 운영 개선 · 외부 실행 권한·비용](docs/OPERATIONS_REPORT.md) · [Controller 검증](docs/CONTROLLER_REPORT.md)

보고서 게시 설정: **OFF** · 검사 정책: `28bac86968c9`

[실제 GitHub Actions 실행 결과](https://github.com/parksunsu0113/MyStyle/actions/runs/48767052202) · 검증 결과: success

</details>
<!-- CONTROL:CENTER:END -->
