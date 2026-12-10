# 프로젝트 개요

MyStyle AI Control Center는 GitHub의 `장경준선배` 브랜치 README에서 보는 자동화 연습 관제센터다. 로그인·DB·서버·외부 API는 추가하지 않는다. Git/Python 3.10 이상만 필요하다.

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

현재 코드는 원격에서 받은 대상 브랜치에 기반한 로컬 변경이다. 원격 반영은 수행하지 않는다. GitHub에서 새 README가 보이는 시점은 별도 승인 후 지정 브랜치에 반영된 이후다.
