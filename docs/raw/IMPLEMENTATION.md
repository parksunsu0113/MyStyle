# AI 작업 기록

2026-12-10, Codex 로컬 세션에서 요청된 구축을 시작했다. 다음 내용은 AI가 실제 저장소를 읽고 선택한 설계 판단이다. 일반 검사 스크립트가 수행한 활동은 state.json의 actor=script와 구분된다.

초기 조회에서 10개 원격 branch가 모두 `206709f2221b00d024949db2b7a4daf9500948bb`를 가리켰다. 원격 기본 브랜치는 main이다. 작업 브랜치에는 README.md 하나만 있었으며 기존 AGENTS나 애플리케이션 코드가 없었다. 따라서 실제 서비스 코드를 추가하지 않고 자동화 도구와 기록 체계만 작성했다.

검사 결과를 정상 코드로 오인하지 않도록 no-code 상태를 만들었다. 팀원 branch 수는 main과 작업 branch를 제외한 실제 목록으로 계산한다. 빌드·언어 전체 문법·외부 Python 의존성은 검증할 수 없으므로 미검증으로 둔다.

실행 코드를 읽는 과정에서도 checkout, package install, import 또는 build를 호출하지 않는다. 테스트는 임시 로컬 저장소와 오류 fixture를 만들며 어떤 팀원 branch에도 fixture를 삽입하지 않는다.

대시보드의 실행 환경은 offline으로 유지한다. 예약 진입점은 09:00·18:00 KST를 계산하지만 OS 예약 작업은 설치하지 않았다. GitHub 웹 화면은 원격 반영하지 않았으므로 새 README의 원격 렌더링을 확인했다고 주장할 수 없다.

최종 테스트 명령·출력과 시각 검수는 evidence에 별도로 기록한다. 로컬 구현 단계가 완료된 뒤 남은 항목은 승인 후 원격 반영과 읽기 전용 상시 runner 연결이다.

검증 과정에서 Windows PowerShell 5의 BOM 없는 한글 스크립트 해석 문제가 발생하여 PowerShell 진입점의 메시지를 ASCII로 바꿨다. Windows PID 조회는 ctypes의 프로세스 상태 조회를 사용하도록 수정했다. 두 문제 모두 수정 뒤 재검증했다.

최종 보고서 작성 중 아직 생성하지 않은 file-manifest.json 링크를 통합 검사기가 실제로 차단했다. 파일 목록 원장을 만든 후 링크 검증을 다시 통과했고, 최종 `python scripts/control.py verify`도 전체 종료 코드 0으로 완료했다. 실패 로그는 삭제하지 않고 .control/failures에 남겼다.

모바일 최초 검수에서 넓은 브랜치 표가 한 글자씩 줄바꿈되어 읽기 어려웠다. README에는 브랜치·상태·짧은 SHA만 두고 전체 상세는 BRANCH_REPORT로 연결했다. 다시 4가지 viewport·테마에서 SVG와 페이지 폭을 검사했다.
