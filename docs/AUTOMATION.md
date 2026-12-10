# 자동화 실행 및 운영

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
