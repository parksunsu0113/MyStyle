# 자동화 실행 및 운영

## V2 로컬 운영 — 원격 반영 및 외부 환경 생성 승인 없음

V2의 현재 구현·검증·한계는 [V2 보고서](V2_REPORT.md)를 기준으로 한다. 아래 V1 게시 이력은 과거 기록이다. 기존 README 레이아웃·색·SVG 모양은 유지한다.

```powershell
npm ci --prefix scripts/tooling --ignore-scripts --no-audit --no-fund
python scripts/control.py guard
python scripts/control.py inspect
python scripts/control.py verify
python scripts/control.py render
python scripts/publisher.py export
python scripts/publisher.py plan
```

파서는 scripts/tooling/package-lock.json에 고정된 TypeScript 5.9.3만 로드한다. Node 자식 프로세스에 토큰·NODE_OPTIONS를 전달하지 않고, in-memory CompilerHost에서 syntactic diagnostics만 얻는다. 팀원 tsconfig·plugin·import·설치 스크립트는 실행하거나 로드하지 않는다. 파서가 없거나 실패하면 부분 검사로 표시하고 기존 오류를 해결 처리하지 않는다.

실행 진입점 `python scripts/scheduled_run.py`는 마지막 구간의 10분 이내만 처리하던 V1과 달리 놓친 09시·18시 KST 구간을 복구한다. 상태는 docs/evidence/schedule.json에 저장하며 재시작 뒤에도 완료 구간을 재실행하지 않는다. 초기 이력이 없으면 가장 최근 구간부터 시작한다. 기본 최대 7일·14구간이며, 과거 구간을 과거 시각에 실행했다고 꾸미지 않고 실제 복구 시각의 현재 원격 코드를 한 번 검사해 구간을 묶어 기록한다.

실패는 기본 3회 재시도·지수 지연으로 처리한다. 같은 구간은 누적 6회 실패 시 exhausted가 돼 무한 재시도를 막는다. 수동 복구 시 schedule.json의 해당 항목을 별도 보관하고 attempts/status를 검토한 뒤 명시적으로 재개해야 한다. 한도를 넘는 과거 시각은 unverified_before로 기록하며 자동으로 검사 완료 처리하지 않는다. 현재 상시 runner를 새로 만들거나 예약을 등록하지 않았다.

설정 범위는 scripts/config.json에서 검증한다. `max_files`, `max_blob_bytes`, `max_total_bytes`, `max_conflict_pairs`, `catchup_days`, `max_catchup_slots`, `retry_attempts`, `max_slot_attempts`로 작업량을 제한한다. 한도·파서·merge 제한에 걸린 항목은 부분 검사/미검증이다.

V2는 파일 Git blob OID·검사 정책·import 참조를 캐시한다. 변경 파일과 삭제된 참조의 importer를 다시 검사하고, package/lock/설정 변경 시 관련 검사를 보수적으로 넓힌다. 생성된 docs/evidence·archive·dashboard는 코드 검사 대상에서 제외해 자체 기록이 새 코드 오류를 만드는 순환을 줄인다. 전체 검사 `--rescan`도 유지한다.

오류는 규칙·함수 맥락·문제 줄의 비가역 hash anchor로 기존 ID와 연결하며 위치 이력을 남긴다. Git 파일 rename을 함께 반영한다. 반복되는 동일 문장·대규모 재작성 등 모호한 경우까지 동일성을 보장하지 않는다. 원격 ref에는 rename 식별자가 없으므로 고유 동일 SHA의 삭제/생성 쌍만 rename-candidate로 표시한다.

팀원 쌍은 별도의 로컬 bare 객체 DB와 원본 객체의 읽기 전용 alternate로 `git merge-tree`를 계산한다. 원본 작업 디렉터리를 전환하거나 팀원 코드를 실행하지 않는다. global/system Git 설정·사용자 merge driver·외부 attributes는 읽지 않는다. 실제 텍스트 충돌·add/delete/rename 충돌을 다루지만 실행상 의미 호환성은 검증하지 않는다.

