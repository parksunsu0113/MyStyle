# MyStyle AI Control Center

<!-- CONTROL:CENTER:START -->
MyStyle 팀원들이 올린 코드를 **자동으로 읽고 문제를 찾아 보여주는** 대시보드입니다. 팀원 코드는 읽기만 하며 실행하거나 고치지 않습니다.

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/progress-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/progress-light.svg"><img alt="전체 상태 요약" src="assets/dashboard/progress-light.svg" width="100%"></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/findings-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/findings-light.svg"><img alt="확인할 문제 수" src="assets/dashboard/findings-light.svg" width="32%"></picture> <picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/branches-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/branches-light.svg"><img alt="검사한 팀원 브랜치 수" src="assets/dashboard/branches-light.svg" width="32%"></picture> <picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/runs-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/runs-light.svg"><img alt="오늘 검사 횟수" src="assets/dashboard/runs-light.svg" width="32%"></picture>

## 👥 팀원별 상태

|  | 팀원 브랜치 | 상태 | 확인할 문제 | 코드 파일 | 마지막 검사 |
| --- | --- | --- | --- | --- | --- |
| 🔴 | 백수민 | 중요한 문제 있음 | 3건 | 11 | 12/11 19:52 |
| 🟡 | 신선혜 | 확인할 문제 있음 | 1건 | 12 | 12/11 19:52 |
| 🟡 | 이가흔 | 확인할 문제 있음 | 1건 | 25 | 12/11 19:52 |
| 🟢 | 장경준선배 | 문제 없음 | — | 24 | 12/11 22:02 |
| ⚪ | 박윤우 | 아직 코드 없음 | — | 0 | 12/11 19:52 |
| ⚪ | 변지현 | 아직 코드 없음 | — | 0 | 12/11 19:52 |
| ⚪ | 안지민 | 아직 코드 없음 | — | 0 | 12/11 19:52 |
| ⚪ | 조예지 | 아직 코드 없음 | — | 0 | 12/11 19:52 |

🔴 중요한 문제 · 🟡 확인할 문제 · 🟢 문제 없음 · ⚪ 아직 코드 없음 · 🔵 새 커밋, 다음 검사 대기

## 🔎 확인할 문제 5건

| 중요도 | 팀원 | 위치 | 내용 |
| --- | --- | --- | --- |
| 🔴 높음 | 백수민 | server.ts:245 | 코드 내부에서 코디 생성 API의 인증·요청 제한을 확인하지 못함 |
| 🟡 보통 | 백수민 | src/App.tsx:117 | 이미지 포함 이력 저장 실패를 catch에서 무시함 |
| 🟡 보통 | 백수민 | src/lib/coordiDbBridge.ts:45 | 반환 타입 없는 gender 리터럴과 소비 측 GenderOption 계약의 타입 확장 검토 |
| 🟡 보통 | 신선혜 | body-info-form/src/constants/body.js:8 | 입력 폼 허용 범위와 코디 API 허용 범위가 다름 |
| 🟡 보통 | 이가흔 | README.md:16 | Bun lockfile과 npm 설치 안내의 재현성 정책 불일치 |

자세한 근거와 이력은 [오류·검토 항목](docs/ERROR_LOG.md)에 있습니다. 자동 검사는 코드를 실행하지 않고 읽어서 찾기 때문에, 실제로 실행했을 때의 문제까지 보장하지는 않습니다.

## 📈 최근 7일

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/history-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/history-light.svg"><img alt="최근 7일 실제 원격 검사 실행 횟수" src="assets/dashboard/history-light.svg" width="100%"></picture>

## ⚙️ 자동화 상태

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/runner-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/runner-light.svg"><img alt="5분 자동 확인 상태" src="assets/dashboard/runner-light.svg" width="32%"></picture> <picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/tests-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/tests-light.svg"><img alt="자동화 자체 테스트 수" src="assets/dashboard/tests-light.svg" width="32%"></picture> <picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/tasks-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/tasks-light.svg"><img alt="작업 진행률" src="assets/dashboard/tasks-light.svg" width="32%"></picture>

