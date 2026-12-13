# 박경은 인계 작업 기록

2026-12-11 KST부터 저장소 소유자(박경은, GitHub `parksunsu0113`)가 장경준선배의 MyStyle 자동화를 인계받아 진행한다. 실제 검증한 것만 완료로 표시한다.

## 범위

- 쓰기·push: `parksunsu0113/MyStyle`의 `박경은` 브랜치만. 일반 push만 사용한다.
- 금지: main·다른 팀원 브랜치(`장경준선배` 포함) 수정, PR, merge, 강제 push, 유료 서비스, 인증정보 노출.
- `장경준선배`는 다른 팀원 브랜치와 같이 Git 객체로만 읽는 검사 대상이다.

## 진행 현황

| # | 작업 | 상태 | 근거 |
| --- | --- | --- | --- |
| 1 | 기존 코드·문서 파악 | 완료 | 압축본 = 원격 `장경준선배` 8240d6f와 동일 확인. 원본 105·Controller 17 테스트 로컬 통과 |
| - | `박경은` 브랜치 인계 | 완료 | 206709f → 8240d6f fast-forward push. main·장경준선배 SHA 불변 확인 |
| - | 작업 브랜치 상수 재지정 | 완료 | 아래 '인계 변경' 참조. 테스트 111개 통과 |
| 2 | 5분 자동 실행 원인 확인·해결 | 진행 중 | 새 시계 저장소 연결·수동 연쇄 실행 확인. **schedule 이벤트 자체는 아직 미확인** |
| 3 | 09시·18시 전체 검사 확인 | 진행 전 | 예약 이벤트 자체가 발생하지 않아 미검증 |
| 4 | GitHub App/Secret 인증 | 완료(디스패치 범위) | 소유자가 MyStyle 단일 저장소·Actions:write fine-grained 토큰을 Clock Secret `MYSTYLE_DISPATCH_TOKEN`에 직접 등록. 값은 채팅·파일에 없음 |
| 5 | 감지→검사→대시보드 갱신 연결 | 완료(수동 tick 기준) | 시계→검사→`박경은` 자동 커밋 a7d12ea, 재실행 무변경 억제 확인. 5분 자동 발생은 #2에 종속 |
| 6 | 재시도·복구·알림 검증 | 진행 전 | |
| 7 | 검사 기능 개선 | 진행 전 | |
| 8 | 회귀 테스트 | 진행 중 | BranchHandoverTests 9개 추가 (총 114) |

## 인계 변경 (2026-12-11)

- `scripts/control.py` `BRANCH`, `scripts/config.json` `branch` → `박경은`.
- `.github/workflows/control-center.yml`, `controller-publish.yml`의 push 트리거·ref·조건 → `박경은`. main 참조 없음.
- `scripts/controller_policy.py`: 소스 저장소·브랜치를 `control`의 상수에서 읽도록 변경(하드코딩 제거). 기존 jgj1020 Controller의 `control.json`은 아직 `장경준선배`를 가리키므로 게시 gate는 계속 닫혀 있다(fail closed, 의도한 동작).
- 팀원 브랜치 목록은 `main`과 작업 브랜치를 뺀 나머지로 계산되므로 `장경준선배`가 자동으로 읽기 전용 검사 대상이 되고 `박경은`은 제외된다.
- 테스트: 기존 105개 유지(삭제 없음). `test_control.py`의 guard 거부 목록에 `장경준선배` 추가. `tests/test_v2.py`에 `BranchHandoverTests` 6개 추가.

검증 명령과 결과:

```text
python3 -m unittest discover -s tests   → Ran 111 tests, OK
python3 scripts/control.py guard         → branch 박경은, rc=0
python3 scripts/control.py verify        → 111 OK, 문서·SVG·통계·링크 검증 통과, rc=0
python3 scripts/control.py inspect       → 실제 원격 읽기 검사 rc=0. 팀원 8개(장경준선배 포함) 검사, 박경은 제외
```