상태는 docs/evidence/history/states에 내용 hash별로 보존하고 attempts/failures/transactions/schedules에 실제 이력을 추가한다. Git에 승인된 결과가 반영되면 다음 Actions checkout이 이 원장을 이어받는다. 승인 전에는 로컬 파일이 영구 원장이며 CI artifact의 14일 보관을 영구 저장이라고 부르지 않는다.

원장·README·SVG·관리 문서는 트랜잭션으로 교체한다. 실패하면 이전 정상 파일과 상태·로컬 복구 백업을 되돌리고, 다음 실행은 중단된 prepared 트랜잭션도 복구한다. 실패 이력은 되돌리지 않는다. 의도한 복구 파일의 hash가 맞지 않으면 덮어쓰지 않고 중단한다.

자동 게시 경로는 현재 꺼져 있다. 미래에 사용자가 승인해 설정을 활성화하고 수동 workflow 입력으로 정확한 run의 결과를 승인한 경우, 읽기 전용 scan job의 bundle을 별도 write job이 검증한다. repository·branch·source SHA·경로 allowlist·파일 hash를 검사하고 원격에 동시 변경이 있으면 중단한다. 코드 파일은 자동 게시 대상이 아니다. 결과 receipt·중복 run key·변경 없음 검사·`[skip ci]`·보고서 paths-ignore·bot 제외로 무한 자동 commit/실행을 막는다. 실제 Push는 이번 V2 검증에서 수행하지 않았다.

## 2026-12-10 승인 후 GitHub Actions 구성

사용자가 원본 저장소의 장경준선배 반영을 승인했다. 이전 로컬 단계 보고서는 archive/FINAL_REPORT.local-2026-12-10.md에 보존한다. 현재 게시·실행 결과는 FINAL_REPORT.md와 evidence/github-publication.json을 기준으로 한다.

`.github/workflows/control-center.yml`은 대상 branch의 push와 workflow_dispatch, UTC `0 0,9 * * *` (09:00·18:00 KST)를 선언한다. **원본 기본 branch가 main이고 workflow는 장경준선배에만 있으므로 schedule은 활성화되지 않는다.** 기본 branch나 main 파일을 바꾸지 않는다. 최초 push로 workflow가 등록된 뒤 `gh workflow run control-center.yml --repo parksunsu0113/MyStyle --ref '장경준선배'` 수동 실행도 실제 성공했다. 수동 실행 성공은 정시 schedule 활성화를 의미하지 않는다.

workflow의 contents 권한은 read이며 팀원 코드를 실행하지 않는다. 원본 repo·대상 branch·push commit을 검증한 뒤 자체 fixture와 원격 정적 검사를 실행한다. 결과는 14일 보관 artifact로 업로드하고 원격 commit/push는 하지 않는다. README는 승인된 게시 시점 스냅샷이며 Actions artifact와 실시간 동기화되는 화면이 아니다.

정시 실행 해결 방법은 (1) main 변경을 별도로 승인받아 기본 branch에 최소 예약 controller를 두고 장경준선배 코드를 검사하거나, (2) 별도 관리 저장소에 예약 controller를 두거나, (3) 기존 외부 스케줄러 진입점을 지속 실행 호스트에서 호출하는 것이다. 현재 요청에서는 어느 우회 환경도 생성하지 않는다. main 수정 없이 원본 저장소 branch만으로 정시 schedule을 활성화했다고 보고하지 않는다.

GitHub 공식 근거: [schedule 이벤트](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule), [수동 실행](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow).

Actions 정책 조회 API는 현재 CLI 계정에서 403을 반환했다. 이 사실만으로 Actions 실행 불가라고 추정하지 않고 실제 push run으로 확인한다. 저장소 정책·workflow 권한·기본 branch 등 어떤 서버 설정도 변경하지 않는다.

