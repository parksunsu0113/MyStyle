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
| 5 | 감지→검사→대시보드 갱신 연결 | 진행 전 | 자동 게시 OFF 유지 |
| 6 | 재시도·복구·알림 검증 | 진행 전 | |
| 7 | 검사 기능 개선 | 진행 전 | |
| 8 | 회귀 테스트 | 진행 중 | BranchHandoverTests 6개 추가 |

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
