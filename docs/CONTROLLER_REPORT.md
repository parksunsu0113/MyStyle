# GitHub Controller 무인 운영 — 실제 검증 원장

2026-12-11 KST. 사용자가 별도 공개 GitHub Controller 생성, 5분 감지, 증분/정시 전체 검사, 관리 문서 자동 게시, 영구 이력·알림·중지 검증을 요청했다. 미검증은 완료로 표시하지 않는다.

## 권한과 현재 차단점

[jgj1020/MyStyle-Controller](https://github.com/jgj1020/MyStyle-Controller)는 이번 요청으로 생성했다. jgj1020은 Controller admin이며 원본 MyStyle에는 push=true, admin=false다. 원본 Actions 정책 API 두 개는 HTTP 403으로 거절됐다. 원본 저장소 변수 조회 결과는 빈 목록이다. 원본 소유자의 확인과 Secret 등록 여부를 사용자에게 요청했으며 아직 확인되지 않았다.

PC 로그인에 쓰는 광범위한 OAuth token을 Secret으로 복사하지 않는다. 외부 협업자 fine-grained PAT의 제약 때문에 소유자 발급 인증 또는 MyStyle에만 설치한 GitHub App을 권장한다. App ID와 private key는 각각 `MYSTYLE_APP_ID`, `MYSTYLE_APP_PRIVATE_KEY` Secret으로 등록하면 Node24 공식 액션이 실행마다 단기 token을 발급한다. App 설치·Secret 등록·소유자 확인은 임의로 대신하지 않았다.

상시 게시에 필요한 확인은 다음과 같다.

1. 소유자가 원본 장경준선배 관리 문서의 자동 게시와 Actions contents:write를 허용했는지 확인.
2. 소유자가 원본 repo variable `MYSTYLE_OWNER_POLICY_CONFIRMED=true`를 설정. 이 job gate를 Controller 측 token으로 우회하지 않는다.
3. Controller에 MyStyle Actions:write·Metadata:read 인증을 Secret으로 연결. 직접 token은 `MYSTYLE_DISPATCH_TOKEN`; App 방식은 위 두 Secret. App/token의 원본 Contents:write는 필요하지 않다.
4. 확인 후에만 원본 `remote_publish_enabled=true`, Controller `control.json`의 publish_enabled/owner_policy_confirmed 및 repository variable `MYSTYLE_PUBLISH_ENABLED=true`를 함께 활성화. 현재는 모두 비활성/미설정이다.
5. 실제 Controller scheduled event → 원본 전용 workflow → 관리 문서 commit → protected SHA 비교를 통과해야 자동 게시 완료로 변경.

## 비용 방지

Controller는 공개 저장소·고정 `ubuntu-latest`만 사용한다. job 할당 전 공개 여부를 확인하고 런타임에도 원본/Controller public을 검증한다. 유료/large runner, artifact/cache 업로드, 유료 외부 서비스는 사용하지 않는다. 이력은 Controller `history` branch의 Git 객체다. 원본의 임시 artifact 경로도 `MYSTYLE_ALLOW_TEMP_ARTIFACTS=true`일 때만 허용하고 기본은 OFF이며, 현재 해당 변수는 없다. 새 자동 게시 전용 workflow는 artifact 단계 자체가 없다.

[GitHub 공식 과금](https://docs.github.com/en/billing/concepts/product-billing/github-actions): 공개 표준 runner는 무료이고 artifact 저장은 별도다. 계정의 기존 사용료·다른 저장소의 비용을 없앤다는 의미가 아니다. 저장소/플랫폼 사용 제한, GitHub 장애·공개 저장소 장기 비활동 schedule 비활성화 한계는 남는다.

## 운영과 보존

- Controller default/code branch는 `controller`, 영구 상태는 `history`. 원본 main 및 팀원 branch는 생성·수정·push하지 않는다.
- Clock의 `1-59/5 * * * *`는 5분 간격 원격 SHA 조회를 설정한다. 실제 schedule 이벤트 발행은 아직 미검증이다. 신규/변경 branch만 증분 검사하고 KST 09/18 슬롯에는 강제 전체 정적 검사한다. 누락은 다음 tick에서 현재 코드로 복구하며 과거에 실행했다고 표시하지 않는다.
- 원본 scripts/tests/.github tree hash를 고정해 검토되지 않은 자동화 소스는 실행 전에 차단한다. 팀원은 Git 객체로만 읽고 빌드·설치·실행하지 않는다.
- SHA 변경 없는 poll은 문서 및 Controller history commit을 만들지 않는다. 실제 검사·실패·복구·게시 결과는 hash chain으로 잇는 불변 JSON 사건과 checkpoint로 기록한다.
- checkpoint는 매 runner가 Controller Git에서 복원한다. 임시 artifact 만료에 의존하지 않는다. Git checkpoint도 없거나 손상된 경우 실패를 기록하고, 원본의 게시된 state를 기준으로 전체 검사하는 복구 경로를 사용한다. Git 저장소 삭제·관리자 강제 이력 파괴는 이 애플리케이션이 복원할 수 없다.
- 원본 게시 전용 workflow는 원본의 native GITHUB_TOKEN만 사용한다. 외부 인증은 dispatch 권한만 가진다. 원본 URL·대상 branch·expected SHA·관리 파일 allowlist·원격 동시 변경을 확인하며 force/rebase/merge는 하지 않는다.
- 원본 publisher는 Controller의 공개 stop policy를 게시 직전과 push 재시도 직전에 재확인한다. stop policy 조회 실패·scope 불일치·소유자 확인 누락은 fail closed다.

## 실패 감지·알림·중지

Controller 실패는 `history`에 원인·run URL을 기록하고 GitHub Actions error annotation/실패 상태로 알린다. 별도 Watchdog는 Controller 실패·취소·timeout 및 25분 이상 관측 지연을 검사하고 alert key로 중복을 억제한다. 복구도 별도 사건으로 기록한다. 같은 GitHub 플랫폼 전체 장애는 이 내부 Watchdog만으로 완전히 탐지할 수 없다.

Controller 구독은 subscribed=true로 설정했다. GitHub 개인 Actions 이메일/웹 수신 설정은 별도이며 수신 확인 전에는 완료가 아니다. 선택한 Slack/Discord webhook은 `MYSTYLE_ALERT_WEBHOOK` Secret에 연결할 수 있다. HTTP ACK와 사람의 실제 수신은 구분한다. 현재 webhook은 제공되지 않았다.

중지 스위치: `MYSTYLE_CONTROLLER_ENABLED=false`는 다음 job을 할당하지 않는다. `control.json.enabled=false`는 진행 중 안전 경계에서 중지한다. `MYSTYLE_PUBLISH_ENABLED=false` 또는 `control.json.publish_enabled=false`는 게시만 중지한다. 실행 중 run 취소도 가능하다. 원본 자체의 publish gate와 소유자 변수는 별도다.

## 검증 상태

| 검사 | 현재 상태 |
| --- | --- |
| 기존 원본 98개 보존 + 신규 7개 | 로컬 및 원본 Actions 105개 통과 |
| Controller 회귀 | 로컬 및 Controller Actions 17개 통과 |
| 공개 표준 runner·무 artifact 구성 | 구현 및 actionlint 검증 |
| 실제 scheduled event | 미검증 — Controller 배포 후 관찰 |
| 실제 원격 전체/증분 검사 | cloud 전체 검사 및 증분/무변경 경로 로그 확인. 최종 10개 branch 캐시 없는 재검사 완료 |
| Git 영구 checkpoint 복원 | 실제 새 runner 복원 및 pointer 손실 probe 성공 |
| 중지 스위치 실제 실행 | job skipped, runner·history 변경 없음 확인 |
| 실패 감지·알림 발생 | 실제 probe와 Watchdog 감지 성공 |
| 이메일/웹/웹훅 실제 수신 | GitHub 웹 알림함 수신 확인. 이메일·외부 webhook 미검증 |
| 원본 상시 자동 게시 | 차단 — 소유자 확인·Secret·원본 gate 미설정 |
| 실제 09시·18시 시각의 정밀 검사 | 미검증 — 슬롯 계산/복구는 회귀로 검증 |

결과 JSON·run URL·branch SHA는 `evidence/controller-verification.json`에 동기화한다. 미검증 행은 증빙이 생긴 뒤에만 완료 처리한다.

## 첫 실제 검증

- 원본 [당시 104개 Actions 통과](https://github.com/parksunsu0113/MyStyle/actions/runs/48724684693), artifact 0개.
- Controller [첫 읽기 실행](https://github.com/jgj1020/MyStyle-Controller/actions/runs/48724723586) 성공: 당시 원본 104개·Controller 16개, 전체 branch 검사와 Git history 기록.
- [중지 시험](https://github.com/jgj1020/MyStyle-Controller/actions/runs/48724846192)은 job/runner가 skipped였고 history SHA가 그대로였다. 스위치는 true로 복원했다.
- [명시적 실패 probe](https://github.com/jgj1020/MyStyle-Controller/actions/runs/48724897015)와 [독립 Watchdog](https://github.com/jgj1020/MyStyle-Controller/actions/runs/48724943258)의 실패 감지 및 GitHub 웹 알림함 ci_activity 도착을 API로 확인했다. 이메일/외부 webhook 수신은 미검증이다. 이 probe는 팀원 코드 오류가 아니다.
- 신규 게시 전용 파일 직접 dispatch는 default main에 없어 HTTP 404였다. main을 변경하지 않고 기존 등록된 control-center workflow의 controller_mode가 로컬 재사용 workflow를 호출하게 구성했다. 원본 소유자 variable/config/stop gate는 그대로 유지한다.

## 최종 상태 — 전체 무인 운영 완료 아님

원본의 기존 98개 파일/테스트를 변경하지 않고 신규 7개를 더한 105개가 로컬 및 원본 Actions에서 통과했다. Controller는 17개가 로컬 및 Actions에서 통과했다. 검사 정책 fingerprint와 게시 ON/OFF도 실제 결과 비교에 포함하며, 동일 정책·동일 진단의 반복 관측은 커밋하지 않는다. 이는 향후 owner 승인 후 실제 OFF→ON 설정 변경을 보고서에 자동 반영할 수 있게 한다. 현재 설정은 OFF다.

| 기능 | 실측 결과 |
| --- | --- |
| 공개 cloud worker·전체 정적 검사 | 성공. main·팀원 원격 쓰기 없음 |
| 임시 checkpoint 손실 후 Git 불변 snapshot 복원 | [실제 probe 성공](https://github.com/jgj1020/MyStyle-Controller/actions/runs/48759539599) |
| history 보호 후 정상 FF 기록 | [전체 검사 성공](https://github.com/jgj1020/MyStyle-Controller/actions/runs/48760862834). No force/no deletion/linear/admin 적용 |
| 무변경 재실행 | [실제 child](https://github.com/jgj1020/MyStyle-Controller/actions/runs/48759253778)에서 Git 복원·no-change·history commit=false |
| 전역 중지 | [실제 run](https://github.com/jgj1020/MyStyle-Controller/actions/runs/48724846192) skipped, runner/이력 변경 없음. 스위치 복원됨 |
| 실패 감지·GitHub 웹 알림 | probe·Watchdog 실패 및 ci_activity 알림함 도착 확인 |
| 실제 5분 schedule | **미검증**. 조회 시점까지 repo 전체 event=schedule 0개 |
| 정각 09시·18시 실행 | **미검증**. 18시 누락 슬롯은 18:55 push 실행에서 늦게 전체 검사하여 복구했음 |
| 원본 자동 게시 | **미검증/차단**. [원본 gate 시험](https://github.com/parksunsu0113/MyStyle/actions/runs/48758718387) 전체 job skipped |
| Source 인수 시험용 write | 수행하지 않음. owner/Secret gate를 우회하지 않음 |
| 이메일·외부 webhook 수신 | 미검증. GitHub 웹 알림과 구분 |

Clock은 `.github/workflows/clock.yml`에서 UTC `1-59/5 * * * *`와 `0 0,9 * * *`를 사용하고 native GITHUB_TOKEN Actions:write로 고정 worker를 호출한다. default branch=controller, public, non-fork, actor=jgj1020, workflow active, Actions enabled/all, cron actionlint 0을 확인했다. push/manual Clock→worker는 성공했지만 예약 이벤트가 생성된 증거는 없다. enable API, 기본 branch 재등록, 혼잡 분 회피 및 별도 Clock 분리 후에도 조회 결과 0이었다. 더 이상 수동 성공을 예약 성공으로 표시하지 않는다.

GitHub 내부 예약 등록/발행의 정확한 원인은 이 API로 확정할 수 없다. [공식 문제 해결 문서](https://docs.github.com/en/actions/how-tos/troubleshoot-workflows)는 지연·누락 가능성을 설명한다. [현재 유사 사례](https://github.com/orgs/community/discussions/215211)도 있으나 우리 저장소 원인 확정 근거로 삼지는 않는다. 필요 시 repo명·Clock workflow ID·default branch·active 상태·0 schedule API 증빙을 가지고 GitHub에 확인해야 한다. Issue/PR/Discussion/지원 메시지는 임의로 생성하지 않았다. GitHub 외부 clock/service도 추가 생성하지 않았다.

현재 `MYSTYLE_CONTROLLER_ENABLED=true`, `MYSTYLE_PUBLISH_ENABLED=false`, policy publish_enabled/owner_policy_confirmed=false, 원본 remote_publish_enabled=false다. Controller Secret 목록은 비어 있고 원본 owner 확인 variable도 없다. 원본 정책 조회는 HTTP 403이다. 이 상태에서 전체 자동화나 자동 게시를 완료 처리할 수 없다. owner 확인·Secret 연결을 받은 뒤 gate를 함께 활성화하고 실제 문서 commit/파일 allowlist/SHA/무변경 억제를 재검증해야 한다.

원본 main·8개 팀원 SHA 불변과 기존 원본 이력을 확인했다. 정확한 조회 시각·run·0 artifact/cache·Git chain·원본/Controller SHA는 [검증 JSON](evidence/controller-verification.json)을 따른다. Controller `health=healthy`는 마지막 worker 성공을 뜻하며 schedule/자동 게시 완료를 뜻하지 않는다.

## 최종 원격 인수 확인 (2026-12-11T19:52:55+09:00)

- [원본 105개 테스트](https://github.com/parksunsu0113/MyStyle/actions/runs/48767052202) 및 [Controller 17개 테스트](https://github.com/jgj1020/MyStyle-Controller/actions/runs/48767342202) 성공. 기존 98개 테스트 파일 변경 없음.
- Git 사건 chain 8개를 검증했고 checkpoint를 읽었다. main·팀원 8개 SHA 불변, 신규 artifact 0, Controller cache 0.
- 실제 schedule 0건, owner 정책 HTTP403, Secret 0개로 전체 무인 운영은 대기 상태다.
- 소유자 조치: 원본 Actions 정책과 contents:write 허용 확인 → 원본 `MYSTYLE_OWNER_POLICY_CONFIRMED=true` 설정 → Controller에 최소 권한 App Secret 또는 dispatch token Secret 등록. 이후 승인 범위 내 게시 gate와 검토 tree를 갱신하고 실제 자동 commit 및 무변경 재실행을 검증한다. Secret 값은 채팅으로 보내지 않는다.
- 예약 조치: 활성 Clock의 API 증빙으로 GitHub 예약 이벤트 미발행 원인을 확인한다. 지연은 다음 tick의 슬롯 복구로 보완하되 정각 실행을 보장하지 않는다. GitHub schedule과 Watchdog가 함께 멈추면 내부 감시만으로 알릴 수 없다. 유료 외부 서비스는 만들지 않았다.
