# V2 실제 작업·수정 기록

2026-12-10 사용자 요청에 따라 기존 장경준선배 checkout에서 로컬 V2 개선을 시작했다. 현재 HEAD는 bd41be8이며 V2 변경은 아직 커밋·Push하지 않았다. 이전 V1 게시 승인을 V2 원격 반영에 사용하지 않았다.

기존 scripts/control.py와 dashboard.py의 API를 유지하면서 V2 정적 분석·상태 저장·예약·게시 모듈을 분리했다. 레거시 Python scheduler API는 기존 테스트와 호출자를 위해 보존하고 실행 파일 진입점은 V2 누락 복구 엔진을 사용한다.

실제 JS/TS 소스를 실행하는 대신 고정 TypeScript의 메모리 내 CompilerHost로 구문 진단과 import AST만 읽었다. Node_OPTIONS·토큰 환경을 전달하지 않는다. 파서가 실패하면 부분 검사와 미해결 보류로 처리했다. 주석·문자열에 들어 있는 import/eval은 AST 검사에서 코드로 간주하지 않는다.

정적 규칙 강화 과정에서 lockfile 버전 drift·구조 오류, 하드코딩 자격 증명·TLS 검증 비활성화 후보를 추가했다. 제한된 오프라인 advisory의 URL과 버전 구간을 공식 공개 자료에서 확인했다. 전체 실시간 취약점 감사를 수행했다고 주장하지 않는다.

Git merge-tree를 원본 checkout에서 그대로 실행하면 사용자 merge driver 설정의 영향을 받을 수 있어, global/system 설정을 차단한 별도 로컬 객체 DB에서 계산하도록 구현했다. fixture의 custom merge driver가 실행되지 않으며 같은 파일의 떨어진 수정은 clean, 같은 줄 수정은 conflict가 되는 것을 검사했다.

첫 신규 테스트 실행에서는 두 fixture의 Git init이 실패했다. 추가 진단으로 `GIT_CONFIG_VALUE_0`가 사라지는 원인을 확인했다. Windows에서 patch.dict(os.environ)가 빈 환경 값을 복원할 때 실제 OS 변수를 삭제하는 문제였으며, OS 환경을 변경하지 않고 파서 모듈에 전달할 사전만 mock하도록 수정했다. 이후 해당 조합과 전체 테스트를 다시 통과했다.

누락 슬롯은 실제 복구 시각에 관측한 현재 원격 SHA를 연결하며, 과거에 검사가 실행된 것처럼 기록하지 않는다. 처음 실행할 때 과거 이력을 알 수 없으므로 최신 구간 하나로 시작한다. 재시도는 기본 3회, 한 구간의 누적 6회 실패 후에는 exhausted로 남겨 무한 재시도를 차단한다.

실제 원격 전체 검사 한 번과 같은 SHA 캐시 재사용 한 번을 실행했다. fixture 결과는 실제 branch 오류 원장에 넣지 않았다. 사용자 승인 전 외부 runner·저장소·예약 작업을 만들지 않았고, V2 원격 workflow를 실행하지 않았다. 최종 검증 명령과 증빙은 V2_REPORT.md 및 evidence/v2-verification.json에 기록한다.
