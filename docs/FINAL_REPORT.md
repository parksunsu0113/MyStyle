# MyStyle 원본 저장소 게시·자동화 검증 보고

> V1 게시 시점의 기록이다. 현재 V2 및 실제 팀원 업로드의 검사·반영 검수는 [2026-12-11 최신 검사](TEAM_INSPECTION.md)를 기준으로 한다.

확인 시각: 2026-12-10T22:20:36+09:00. 사용자 승인으로 원본 `parksunsu0113/MyStyle`의 `장경준선배`에 게시했다. 첫 게시 커밋은 `d508027194d91ece150edc1662d65bb2cc7ffd74`이며, 이 보고서는 해당 커밋의 실제 실행·게시 검증을 근거로 작성했다. 후속 기록 커밋은 이 검증 결과를 보존한다.

## 원본 저장소 및 변경 범위

- 원본 API에서 `fork=false`, `default_branch=main`, 현재 CLI 계정의 `push=true` 확인.
- 정확한 원본 URL과 단일 refspec `HEAD:refs/heads/장경준선배`로 일반 push. 강제 옵션 없음.
- 기존 초기 README와 이전 로컬 완료 보고서 보존. [초기 보고서](archive/FINAL_REPORT.local-2026-12-10.md), [원문](archive/FINAL_REPORT.local-2026-12-10.original.txt).
- main·팀원 8개 SHA가 초기 `206709f2221b00d024949db2b7a4daf9500948bb`와 동일함을 게시 후 재확인.
- Issue·PR·Merge·branch 삭제·기본 branch·Pages·저장소 정책 변경 없음.
- [push 사전 확인](evidence/pre-push.json), [원격 안전 증빙](evidence/remote-safety.json), [전체 파일 목록](evidence/file-manifest.json).

## GitHub Actions 실제 실행

| 구분 | 결과 | 증빙 |
| --- | --- | --- |
| 최초 push 실행 | success | [run 48554471586](https://github.com/parksunsu0113/MyStyle/actions/runs/48554471586) |
| 수동 workflow_dispatch | success | [run 48554611041](https://github.com/parksunsu0113/MyStyle/actions/runs/48554611041) |
| 자동화 fixture 테스트 | 각 실행 34개 통과 | [push 로그](evidence/actions-48554471586.log), [수동 로그](evidence/actions-48554611041.log) |
| 원격 정적 검사·문서/SVG 검증 | success | 각 run의 inspect step 및 artifact |
| 결과 보존 | artifact 업로드 성공, 14일 보관 | 각 실행 페이지 artifact |

workflow는 원본 repo와 대상 branch를 검사하며 `contents: read`, 인증정보 비보존 checkout, push URL 차단, 12분 job 제한, 중복 실행 직렬화로 구성했다. 팀원 코드는 Git 객체로 읽고 실행하지 않는다. CI가 생성한 보고서는 artifact이며 원격 commit/push하지 않는다. 저장소 README는 승인된 게시 시점 스냅샷이다.

현재 워크플로가 최초 push에서 등록된 뒤 대상 branch의 수동 실행도 실제 성공했다. 정시 예약 가능 여부는 별도다. [실행 메타데이터](evidence/github-actions.json).

## 09시·18시 KST 예약의 정확한 차단 원인

workflow에 UTC `0 0,9 * * *`를 선언했다. 이는 KST 09:00·18:00이다. 그러나 **GitHub schedule은 기본 branch의 workflow만 실행한다. 현재 기본 branch는 main이고, main에는 workflow가 없다 (원본 Contents API 404).** 작업 branch에만 있는 cron은 실행되지 않는다. 따라서 README의 예약 카드는 `BLOCKED`로 표시하고 정시 실행 성공으로 보고하지 않는다.

추가 권한만으로 이 제약이 해결되지는 않는다. main 수정 금지와 현재 기본 branch 유지 조건에서는 다음 중 별도 선택이 필요하다.

1. 기존 외부 스케줄러 진입점을 지속 실행 호스트에서 5분마다 호출 (main 변경 불필요).
2. 별도 관리 저장소의 GitHub Actions schedule에서 원본 장경준선배를 읽기 전용으로 검사 (별도 저장소 구성 필요).
3. main 변경을 새로 승인한 경우에만 기본 branch에 최소 controller 추가. 이번 작업에서는 수행하지 않음.

서버 Actions 정책·workflow 기본 권한 조회 API는 CLI에서 403, 연결 앱의 협업자 권한 조회도 403이었다. 하지만 실제 CLI push와 Actions push·수동 run이 성공했으므로 이를 실행 권한 부족으로 오인하지 않는다. 정책 설정은 변경하지 않았다.

[GitHub 공식 schedule 문서](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule), [운영 방법과 외부 진입점](AUTOMATION.md).

## 원본 GitHub README·SVG 표시

실제 원본 [장경준선배 페이지](https://github.com/parksunsu0113/MyStyle/tree/%EC%9E%A5%EA%B2%BD%EC%A4%80%EC%84%A0%EB%B0%B0)를 Chrome에서 열어 확인했다. README의 MyStyle 제목과 SVG 8개가 로드됐고, 라이트·다크·390px 모바일에서 페이지 가로 넘침이 없었다. 16개 SVG는 원본 branch 내부 파일이다.

[실제 페이지 검수 데이터](evidence/github-publication.json), [라이트](evidence/github-desktop-light.png), [다크](evidence/github-desktop-dark.png), [모바일](evidence/github-mobile-dark.png).

위 저장소 내 스크린샷은 첫 게시 커밋의 스냅샷이다. 검증 결과를 기록한 후속 커밋도 push 뒤 실제 페이지와 Actions를 다시 확인한다. 모바일 실기기·웹 Codex 설정·GitHub 서버 보호 설정은 미검증이다.

## 구현과 현재 상태

전체 구조는 [프로젝트 개요](PROJECT_SUMMARY.md), 실제 범위는 [운영 문서](AUTOMATION.md), 현재 원장은 [TODO](TODO.md)·[상태](WORKING_SUMMARY.md) 참조. 기존 Markdown 문서, SVG 16개, 검사·생성·잠금·타임아웃·오류 중복 방지·해결 추적·백업 복구·예약 진입점과 fixture 테스트를 보존했다.

팀원 branch 8개는 여전히 코드 파일 0개이며 검사 대상 코드 없음이다. 정상 코드로 간주하지 않는다. 작업 branch의 자동화 코드도 게시 후 정적으로 읽었고 실제 발견 항목은 [오류 기록](ERROR_LOG.md)으로 관리한다. build·팀원 테스트·실제 코드 실행은 하지 않았다.

원본 게시, Actions 실행, 화면 검수, 보호 대상 SHA 비교는 완료했다. 원본 branch만의 정시 schedule 활성화는 기본 branch 제약 때문에 대기 상태다. 다음 작업은 main을 유지할 경우 외부 스케줄러 또는 별도 관리 저장소 controller를 선택하는 것이다. 승인 없이 추가 환경을 생성하지 않는다.