| 항목 | 지금 상태 |
| --- | --- |
| 5분마다 새 코드 확인 | 확인 중 — 시계: [parksunsu0113/MyStyle-Clock](https://github.com/parksunsu0113/MyStyle-Clock) |
| 오전 9시 · 오후 6시 전체 검사 | 5분 확인 중 해당 시각이 되면 전체 검사로 전환 |
| 검사 결과 → 이 화면 자동 반영 | 켜짐 · 검증 대기 |
| 작업 브랜치 | `박경은` (결과는 이 브랜치에만 기록) |
| 이 화면 갱신 시각 | 2026-12-11T23:01:36+09:00 |

<p><strong>● PUBLISHED</strong> · <code>READ ONLY SCAN</code> · <code>ACTIONS VERIFIED</code> · <code>SCHEDULE VERIFYING</code></p>


<details>
<summary><b>운영 기록 자세히 보기</b> (작업 원장 · 활동 로그 · 커밋 · 보고서 링크)</summary>

> 이 표는 이전 관제센터 형식의 상세 기록입니다. 마지막 원격 검사: 2026-12-11T22:02:46+09:00. 정시 예약 상태: 별도 Controller 생성 / 실제 예약 검증 중.

### 운영 상태

| 항목 | 실제 기록 |
| --- | --- |
| AI 자동화 | GitHub Actions push 검사 성공 / 지속 AI 세션 미연결 |
| 현재 작업 | 진행 중인 로컬 작업 없음 |
| 작업 수 | 전체 46 · 완료 42 · 진행 0 · 대기 4 · 실패 0 |
| 팀원 브랜치 | 전체 8 · 검사 8 · 정적 정상 1 · 코드 없음 4 |
| 오류·검토 항목 | 발견 5 · 해결 0 · 미해결 5 |
| 실제 테스트 | 113개 / 종료 코드 0 / 2026-12-11T22:54:17+09:00 (자동화 fixture 테스트) |
| 오늘 검사 | 13 |
| 다음 검사 | 실제 예약 없음 / 설정상 후보 2026-12-12T09:00:00+09:00 |
| 브랜치 보호 | 로컬 안전장치 설치 / GitHub 서버 보호 설정 미검증·변경 없음 |
| 다음 작업 | 09시·18시 KST 정시 실행 환경 연결 |

작업 원장 기준 전체 진행률: **91%**. 대기·진행 항목은 [작업 목록](docs/TODO.md)을 따릅니다.

### 최근 7일 검사 수 (숫자)

12/05: 0 · 12/06: 0 · 12/07: 0 · 12/08: 0 · 12/09: 0 · 12/10: 5 · 12/11: 13

### 최근 활동

```text
2026-12-11T19:46:40+09:00 [AI] Controller partial verification: original 98 retained + 7 regressions (105), controller 17. Git recovery, protected history, stop and web notifications verified; schedule events 0, owner auth/automatic publication pending.
2026-12-11T19:52:54+09:00 [script] V2 원격 정적 검사 10개 / SHA 재사용 0개; 팀원 코드 실행 없음
2026-12-11T21:29:39+09:00 [AI] Final evidence: source Actions 105 and Controller 17 passed; full real-remote rescan without cache. Permanent Git recovery, stop, web notification verified. Scheduled events remain 0; original owner policy HTTP403 and Secrets empty. Operational completion remains pending.
2026-12-11T22:02:44+09:00 [script] 자동화 자체 테스트 종료 코드 0
2026-12-11T22:02:46+09:00 [script] V2 원격 정적 검사 2개 / SHA 재사용 8개; 팀원 코드 실행 없음
2026-12-11T22:54:17+09:00 [script] 자동화 자체 테스트 종료 코드 0
```

최근 기준 커밋: `35409bc3bfdfcd59c9aadb8ce0419821b35c200b` — fix: make unmet publish-mode gates fail visibly instead of silently skipping

로컬 변경 파일: `assets/dashboard/branches-dark.svg`, `assets/dashboard/branches-light.svg`, `assets/dashboard/findings-dark.svg`, `assets/dashboard/findings-light.svg`, `assets/dashboard/history-dark.svg`, `assets/dashboard/history-light.svg`, `assets/dashboard/progress-dark.svg`, `assets/dashboard/progress-light.svg`, `assets/dashboard/runner-dark.svg`, `assets/dashboard/runner-light.svg`, `assets/dashboard/runs-dark.svg`, `assets/dashboard/runs-light.svg` 외 6개. 전체 목록은 `git status --short --untracked-files=all`로 확인합니다.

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

[5분 운영 개선 · 외부 실행 권한·비용](docs/OPERATIONS_REPORT.md) — 별도 Controller: 별도 Controller 생성 / 실제 예약 검증 중; [구축 검증](docs/CONTROLLER_REPORT.md).

보고서 게시 설정: **ON — 실제 실행 검증은 별도** · 검사 정책: `28bac86968c9`

</details>
<!-- CONTROL:CENTER:END -->