## 시작

Git과 Python 3.10 이상이 필요하다. 이 checkout은 반드시 `parksunsu0113/MyStyle`의 `장경준선배`여야 한다. 웹 Codex 사용 시 웹 UI의 저장소와 기준 브랜치를 직접 확인한다. 로컬 CLI 검사는 웹 설정을 검증하지 않는다.

```powershell
python scripts/control.py guard
powershell -NoProfile -File scripts/install-local-guards.ps1
python scripts/control.py inspect
python scripts/control.py inspect --branch '박경은'
python scripts/control.py verify
python scripts/control.py render
python scripts/control.py schedule
```

inspect는 원격 head 조회 → local remote-tracking ref fetch → Git 객체 읽기 → 원장 저장 → 문서/SVG 생성 → 링크/수치 검증 순서다. 읽은 팀원 브랜치로 checkout하지 않는다. `+refs/heads/*:refs/remotes/origin/*`는 로컬 추적 ref 갱신이며 원격 push가 아니다. 삭제된 브랜치의 과거 기록은 남기고 현재 통계에서 제외한다.

동일 SHA·검사 버전·설정은 재사용한다. 규칙 변경 시 SCANNER 버전을 올린다. 수동 재확인은 `inspect --rescan`. 신규 커밋은 이전 검사 SHA 대비 변경 파일을 기록한다. 최초 검사 변경 파일은 전체 파일 목록이다.

## 실제 검사 범위

| 검사 | 구현 | 한계 |
| --- | --- | --- |
| 원격 branch·SHA·변경 파일 | Git ls-remote/fetch/diff | 네트워크·읽기 권한 필요 |
| Python 문법 | ast.parse | Python 3.10 기준, 실행 없음 |
| JSON 문법 | json.loads | JSONC는 지원하지 않음 |
| 상대 import 파일 | 경로 및 확장자 후보 조회 | 생성 파일·resolver 규칙은 검토 필요 |
| JS 의존성 선언 | 가까운 package.json과 import 후보 비교 | workspace·별칭·일부 내장 모듈은 검토 필요 |
| Python 외부 의존성 | 실행·설치하지 않음 | 누락 패키지 미검증 |
| 충돌 | 충돌 마커·원격 변경 경로 교집합 | merge 충돌 가능성 지표이며 실제 merge 미실행 |
| 품질 | 12줄 이상 동일 파일 내용 비교 | 의미 기반 코드 중복 미지원 |
| 보안 | 동적 실행·일부 키 형태 패턴 | 값은 보고서에 저장하지 않음; 전체 보안 감사 아님 |
| 빌드·팀원 테스트 | 미실행 | 비밀정보·쓰기 권한 없는 격리 runner 필요 |

`no-code`는 정상 수에 포함하지 않는다. size limit·symlink·submodule은 부분 검사로 표시한다. 제외 파일이 있으면 과거 오류를 해결 처리하지 않는다. 완전한 정적 재검사에서 미검출된 항목만 resolved로 전환하고 실행 검증과 구분한다.

## 외부 예약 실행 준비

기본 설정은 한국 시간 09:00·18:00이다. `scripts/config.json`의 `schedule_hours_kst`로 변경한다. 실제 외부 스케줄러는 연결되지 않았다. README의 다음 시각은 설정상 후보이며 실제 예약이 아니다.

Windows 작업 스케줄러 또는 지속 실행되는 Linux 호스트에서 다음 진입점을 **5분마다** 호출하도록 사용자가 구성할 수 있다. 코드가 KST 09:00~09:09 및 18:00~18:09에만 검사하며 같은 구간 성공을 중복 실행하지 않는다. 호스트 시간대와 무관하게 Python에서 KST를 계산한다.

```powershell
powershell -NoProfile -File C:\path\MyStyle\scripts\run-scheduled.ps1
```

