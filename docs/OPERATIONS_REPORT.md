# V2 운영 개선 — 권한·비용 선보고 및 검증

2026-12-11 KST. 대상은 원본 parksunsu0113/MyStyle의 장경준선배 하나다. main·팀원 branch, 저장소 설정은 변경하지 않는다. 팀원 코드는 Git 객체로 읽고 실행하지 않는다. 외부 실행 환경 생성과 상시 자동 게시 활성화는 별도 승인 전까지 수행하지 않는다.

## 외부 실행에 필요한 권한과 비용

조회 결과 원본은 public, fork=false, 기본 branch=main. 현재 계정의 push=true, admin=false. Actions 기본 workflow 권한 정책 조회는 HTTP 403으로 거절됐다. 쓰기 권한이 있다는 사실만으로 Actions 정책 변경이나 상시 게시가 허용됐다고 단정하지 않는다.

| 선택지 | PC 종료 시 동작 | 예상 비용 / 조건 | 사전 권한·설정 |
| --- | --- | --- | --- |
| 별도 공개 GitHub controller 저장소 + 원본 표준 Ubuntu runner | 가능 | 공개 저장소 표준 runner 실행료 US$0. artifact 저장은 별도 한도/과금 확인. 30일 기준 8,640회 clock 호출 | 별도 저장소 생성 승인, 그 기본 branch의 schedule, MyStyle만 선택한 Actions:write·Metadata:read 토큰/앱, controller secret 관리 권한 |
| Cloudflare Workers Cron → 원본 workflow_dispatch | 가능 | 5분이면 하루 288회. Workers Free 100,000회/일·CPU 10ms/호출 등 무료 한도 내에서는 US$0 예상. 계정 합산 한도/실측 확인 필요. Paid는 계정당 월 최소 US$5 + 초과 사용료 | Cloudflare 계정·Worker/Cron 생성 및 secret 설정 승인. MyStyle Actions:write 토큰. Worker는 dispatch만 하고 코드 검사는 GitHub에서 수행 |
| 외부 상시 VM / 기존 관리 서버 | 가능 | 기존 유휴 서버는 추가 실행료가 없을 수 있으나, 신규 VM·디스크·백업 요금은 제공자와 사양 선택 후 견적 필요 | 서버 생성·비용·운영 계정 승인, 지속 디스크, 5분 timer, 정확한 허용 checkout, 영구 로그·백업 |

