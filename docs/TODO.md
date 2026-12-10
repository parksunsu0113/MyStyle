# 작업 목록

<!-- CONTROL:CENTER:START -->
갱신: 2026-12-10T22:22:10+09:00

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
| T16 | P2 | 대기 | 09시·18시 KST 정시 실행 환경 연결 | 원본 기본 branch main 제약으로 차단; 외부 스케줄러 또는 별도 controller 필요 |
| T17 | P1 | 완료 | 지정 브랜치 GitHub Actions 실제 실행 검증 | docs/evidence/github-actions.json, docs/evidence/github-publication.json |
| T18 | P1 | 완료 | 원본 GitHub README·SVG 게시 검증 | docs/evidence/github-actions.json, docs/evidence/github-publication.json |
| T19 | P1 | 완료 | 게시 후 main·팀원 SHA 불변 검증 | docs/evidence/github-actions.json, docs/evidence/github-publication.json |
<!-- CONTROL:CENTER:END -->
