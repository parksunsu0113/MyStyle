# 예약 미연결로 인한 갱신 지연 — 별도 해결안

후속 운영 개선: [5분 clock·증분/정시 전체 검사·권한/비용 선보고](OPERATIONS_REPORT.md). 현재는 검토용 controller 예제와 실행 엔진을 준비했으며 외부 환경·상시 게시 gate는 비활성이다. 아래 15~30분 조기 감지 제안은 후속 5분 목표로 갱신됐다.

2026-12-11. 이번 세 업로드는 08:31·09:20·09:35 KST 커밋이며, 저장소 관제 README의 이전 원격 반영은 12/10 스냅샷이었다. README는 실시간 앱이 아니고 runner가 연결되지 않아 새 ref를 알아서 조회하지 않았다. 09시 이후 올라온 커밋은 09시·18시 일정이 정상 연결돼도 다음 검사까지 기다릴 수 있다.

## 즉시 사용할 수 있는 해결 경로

```powershell
python scripts/control.py freshness
powershell -NoProfile -File scripts/refresh-now.ps1
```

freshness는 원격 ref와 기록된 SHA를 비교하며 문서·원격을 수정하지 않는다. 변경/삭제/신규 branch나 지나치게 오래된 기록이면 `refresh_required=true`, 종료 코드 2를 낸다. 즉시 갱신 스크립트는 허용 범위를 확인하고 캐시 없는 검사와 회귀 검증·README/SVG 생성을 수행한다. 원격 Push는 포함하지 않는다.

허용 branch 자신의 보고서 전용 commit(README/docs/dashboard만 변경)은 별도 ignored_self_report_changes로 표시해 재검사→보고서 commit→재검사가 반복되는 루프를 줄인다. 팀원·main ref 변경과 검사 코드 변경은 무시하지 않는다. 로컬 Git 객체가 없어 변경 범위를 확인할 수 없으면 보수적으로 갱신을 요구한다.

이미 등록된 대상 branch workflow는 다음 명령으로 수동 실행할 수 있다. 검사 결과는 artifact에 저장되며, 자동 게시 기본값 false를 유지한다.

```powershell
gh workflow run control-center.yml --repo parksunsu0113/MyStyle --ref '장경준선배'
```

이번 게시 검수에서도 push-triggered Actions를 실제 확인한다. 자동 생성 commit은 보고서 경로 필터·bot 필터·skip-ci로 재실행 루프를 방지한다.

## 09시·18시 연결을 위해 필요한 결정

GitHub schedule은 기본 branch의 workflow에서만 실행된다. 현재 기본 branch는 main이며 main 변경은 금지다. 작업 branch에 cron을 선언하거나 수동 workflow가 성공하는 것만으로 정시 실행이 활성화되지 않는다. [공식 schedule 문서](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).

권장안은 **원본 main을 유지한 외부 controller**다. 기존 Windows/Linux 호스트 또는 별도 관리 저장소에서 다음을 실행하도록 구성할 수 있다. 현재 작업에서 호스트·저장소·예약 작업은 만들지 않았다.

1. KST 09시·18시에 외부 controller가 대상 branch의 workflow_dispatch를 호출하거나 scripts/scheduled_run.py를 실행.
2. 5분 간격 polling과 V2 슬롯 원장으로 누락 구간 복구. 초기 이력이 없으면 최신 구간만 bootstrap하며 과거에 실행했다고 꾸미지 않음.
3. 급한 새 업로드는 15~30분 간격 freshness 비교 또는 사용자 수동 호출로 조기 감지. SHA가 같으면 작업을 만들지 않음.
4. 검사만 하는 token은 읽기·Actions 실행에 필요한 최소 권한. 자동 README 게시가 필요하면 사용자에게 범위·자격 증명·승인 정책을 별도로 확정받고, source SHA와 단일 장경준선배 refspec으로 게시.
5. 실패 journal·run URL·최종 성공 시각을 보존하고, 한 슬롯 누적 6회 실패 시 exhausted로 남겨 수동 조치. 무제한 재시도 금지.

자동 게시에는 remote_publish_enabled=true와 명시적 승인 조건이 필요하다. 이번 단발 게시 승인을 매일 자동 Push하는 상시 승인으로 확장하지 않는다. 기본 branch 변경이나 main의 최소 controller 추가도 이번 범위가 아니다.

## 유지되는 표시 원칙

- 마지막 원격 검사·문서 갱신·대상 SHA를 화면에 표시한다.
- 슬롯 계산과 실제 예약 연결을 구분하고 연결 검증 전에는 BLOCKED를 유지한다.
- fresh 판정은 확인 시점의 SHA 기준이며, 정적 README가 미래 업로드를 실시간 반영한다고 주장하지 않는다.
- 실행 인프라를 선택·승인한 후 첫 정시 run, 누락 복구 run, 승인된 자동 게시 run을 각각 확인해야 운영 연결 완료로 바꾼다.