Linux crontab 예시 (현재 등록하지 않음):

```cron
*/5 * * * * cd /path/MyStyle && /usr/bin/python3 scripts/scheduled_run.py
```

호스트가 예약 구간 내내 꺼져 있으면 누락된다. 다음 구간 또는 수동 inspect로 복구한다. 예약 실행에는 Git 읽기 전용 자격 증명을 사용한다. 팀원 코드를 실행하는 기능은 없다. main 수정, GitHub Actions 추가, Pages·저장소 설정 변경 없이 동작한다.

이 설계의 예약 실행은 고정 정적 규칙의 일반 스크립트다. AI 분석은 Codex 세션에서 사용자가 시작하거나 별도의 허가된 AI 실행 환경이 필요하다. 외부 runner 연결을 실제 검증하기 전에는 README의 offline 표시를 변경하지 않는다.

## 잠금·제한·복구

- `.control/run.lock`: 검사·생성·검증의 동시 실행 차단. 정상 종료와 예외 모두 해제.
- `.control/scheduler.lock`: 예약 진입점 중복 차단. PID가 없어진 것을 확인한 경우에만 수동 제거.
- 제한: 전체 스캔 300초, 파일 500개, 파일당 512KiB, 전체 소스 8MiB. Git 개별 명령도 제한시간 있음. 네트워크 조회 및 fetch는 별도 명령 제한으로 인해 전체 벽시계 시간은 더 길 수 있음.
- `.control/failures/*.json`: 실행 예외의 시각·유형·요약. `.control/scheduled/*.log`: 실행별 예약 출력 보존.
- state.json은 원자적으로 교체한다. `.control/state.backup.json`에 이전 유효 상태를 보존한다. 중단된 스캔은 원장에 부분 반영하지 않는다. 문서 생성 중 중단되면 원장을 기준으로 render를 재실행한다.

```powershell
python scripts/control.py recover --unlock # PID가 살아 있으면 거부
python scripts/control.py recover          # 마지막 유효 원장 복구, 기존 파일 archive에 보존
python scripts/control.py render
```

손상된 원장은 자동으로 덮어쓰지 않는다. 복구 백업과 lock은 로컬 전용이므로 새 clone에는 포함되지 않는다. 영구 실행 이력은 docs/evidence/state.json과 실제 테스트 로그에 남는다.

## 로컬 안전장치와 원격 권한

guard는 현재 checkout 루트·브랜치·원격 URL·실효 URL·push URL을 검증한다. 이 코드의 모든 문서 쓰기 전에 수행한다. 설치 스크립트는 **현재 로컬 checkout만** push URL 무효화와 pre-push hook을 설정한다. 서버 보호 설정을 변경하지 않는다. hook과 로컬 config는 사용자가 우회할 수 있으며 모든 Git 명령을 통제하는 OS 보안 경계가 아니다.

```powershell
python scripts/control.py publish-check --branch '장경준선배'
```

위 명령은 읽기 전용 사전 확인이다. 도구 자체에 push 구현은 없다. 승인된 게시 시에도 정확한 refspec `HEAD:refs/heads/장경준선배`, 최신 원격 SHA, 실제 쓰기 권한을 다시 검증해야 한다. 강제 push·타 브랜치 반영은 허용하지 않는다. 초기 작업은 원격 변경 없이 종료했고 후속 사용자 승인에 따른 실제 게시 결과는 FINAL_REPORT.md에 기록한다.

## 데이터 수정 규칙

AI는 실제 작업·증빙을 확인하여 tasks.json의 상태를 갱신한다. 스크립트가 근거 없이 작업 완료를 추론하지 않는다. render가 같은 원장으로 TODO·요약·README·SVG를 일괄 생성한다. 사람이 추가한 관리 마커 밖 텍스트는 보존한다. fixture 결과는 TEST_REPORT에만 기록하며 실제 branch 오류 수와 섞지 않는다.