GitHub Actions 실제 확인: 커밋 43f9f7d push로 [run 48788167516](https://github.com/parksunsu0113/MyStyle/actions/runs/48788167516)이 `박경은`에서 실행됐고 성공했다. 범위 검사, fixture 테스트, 원격 SHA 조회·검사 단계가 모두 통과했다. 게시 job 2개는 설계대로 skipped(자동 게시 OFF). push 후 main=206709f, 장경준선배=8240d6f 불변 확인.

## 확인된 사실 (5분 실행)

- 원본 `control-center.yml`의 `schedule`은 기본 브랜치(main)에 workflow가 없어 GitHub 규칙상 발생하지 않는다. main 수정은 금지이므로 이 경로는 쓰지 않는다.
- 이전 Controller `jgj1020/MyStyle-Controller`의 `history` 마지막 기록은 2026-12-11T10:50Z(19:50 KST). Watchdog(`17,47 * * * *`)도 이후 기록이 없어 그 저장소에서 schedule 이벤트가 발생하지 않는 것으로 판단한다. 해당 저장소의 Actions 실행 목록은 이 세션에서 API 접근이 안 되어 직접 확인하지 못했다(미검증).
- 이 Controller는 이전 작업자 계정 소유라 이번 인계 범위에서 수정할 수 없다.

## 시계 저장소 (2026-12-11)

이전 Controller는 이전 작업자 계정 소유이고 schedule이 발생하지 않아, 소유자 계정에 공개 저장소 [parksunsu0113/MyStyle-Clock](https://github.com/parksunsu0113/MyStyle-Clock)을 새로 만들었다. 이 저장소의 역할은 시계 하나뿐이다.

- `.github/workflows/clock.yml`: cron `*/5 * * * *` + 수동 실행. MyStyle `control-center.yml`을 `--ref 박경은 -f scan_mode=auto`로 요청한다. 3회 재시도, 실패 시 error annotation. Secret이 없으면 경고만 남기고 건너뛴다. 중지: 변수 `MYSTYLE_CLOCK_ENABLED=false`.
- 09·18시 전체 검사 전환은 MyStyle `operations.py`가 KST 슬롯을 보고 수행한다(시계는 항상 auto).
- 공개 저장소·기본 runner만 사용, artifact·cache 없음 → 실행 비용 없음.

실제 확인:

| 시각 (UTC) | 확인 내용 | 결과 |
| --- | --- | --- |
| 13:17 | clock.yml push, actionlint rc=0 | 완료 |
| 13:18 | 수동 tick [48790656675](https://github.com/parksunsu0113/MyStyle-Clock/actions/runs/48790656675), Secret 없음 → 경고 후 건너뜀 | 설계대로 |
| 13:34 | Secret 등록 후 수동 tick [48793309483](https://github.com/parksunsu0113/MyStyle-Clock/actions/runs/48793309483) → MyStyle [48793329849](https://github.com/parksunsu0113/MyStyle/actions/runs/48793329849) `박경은` workflow_dispatch 검사 성공(23초), 게시 job skipped | 연쇄 동작 확인 |
| 13:35 | push 후 18분간 schedule 이벤트 0건 | **미확인 — 관찰 중** |

## 다음에 고칠 점 (발견)

- 디스패치 실행은 checkpoint artifact가 꺼져 있어(`MYSTYLE_ALLOW_TEMP_ARTIFACTS` 미설정) 실행 간 기억이 없다. 커밋된 `state.json`만 기준이 되므로 팀원 push 뒤 매 tick이 같은 변경을 다시 검사하고, 결과는 게시되지 않아 대시보드가 갱신되지 않는다 → 작업 5에서 `박경은` 자동 게시와 함께 해결 필요.
- `control-center.yml` 실행 요약 문구가 "5분 dispatch 미구성·schedule 차단" 상태로 남아 있다 → 실제 상태로 수정 필요.

## 자동 반영 연결 (2026-12-11 23:04 KST)

- `controller_policy.py` 중지 스위치 위치를 `parksunsu0113/MyStyle-Clock` `control.json`(main)으로 변경, `GH_TOKEN`이 있으면 인증 조회(공유 runner 익명 한도 회피). `config.json` `remote_publish_enabled=true`, gate 필수 유지.
- 시계는 `control.json`의 publish 허용 시 `controller_mode=true, expected_sha=<박경은 현재 head>, publish_results=true`로 요청한다.
- 소유자가 MyStyle 저장소 변수 `MYSTYLE_OWNER_POLICY_CONFIRMED=true`를 직접 설정했다(세션 프록시는 변수 API 거부). 첫 값에 줄바꿈이 붙어 조건이 불충족됐고, 새 `controller-gate-check` job이 이를 실패로 드러냈다(run 48797489476). 소유자가 값을 다시 입력했다.

| 확인 | 근거 | 결과 |
| --- | --- | --- |
| 게시 모드 실행 | [48798105918](https://github.com/parksunsu0113/MyStyle/actions/runs/48798105918) | gate·정확 SHA·테스트 114·검사·게시 성공 |
| 자동 커밋 | `a7d12ea` (MyStyle Automation, `[skip ci]`) | README·SVG·docs·evidence만 변경, 코드 변경 없음 |
| 무변경 억제 | [48798280502](https://github.com/parksunsu0113/MyStyle/actions/runs/48798280502) | `no-change`, `remote_write=false`, 새 커밋 없음 |
| 다른 브랜치 | ls-remote | main 206709f, 장경준선배 8240d6f, 팀원 SHA 불변 |

## 대시보드 개편

- 상단: 한 문장 상태 배너 + 팀원 브랜치 상태 막대, 핵심 카드 3개(확인할 문제·검사한 브랜치·오늘 검사), 팀원별 상태표(🔴🟡🟢⚪🔵), 쉬운 말 문제 목록, 7일 그래프, 자동화 상태.
- 이전 운영 표·활동 로그·커밋·보고서 링크는 README 하단 "운영 기록 자세히 보기" 접기 안에 그대로 보존.
- SVG 파일명 8종×라이트/다크(16개)와 `svg/picture/table/assets/controller_label` 함수 보존. 새 함수 `simple_assets`, `simple_readme`, `team_view`, `automation_view`.
- GitHub `박경은` README 실제 렌더링을 브라우저로 확인. 카드 폭은 비율(32%)로 지정해 좁은 화면에서도 한 줄 3개.

## 남은 일·발견

- **5분 schedule 미발생**: 시계 push(13:17Z) 이후 50분 가까이 schedule 이벤트 0건. 수동 실행은 매번 성공. 원인 조사 필요.
- **증빙 용량**: 게시 1회에 `docs/evidence/history/states/*.json` 약 4만 줄이 추가됐다. 5분 주기에서 결과가 자주 바뀌면 저장소가 빠르게 커질 수 있다 → 보존 정책 개선 필요(작업 7).
- 디스패치 토큰 만료 시 시계가 error로 실패한다(재발급 필요). 알림 수신 경로(작업 6)는 미검증.

## 5분 예약 실행 원인 조사 (2026-12-12)

| 확인 | 결과 |
| --- | --- |
| 공식 조건 (기본 브랜치·활성·공개·최소 5분·cron 문법) | 모두 충족 |
| 커밋 작성자 연결 | 두 커밋 모두 `parksunsu0113` 계정에 연결됨 |
| 2026-12-11 13:17Z ~ 12-12 06:36Z (약 17시간, 예정 약 200회) | schedule 0회 |
| 2026-12-12 06:36:12Z | **첫 schedule 실행** (`clock.yml`, actor `parksunsu0113`) → MyStyle 디스패치 06:36:22Z 성공 |
| 06:36Z ~ 06:57Z | 이후 추가 실행 0회 (5분 슬롯 4회 누락). 시험용 `schedule-probe.yml`(10분, 06:37Z push)도 0회 |
| GitHub 장애 | 12월 2·4·7일 Actions 장애는 있었으나 11~12일 해당 없음 |

판단:
- 설정 오류가 아니다. 예약 등록은 되어 있고(1회 실제 발생, 연쇄 동작 확인) GitHub가 이 저장소의 예약을 거의 실행하지 않는다(약 0.4%).
- AI 도구로 push해서 등록이 안 된다는 가설은 약해졌다(내가 push한 clock.yml이 실제로 1회 실행됨).
- GitHub 문서는 부하가 높을 때 예약 실행이 지연·누락될 수 있다고만 하고, 새 저장소·계정에 대한 언급은 없다. 2026년 커뮤니티에 같은 증상(새 저장소에서 schedule 0회, 수동 실행 정상) 보고가 있으나 GitHub 공식 답변·해결은 없다. **근본 원인은 GitHub 내부라 확인 불가(미검증).**
- 결론: GitHub schedule만으로는 5분 주기를 보장할 수 없다. 보완 방법이 필요하다.

## 릴레이 시계 적용 (2026-12-12 21:10~21:30 KST)

- `MyStyle-Clock/.github/workflows/clock.yml`: 매 tick 끝에 자신을 `relay=true`로 다시 요청하고, 다음 실행은 environment `relay-wait`(Wait timer 5분, main만 허용, 소유자가 설정)에서 대기 후 시작. schedule·수동 실행은 재시작용. concurrency로 한 줄만 유지. `control.json` `enabled=false`로 중지.
- 1차 시도(21:10): Wait timer가 저장되지 않은 상태여서 약 20초 간격으로 실행 → 2분 만에 중지 스위치로 정지. 시계 6회·MyStyle 검사 5회 실행, 마지막 게시 시도는 중지 스위치가 거부(의도된 fail-closed). `박경은` 새 커밋 없음, main·팀원 SHA 불변, 공개 저장소라 비용 없음.
- 재발 방지: 릴레이 실행이 요청 후 240초 안에 도달하면 다음 tick을 예약하지 않고 error로 실패 처리(폭주 방지). 시계 저장소 테스트 8개 추가·통과.
- 소유자가 Wait timer 5분 저장 후 단발 시험: 21:16:45 요청 → 21:21:50 시작(5분 5초 대기) 확인.
- 2차 시작(21:22:35): MyStyle 검사 21:22:42, 21:28:04 성공(간격 5분 22초), 3번째 tick 대기 중. 결과 변화가 없어 `박경은` 새 커밋 없음(기대 동작).

미검증: 30분 이상 연속 유지, 팀원 실제 push 후 5분 내 감지·반영, 09:00·18:00 KST 전체 검사 전환(다음 기회 12-13 09:00). 대시보드의 "5분 자동 확인"은 연속 유지 확인 전까지 "확인 중"으로 둔다.

## 2026-12-13 확인 결과와 UI 재구성

릴레이 연속 운영 (실측):
- 2026-12-12 21:22 ~ 12-13 17:12 KST: 시계 224회, 간격 평균 5분 20초·최대 5분 32초, 실패 0 (1회는 겹친 schedule 실행이 concurrency로 취소된 것), MyStyle 검사 222회 모두 성공.

팀원 실제 push → 자동 감지·반영 (실측, 작업 5 검증):
- `장경준선배` fd76dfd push 22:59:28 KST → `박경은` 자동 반영 9ca3d0c 23:00:26 (58초).
- `조예지` 81d8fc9 push 23:17:03 KST → 자동 반영 81cb83d 23:21:35 (4분 32초).

미검증:
- 09:00 KST 전체 검사 전환: 12-13 09:02 실행(49043457961)은 no-change로 끝났지만 전체 검사로 돌았는지 출력에 드러나지 않음. no-change 결과는 커밋되지 않아 정시 슬롯 완료 기록이 저장되지 않을 수 있음 → 조사 필요(작업 3·7).

UI: `장경준선배` fd76dfd의 새 레이아웃(헤더·읽기 전용 안내·2×2 핵심 카드·팀원 현황·우선 확인 문제·충돌 후보·상세 접기)을 사용자 요청으로 `박경은`에 반영. 변경점: 자동화 상태를 MyStyle-Clock 릴레이 기록(`state.clock`)으로 표시, 팀원 표 줄바꿈 방지(`nowrap`) 유지. 잠금 함수(svg·picture·table·assets·controller_label) 동일 확인. 테스트 115개 통과.

## 정시 전체 검사 기록 버그 수정 (2026-12-13 17:30 KST)

원인 (확인):
- `operations.tick`은 정시 슬롯(09·18 KST) 완료를 `.control/operations-checkpoint.json`(runner 임시 파일)에만 기록했다. GitHub runner는 실행마다 새로 만들어지므로 기록이 사라진다.
- `docs/evidence/schedule.json`은 게시 허용 목록에 있지만 현재 경로에서 아무도 쓰지 않았다(구 `scheduled_run.py`만 씀).
- 그래서 매 5분 실행이 빈 기록에서 시작해 "가장 최근 정시 슬롯이 미완료"로 판단 → **모든 실행이 전체 검사**였다. 증분 검사는 한 번도 동작하지 않았고, 슬롯별 재시도 한도도 매번 초기화됐다.
- 증거: 원장 `operations_audit`의 모든 검사가 mode=full, 같은 슬롯 `2026-12-12T18`이 23:00·23:16·23:21 세 번 처리됨.

수정:
- `operations.persist_schedule`: 정시 슬롯 완료 시 `docs/evidence/schedule.json`에 기록(최근 28개 슬롯만 유지).
- `controller_publish`: 결과는 같아도 정시 슬롯을 완료했으면 대시보드를 다시 그리고 게시(하루 2회). 출력에 mode·slots·checked 추가.
- `publisher.schedule_advanced`: 번들의 완료 슬롯이 브랜치 기록보다 새로울 때만 결과 무변경 게시 허용(같거나 오래된 슬롯은 no-change).
- 대시보드 상세 표에 "정시 전체 검사 (09·18시)" 행 추가.
- 기존 테스트 유지(`test_0900_and_1800_slots_force_full_and_deduplicate`의 report_changed=False 의미 보존). 회귀 테스트 5개 추가, 전체 121개 통과.

배포 후 확인할 것: 첫 실행은 검사 코드가 바뀌어 전체 검사·게시(정상), 이후 실행은 mode가 full이 아니어야 함, 18:00 KST 슬롯에서 schedule.json 커밋과 "12/13 18시 완료" 표시.

### 수정 후 실제 확인 (2026-12-13)

| 시각 (KST) | 실행 결과 |
| --- | --- |
| 17:23 | 수정 후 첫 실행: mode=full, slots=[09시], published `cf0d998` (검사 코드 변경에 따른 정상 전체 검사) |
| 17:28 | mode=poll-only, checked=[] — 전체 검사 반복 없음 |
| 17:55 | poll-only, no-change |
| **18:01** | **mode=full, slots=[2026-12-13T18], published `9b0d51a`** (정시 전체 검사 1회) |
| 18:06 | poll-only, no-change — 18시 슬롯 반복 없음 |

`schedule.json` last_success_slot=2026-12-13T18, README "정시 전체 검사 (09·18시) | 12/13 18시 완료". main·장경준선배 SHA 불변. → 작업 3(09·18시 전체 검사) 검증 완료.
