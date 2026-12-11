# 프로젝트 개요

MyStyle AI Control Center는 GitHub의 `장경준선배` 브랜치 README에서 보는 자동화 연습 관제센터다. 로그인·DB·서버·외부 API는 추가하지 않는다. Git/Python 3.10 이상만 필요하다.

2026-12-11 현재 최신 작업은 실제 세 팀원 업로드를 캐시 없이 다시 검사하고 승인된 V2·검사 결과를 원본 장경준선배에만 반영하는 것이다. [최신 검사](TEAM_INSPECTION.md), [예약 미연결 해결안](REFRESH_PLAN.md)을 기준으로 한다. 아래 V2 로컬 단계와 V1 게시는 각각 당시 기록으로 구분한다.

V2는 현재 로컬 미게시 상태다. JS/TS 정적 검사용으로 Node와 scripts/tooling의 고정 TypeScript 파서를 추가한다. 새 모듈은 analysis_v2.py, v2_engine.py, conflicts.py, persistence.py, schedule_v2.py, publisher.py다. 기존 V1 보고서·게시 이력과 V2 로컬 검증 결과를 구분한다. 현재 개선은 [V2 보고서](V2_REPORT.md) 참조.

```text
MyStyle/
├── README.md                    # 생성된 관제 화면
├── AGENTS.md                    # AI 절차와 범위
├── docs/
│   ├── AI_COMPACT.md            # 다음 세션 맥락 (생성)
│   ├── WORKING_SUMMARY.md       # 현재 상태 (생성)
│   ├── PROJECT_SUMMARY.md
│   ├── TODO.md                  # 작업 원장으로 생성
│   ├── BRANCH_REPORT.md         # 실제 검사 원장으로 생성
│   ├── ERROR_LOG.md             # 실제 오류 원장으로 생성
│   ├── TEST_REPORT.md           # 실제 자체 테스트 결과
│   ├── CHANGELOG.md
│   ├── KNOWLEDGE.md
│   ├── DECISIONS.md
│   ├── AUTOMATION.md
│   ├── daily/                  # 날짜별 실행 기록
│   ├── raw/                    # AI 분석과 상세 작업 과정
│   ├── evidence/               # JSON 원장, 원격 SHA, 테스트 로그
│   └── archive/                # 기존 README 및 복구 전 기록
├── assets/dashboard/           # 라이트·다크 SVG 16개
├── scripts/                    # 검사·생성·예약 진입점
├── tests/                      # 격리 fixture 검증
├── .control-hooks/pre-push     # 로컬 push 차단
└── .gitignore
```

2026-12-10 사용자 후속 승인으로 원본 저장소 장경준선배에 게시했다. GitHub Actions push·수동 실행과 원본 README·SVG 표시를 실제 확인했다. 정시 schedule은 기본 branch main 제약으로 차단된 상태다. main·팀원 branch는 수정하지 않았다. 현재 결과는 FINAL_REPORT.md, 초기 로컬 결과는 archive/FINAL_REPORT.local-2026-12-10.md 참조.