출처 확인: [GitHub Actions 과금](https://docs.github.com/en/billing/concepts/product-billing/github-actions), [Workers 가격](https://developers.cloudflare.com/workers/platform/pricing/), [dispatch 권한](https://docs.github.com/en/rest/actions/workflows#create-a-workflow-dispatch-event). 공개 표준 runner의 무료 실행과 artifact 저장 무료를 같은 것으로 취급하지 않는다. private 전환·large runner·추가 저장소·VM 비용은 위 US$0 가정에 포함하지 않는다. 계정 청구 현황은 조회하지 않았다.

권장 첫 연결안은 별도 **공개 controller**다. [비활성 검토용 예제](examples/external-controller.yml)는 원본 main을 건드리지 않고 5분마다 대상 workflow_dispatch를 호출한다. 환경변수 `MYSTYLE_CONTROLLER_ENABLED=true`를 승인 후 별도로 설정해야 동작하며, 게시 허용 변수는 별개다. GitHub schedule은 지연·누락 가능성이 있고 공개 저장소의 장기 비활동으로 비활성화될 수 있으므로 정확히 매 300초라는 보장은 없다. [공식 schedule 제약](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule). 더 엄격한 clock이 필요하면 Workers Cron과 외부 상태/알림을 검토한다. 어느 경우에도 실제 누락은 다음 tick에서 복구하며 과거 실행으로 위장하지 않는다.

## 상시 Push 활성화에 별도로 필요한 승인

1. 이번 코드·문서의 지정 branch 반영과 상시 게시 권한을 구분한다. `remote_publish_enabled=false`를 유지한다.
2. controller에는 원본 MyStyle의 **Actions:write**, Metadata:read만 부여한다. Contents:write가 필요하지 않다. 선택 저장소 제한·만료·회전·secret 보관을 확정한다. 다른 저장소의 GITHUB_TOKEN은 원본에 자동으로 권한이 생기지 않는다.
3. 상시 게시 승인 후에만 원본 config gate와 controller의 게시 허용 gate를 모두 켠다. 원본 별도 publish job의 GITHUB_TOKEN에 contents:write를 주고, 검사 source SHA와 게시 checkout SHA를 매 실행 비교한다. 읽기 검사 job에는 contents:read, checkpoint 조회용 actions:read만 사용한다.
4. GitHub의 저장소 쓰기 토큰 자체는 branch 한 개로 scope를 좁히지 못한다. 코드에서 원본 URL·장경준선배 단일 refspec·보고서 경로 allowlist·현재 원격 SHA·조상 관계·다른 branch SHA를 확인한다. 서버측 main/팀원 보호가 필요하면 소유자에게 별도 정책 확인을 요청해야 하며, 이번 작업에서는 설정을 변경하지 않는다.
5. 원격이 바뀌면 오래된 bundle을 폐기하고 다음 검사로 넘긴다. force/rebase/merge는 하지 않는다. 반복 실패는 입력별 6회 상한으로 중단하고 새 입력·다음 슬롯·수동 full에서 재개한다. Issue·PR·Merge는 생성하지 않는다.

## 구현된 운영 흐름

`python scripts/operations.py`는 한 번의 tick이다. 자체 daemon이나 외부 예약을 만들지 않는다.

- 매 tick 모든 원격 branch SHA를 조회한다. 평상시 새 ref·삭제·이름 변경 후보·신규 SHA를 감지한다. 기존 엔진을 통해 변경된 branch의 변경 파일과 영향받는 import/manifest만 재검사한다. 검사 정책 변경·초기 실행·부분 검사 복구는 안전하게 전체 검사로 전환한다.
- KST 09시·18시 슬롯이 도래하면 SHA가 같아도 `rescan=True`로 전체 branch와 충돌 쌍을 정밀 정적 검사한다. 지연 tick은 누락 슬롯을 한 번의 현재 스냅샷 검사로 채우며 과거 코드를 복원했다고 주장하지 않는다. `--full`로 수동 전체 검사를 강제할 수 있다.
- SHA·진단·상태·충돌 결과로 semantic digest를 계산한다. 실행 시각·작업 카운터·자체 보고서 commit SHA는 제외한다. 결과가 같으면 tick은 README·SVG·보고서를 다시 쓰지 않는다. 전체 검사 관측 기록은 checkpoint에 남는다.
- 게시 job은 `report_changed=true`, 명시적 게시 input, config gate, 정확한 source SHA, 허용 파일 검증을 모두 통과해야 한다. publisher도 timestamp-only bundle을 독립적으로 차단한다. 보고서 경로/bot/skip-ci 필터 및 자체 보고서 commit 무시로 루프를 방지한다.
- 네트워크·검사·문서 생성은 지수 지연 재시도한다. 실패 후보 상태를 버리고 마지막 정상 상태에서 재시도한다. 문서 생성 중 실패는 전체 생성 세트를 복원한다. 같은 소스/원격/슬롯 입력은 tick을 넘어 검사 시도 6회 상한을 보존한다.

## 실행 간 상태와 비용 통제

로컬/상시 VM에서는 `.control/operations-checkpoint.json`과 검증된 backup을 사용한다. GitHub의 일회성 runner에서는 같은 원본·허용 branch·정해진 workflow의 완료 run이 업로드한 checkpoint artifact만 복원한다. fork·PR·다른 workflow·진행 중 run·다른 branch를 거부한다. source signature가 바뀌면 캐시 대신 전체 검사한다. SHA256은 전송 손상 검출이며 인증을 대신하지 않으므로 API provenance도 확인한다.

checkpoint에는 파일 캐시·슬롯·입력별 실패 횟수·원인/복구 audit를 보존한다. report-only commit 때문에 새 검사를 반복하지 않는다. 재실행 attempt마다 고유 artifact 이름을 사용한다. 무변경 결과의 report bundle을 만들지 않는다. checkpoint와 임시 bundle 보존기간은 2일로 제한했다. 항상 새 checkpoint를 만드는 5분 주기 기준 저장량은 실제 압축 크기 × 최대 약 576개로 산정하고 계정의 다른 artifact와 합산해야 한다.

**2일 artifact는 영구 저장소가 아니다.** 오래 중단해 checkpoint가 만료되면 게시된 Git state에서 전체 bootstrap하며, 만료된 미게시 관측·실패 이력은 복원할 수 없다. Git에 승인 게시된 state/history는 기존처럼 보존된다. 모든 무변경 관측까지 영구 보존하려면 외부 지속 디스크/객체 저장소 또는 더 긴 retention과 저장 비용 승인이 필요하다. 이 한계를 숨기고 상시 운영 연결 완료로 표시하지 않는다.

## Node.js 20 경고

기존 실제 Actions 48717109511의 inspect check-run 149754246148 주석에서 checkout v4·upload-artifact v4가 node20을 선언해 node24로 강제 실행된다는 경고를 확인했다. 앱의 Node 버전 설정만 바꾸는 것으로 이 경고는 해결되지 않는다.

공식 tag가 가리키는 commit의 action.yml을 API로 읽어 `runs.using=node24`를 확인한 뒤 다음 SHA로 고정했다. 런타임 경고를 숨기는 환경변수는 사용하지 않는다.

| 액션 | 고정 버전 | commit |
| --- | --- | --- |
| actions/checkout | v6 | d23441a48e516b6c34aea4fa41551a30e30af803 |
| actions/upload-artifact | v6 | b7c566a772e6b6bfb58ed0dc250532a479d7789f |
| actions/download-artifact | v7 | 37930b1c2abaa49bbe596cd826c3c89aef350131 |

[checkout action.yml](https://github.com/actions/checkout/blob/d23441a48e516b6c34aea4fa41551a30e30af803/action.yml), [upload action.yml](https://github.com/actions/upload-artifact/blob/b7c566a772e6b6bfb58ed0dc250532a479d7789f/action.yml), [download action.yml](https://github.com/actions/download-artifact/blob/37930b1c2abaa49bbe596cd826c3c89aef350131/action.yml). 원격 새 run의 annotations까지 확인한 뒤 원격 경고 제거를 확정한다.

## 검증 증빙

기존 83개 테스트 파일을 변경하지 않고 신규 15개를 추가해 **98개 모두 통과**했다. 기존 테스트에서 발견한 시각 파일명 충돌도 고정 시계 회귀 테스트로 재현·보정했다. 실제 원격 10개 full과 후속 SHA poll에서 결과가 같을 때 생성 문서 바이트가 그대로임을 확인했다. actionlint는 본 workflow·외부 controller 예제 모두 종료 코드 0이다. [기존 실제 팀원 분석](TEAM_INSPECTION.md)은 팀원 기능의 정적 검토 근거이며, fixture 성공을 실제 팀원 빌드 성공으로 표시하지 않는다. 원본·보호 SHA·로컬/Actions 검증 상태는 `evidence/operations-verification.json`에 기록한다.

실측 checkpoint ZIP 약 33,037 bytes, 같은 크기 576개(2일) 약 18.1 MiB다. 실제 크기 증가와 다른 artifact를 합산해야 한다. 전체 실패 로그·재시도·로컬/원격 검증 단계는 [증빙](evidence/operations-verification.json)에 기록한다.

## 원본 Actions 실제 확인

[전체 검사 run 48719425329](https://github.com/parksunsu0113/MyStyle/actions/runs/48719425329)은 `e969193`에서 98개 테스트와 10개 branch full 검사를 통과했다. 결과 artifact와 checkpoint를 별도 내려받아 확인했으며 실제 inspect annotations에서 Node.js 20 경고가 **없음**을 검증했다. 신규 팀원 오류로 추가된 항목은 없고 기존 AI 검토 후보 5건을 유지한다. 자동 게시 job은 skipped, 외부 controller·상시 Push 설정은 비활성이다. 원격 main·8개 팀원 SHA 불변을 재확인했다. 최종 문서 반영 후 auto 수동 dispatch로 checkpoint 복원과 무변경 억제를 추가 확인한다.
