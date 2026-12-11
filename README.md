# MyStyle AI Control Center

<!-- CONTROL:CENTER:START -->
<p><strong>● PUBLISHED</strong> · <code>READ ONLY SCAN</code> · <code>ACTIONS VERIFIED</code> · <code>SCHEDULE VERIFYING</code></p>

AI 작업 관리 · 팀원 코드 정적 검사 · 기록 기반 Markdown 관제센터

**저장소:** `parksunsu0113/MyStyle` · **작업 브랜치:** `박경은`

> 이 화면은 실행되는 앱이 아닌 저장소 스냅샷입니다. **문서 갱신: 2026-12-11T22:02:46+09:00** · 마지막 원격 검사: 2026-12-11T22:02:46+09:00. 이후 변경은 자동 반영되지 않습니다. 정시 예약 상태: 별도 Controller 생성 / 실제 예약 검증 중.

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/tasks-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/tasks-light.svg"><img alt="완료·전체 작업 수" src="assets/dashboard/tasks-light.svg" width="280"></picture> <picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/branches-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/branches-light.svg"><img alt="실제 팀원 브랜치 검사 수" src="assets/dashboard/branches-light.svg" width="280"></picture> <picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/findings-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/findings-light.svg"><img alt="미해결 오류·검토 항목 수" src="assets/dashboard/findings-light.svg" width="280"></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/tests-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/tests-light.svg"><img alt="자동화 자체 테스트 수" src="assets/dashboard/tests-light.svg" width="280"></picture> <picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/runs-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/runs-light.svg"><img alt="오늘 원격 검사 횟수" src="assets/dashboard/runs-light.svg" width="280"></picture> <picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/runner-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/runner-light.svg"><img alt="정시 예약 실행 상태" src="assets/dashboard/runner-light.svg" width="280"></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/progress-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/progress-light.svg"><img alt="기록된 작업 완료율" src="assets/dashboard/progress-light.svg" width="860"></picture>

## 운영 상태

| 항목 | 실제 기록 |
| --- | --- |
| AI 자동화 | GitHub Actions push 검사 성공 / 지속 AI 세션 미연결 |
| 현재 작업 | 진행 중인 로컬 작업 없음 |
| 작업 수 | 전체 46 · 완료 42 · 진행 0 · 대기 4 · 실패 0 |
| 팀원 브랜치 | 전체 8 · 검사 8 · 정적 정상 1 · 코드 없음 4 |
| 오류·검토 항목 | 발견 5 · 해결 0 · 미해결 5 |
| 실제 테스트 | 111개 / 종료 코드 0 / 2026-12-11T22:02:44+09:00 (자동화 fixture 테스트) |
| 오늘 검사 | 13 |
| 다음 검사 | 실제 예약 없음 / 설정상 후보 2026-12-12T09:00:00+09:00 |
| 브랜치 보호 | 로컬 안전장치 설치 / GitHub 서버 보호 설정 미검증·변경 없음 |
| 다음 작업 | 09시·18시 KST 정시 실행 환경 연결 |

작업 원장 기준 전체 진행률: **91%**. 대기·진행 항목은 [작업 목록](docs/TODO.md)을 따릅니다.

## 팀원 브랜치 현황

| 브랜치 | 상태 | SHA |
| --- | --- | --- |
| main | 코드 없음 | 206709f2 |
| 박경은 | 정적 규칙 통과 | 8240d6fd |
| 박윤우 | 코드 없음 | 206709f2 |
| 백수민 | 검토 항목 발견 | 0240d54b |
| 변지현 | 코드 없음 | 206709f2 |
| 신선혜 | 검토 항목 발견 | 551d2f0e |
| 안지민 | 코드 없음 | 206709f2 |
| 이가흔 | 검토 항목 발견 | 93075ab1 |
| 장경준선배 | 정적 규칙 통과 | 8240d6fd |
| 조예지 | 코드 없음 | 206709f2 |


전체 SHA·검사 시각·변경 파일·검사 한계는 [브랜치 검사 보고서](docs/BRANCH_REPORT.md)에서 확인합니다.
`코드 없음`은 정상 판정에 포함하지 않습니다. `정적 규칙 통과`는 빌드·실행·전체 보안 검증을 의미하지 않습니다.

## 최근 7일 검사 기록

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/history-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/history-light.svg"><img alt="최근 7일 실제 원격 검사 실행 횟수" src="assets/dashboard/history-light.svg" width="860"></picture>

12/05: 0 · 12/06: 0 · 12/07: 0 · 12/08: 0 · 12/09: 0 · 12/10: 5 · 12/11: 13

## 최근 활동

```text
2026-12-11T19:43:35+09:00 [script] 자동화 자체 테스트 종료 코드 0
2026-12-11T19:46:40+09:00 [AI] Controller partial verification: original 98 retained + 7 regressions (105), controller 17. Git recovery, protected history, stop and web notifications verified; schedule events 0, owner auth/automatic publication pending.
2026-12-11T19:52:54+09:00 [script] V2 원격 정적 검사 10개 / SHA 재사용 0개; 팀원 코드 실행 없음
2026-12-11T21:29:39+09:00 [AI] Final evidence: source Actions 105 and Controller 17 passed; full real-remote rescan without cache. Permanent Git recovery, stop, web notification verified. Scheduled events remain 0; original owner policy HTTP403 and Secrets empty. Operational completion remains pending.
2026-12-11T22:02:44+09:00 [script] 자동화 자체 테스트 종료 코드 0
2026-12-11T22:02:46+09:00 [script] V2 원격 정적 검사 2개 / SHA 재사용 8개; 팀원 코드 실행 없음
```

최근 기준 커밋: `8240d6fd34da0ce7882140b8f03dcb5caefcd609` — docs: record verified controller delivery and pending operational gates

로컬 변경 파일: `.github/workflows/control-center.yml`, `.github/workflows/controller-publish.yml`, `AGENTS.md`, `README.md`, `assets/dashboard/branches-dark.svg`, `assets/dashboard/branches-light.svg`, `assets/dashboard/history-dark.svg`, `assets/dashboard/history-light.svg`, `assets/dashboard/progress-dark.svg`, `assets/dashboard/progress-light.svg`, `assets/dashboard/runs-dark.svg`, `assets/dashboard/runs-light.svg` 외 26개. 전체 목록은 `git status --short --untracked-files=all`로 확인합니다.

## 주요 문서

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

[5분 운영 개선 · 외부 실행 권한·비용](docs/OPERATIONS_REPORT.md) — 별도 Controller: 별도 Controller 생성 / 실제 예약 검증 중; [구축 검증](docs/CONTROLLER_REPORT.md).

보고서 게시 설정: **OFF** · 검사 정책: `28bac86968c9`
<!-- CONTROL:CENTER:END -->
