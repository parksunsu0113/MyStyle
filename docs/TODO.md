# 작업 목록

<!-- CONTROL:CENTER:START -->
갱신: 2026-12-12T23:00:24+09:00

| ID | 우선순위 | 상태 | 작업 | 근거·조건 |
| --- | --- | --- | --- | --- |
| T01 | P1 | 완료 | 저장소·브랜치 확인 및 로컬 쓰기 안전장치 | scripts/control.py, .control-hooks/pre-push |
| T02 | P1 | 완료 | Markdown 문서 체계와 기존 README 보존 | docs/, docs/archive/README.initial.md |
| T03 | P1 | 완료 | 실제 원격 브랜치 초기 조사 | docs/evidence/state.json: branches |
| T04 | P1 | 완료 | 코드 비실행 정적 검사 엔진 | scripts/control.py: analyze |
| T05 | P1 | 완료 | 신규 커밋 감지와 동일 SHA 캐시 | tests/test_control.py: RepositoryTests |
| T06 | P1 | 완료 | 오류 보고·중복 방지·해결 상태 추적 | tests/test_control.py: AnalyzerTests, RepositoryTests |
| T07 | P1 | 완료 | 작업 원장과 Markdown 상태 동기화 | scripts/dashboard.py: render |
| T08 | P1 | 완료 | 라이트·다크 SVG 카드·진행률·7일 그래프 | assets/dashboard/ |
| T09 | P1 | 완료 | 잠금·제한시간·로그·백업 복구 | tests/test_control.py: PersistenceTests |
| T10 | P1 | 완료 | KST 09시·18시 외부 예약 진입점 | scripts/scheduled_run.py, scripts/run-scheduled.ps1 |
| T11 | P1 | 완료 | 격리 fixture 전체 자동화 테스트 | docs/TEST_REPORT.md |
| T12 | P1 | 완료 | 로컬 README 시각 검수와 링크·수치 검증 | docs/evidence/visual-review.json |
| T13 | P1 | 완료 | 작업 전후 원격 SHA 안전 비교 | docs/evidence/remote-safety.json |
| T14 | P1 | 완료 | 최종 보고와 AI 인계 문서 동기화 | docs/FINAL_REPORT.md |
| T15 | P2 | 완료 | 사용자 승인 후 지정 브랜치 원격 반영 | docs/evidence/github-actions.json, docs/evidence/github-publication.json |
| T16 | P2 | 대기 | 09시·18시 KST 정시 실행 환경 연결 | External GitHub Controller created; actual scheduled event not observed; source main unchanged; CTL-01/CTL-04 pending |
| T17 | P1 | 완료 | 지정 브랜치 GitHub Actions 실제 실행 검증 | docs/evidence/github-actions.json, docs/evidence/github-publication.json |
| T18 | P1 | 완료 | 원본 GitHub README·SVG 게시 검증 | docs/evidence/github-actions.json, docs/evidence/github-publication.json |
| T19 | P1 | 완료 | 게시 후 main·팀원 SHA 불변 검증 | docs/evidence/github-actions.json, docs/evidence/github-publication.json |
| V2-01 | P1 | 완료 | KST 예약·누락 복구 엔진 (상시 연결은 T16 대기) | docs/V2_REPORT.md; docs/evidence/v2-verification.json; tests/test_v2.py |
| V2-02 | P1 | 완료 | README·SVG 자동 게시 경로 (기본 비활성) | docs/V2_REPORT.md; docs/evidence/v2-verification.json; tests/test_v2.py |
| V2-03 | P1 | 완료 | 영구 상태·오류 이력 | docs/V2_REPORT.md; docs/evidence/v2-verification.json; tests/test_v2.py |
| V2-04 | P1 | 완료 | 실패 재시도 및 원인 | docs/V2_REPORT.md; docs/evidence/v2-verification.json; tests/test_v2.py |
| V2-05 | P1 | 완료 | JS·TS 문법 | docs/V2_REPORT.md; docs/evidence/v2-verification.json; tests/test_v2.py |
| V2-06 | P1 | 완료 | 파일 단위 증분 검사 | docs/V2_REPORT.md; docs/evidence/v2-verification.json; tests/test_v2.py |
| V2-07 | P1 | 완료 | 심각도·우선순위 | docs/V2_REPORT.md; docs/evidence/v2-verification.json; tests/test_v2.py |
| V2-08 | P1 | 완료 | 팀원 실제 충돌 분석 | docs/V2_REPORT.md; docs/evidence/v2-verification.json; tests/test_v2.py |
| V2-09 | P1 | 완료 | 보안·의존성 강화 | docs/V2_REPORT.md; docs/evidence/v2-verification.json; tests/test_v2.py |
| V2-10 | P1 | 완료 | 오류 위치 이동 추적 | docs/V2_REPORT.md; docs/evidence/v2-verification.json; tests/test_v2.py |
| V2-11 | P1 | 완료 | branch 수명 변화 | docs/V2_REPORT.md; docs/evidence/v2-verification.json; tests/test_v2.py |
| V2-12 | P1 | 완료 | 문서 생성 rollback | docs/V2_REPORT.md; docs/evidence/v2-verification.json; tests/test_v2.py |
| V2-13 | P1 | 완료 | 신규 회귀 테스트 | docs/V2_REPORT.md; docs/evidence/v2-verification.json; tests/test_v2.py |
| V2-14 | P1 | 완료 | 자동 커밋 루프 방지 | docs/V2_REPORT.md; docs/evidence/v2-verification.json; tests/test_v2.py |
| V2-15 | P2 | 완료 | 승인된 V2 원격 반영 및 Actions 실제 검수 | docs/evidence/team-actions.json; docs/evidence/github-publication.json; https://github.com/parksunsu0113/MyStyle/actions/runs/48716855516 |
| SCAN-01 | P1 | 완료 | 최신 원격 전체 재검사·실제 기능/의존성 검토 | docs/TEAM_INSPECTION.md; tests/test_team_inspection.py |
| SCAN-02 | P1 | 완료 | 공통 조상·선언 파일·Bun·생성 타입 회귀 검증 | docs/TEAM_INSPECTION.md; tests/test_team_inspection.py |
| SCAN-03 | P1 | 완료 | 승인된 원본 반영·GitHub 화면·Actions·SHA 검수 | docs/evidence/team-actions.json; docs/evidence/github-publication.json; https://github.com/parksunsu0113/MyStyle/actions/runs/48716855516 |
| OPS-01 | P1 | 완료 | 5분 SHA 감지·증분/정시 전체 검사·무변경 억제 | docs/OPERATIONS_REPORT.md; docs/evidence/operations-verification.json; https://github.com/parksunsu0113/MyStyle/actions/runs/48719425329 |
| OPS-02 | P1 | 완료 | Node24 Actions 고정 및 운영 회귀 검증 | docs/OPERATIONS_REPORT.md; docs/evidence/operations-verification.json; https://github.com/parksunsu0113/MyStyle/actions/runs/48719425329 |
| OPS-03 | P1 | 완료 | 외부 실행 권한·비용·승인 경계 보고 | docs/OPERATIONS_REPORT.md; docs/evidence/operations-verification.json; https://github.com/parksunsu0113/MyStyle/actions/runs/48719425329 |
| CTL-01 | P1 | 대기 | 공개 Controller·5분 예약·증분/정시 검사 | Controller/Clock active on default branch but schedule event query returned 0; docs/CONTROLLER_REPORT.md |
| CTL-02 | P1 | 완료 | 영구 이력·checkpoint 만료 복구·무변경 억제 | Git checkpoint recovery probe 48759539599; protected history full run 48760862834; event chain verified; docs/CONTROLLER_REPORT.md |
| CTL-03 | P1 | 완료 | 실패 감지·알림·중지 스위치 | Global stop 48724846192; failure probe 48724897015; watchdog 48724943258; GitHub web inbox ci_activity received; email/webhook not verified |
| CTL-04 | P1 | 대기 | 소유자 정책·Secret·자동 게시 실제 검증 | Original policy HTTP 403; Secret names []; original owner variable absent; native publish gate skipped in run 48758718387 |
| HND-01 | P1 | 완료 | 작업 브랜치 인계: 장경준선배 → 박경은 | 박경은 fast-forward 206709f→8240d6f (no force); BRANCH/config/workflows/controller_policy retargeted; tests 111 pass (105 kept + 6 BranchHandoverTests); guard OK on 박경은; docs/HANDOVER.md |
| HND-02 | P1 | 대기 | 5분 예약 실행 실제 발생 확인 (MyStyle-Clock) | Clock 수동 실행→검사→자동 반영 연쇄는 검증. schedule 이벤트는 13:17Z~14:04Z 0건으로 미검증 |
| HND-03 | P1 | 완료 | 검사 결과 → 박경은 대시보드 자동 반영 | MyStyle-Clock control.json stop switch; owner variable; run 48798105918 published a7d12ea (allowlisted files only); rerun 48798280502 no-change; main·teammate SHAs unchanged |
| HND-04 | P1 | 완료 | 대시보드 UI 개편 (쉬운 말·단순한 구성) | scripts/dashboard.py simple_assets/simple_readme; 16 SVG names kept; legacy helpers kept; GitHub 박경은 README rendering checked in browser |
| HND-05 | P2 | 완료 | 게시 조건 미충족 시 조용한 skip 대신 실패·원인 표시 | control-center.yml controller-gate-check; found trailing newline in owner variable (run 48797489476) |
<!-- CONTROL:CENTER:END -->
