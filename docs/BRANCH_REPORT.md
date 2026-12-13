# 읽기 전용 브랜치 검사

<!-- CONTROL:CENTER:START -->
갱신: 2026-12-13T21:19:25+09:00

원격 목록 조회: 2026-12-13T21:19:24+09:00. main과 작업 브랜치는 팀원 수에서 제외합니다.

| 브랜치 | 구분 | SHA | 상태 | 검사 시각 | 코드 수 |
| --- | --- | --- | --- | --- | --- |
| main | 기준 | a8922a50ea9d | 정적 규칙 통과 | 2026-12-13T21:19:24+09:00 | 93 |
| 박경은 | 작업 | b5a30cfd0c66 | 정적 규칙 통과 | 2026-12-13T21:19:24+09:00 | 24 |
| 박윤우 | 팀원 | 206709f2221b | 검사 대상 코드 없음 | 2026-12-13T18:28:13+09:00 | 0 |
| 백수민 | 팀원 | 0240d54bcd99 | 검토 항목 발견 | 2026-12-13T18:28:13+09:00 | 11 |
| 변지현 | 팀원 | 206709f2221b | 검사 대상 코드 없음 | 2026-12-13T18:28:13+09:00 | 0 |
| 신선혜 | 팀원 | 105eb9352a0a | 검토 항목 발견 | 2026-12-13T18:28:13+09:00 | 12 |
| 안지민 | 팀원 | 206709f2221b | 검사 대상 코드 없음 | 2026-12-13T18:28:13+09:00 | 0 |
| 이가흔 | 팀원 | 93075ab104c1 | 검토 항목 발견 | 2026-12-13T18:28:13+09:00 | 25 |
| 장경준선배 | 팀원 | fd76dfd800b5 | 정적 규칙 통과 | 2026-12-13T18:28:13+09:00 | 24 |
| 조예지 | 팀원 | 81d8fc9474c2 | 정적 규칙 통과 | 2026-12-13T18:28:13+09:00 | 9 |

## main

- SHA: `a8922a50ea9d722d70e58240ae79e387a9fde37f`
- 커밋: merge: 팀 저장소 main(README)과 통합 앱 합치기
- 파일 105 / 코드 파일 93
- 변경 파일: .claude/launch.json, .env.example, .gitignore, AGENTS.md, README.md, docs/superpowers/plans/2026-12-13-mystyle-integration.md, docs/superpowers/specs/2026-12-13-mystyle-integration-design.md, eslint.config.mjs, next.config.ts, package-lock.json, package.json, scripts/ai-smoke.ts, scripts/server-only-stub.cjs, src/app/api/coordinate/route.test.ts, src/app/api/coordinate/route.ts, src/app/api/scan/route.test.ts, src/app/api/scan/route.ts, src/app/api/wardrobe/route.test.ts, src/app/api/wardrobe/route.ts, src/app/auth/AuthForm.tsx, src/app/auth/actions.ts, src/app/auth/page.tsx, src/app/coordi/page.tsx, src/app/error.tsx, src/app/favicon.ico, src/app/global-error.tsx, src/app/globals.css, src/app/history/HistoryList.tsx, src/app/history/actions.ts, src/app/history/page.tsx, src/app/layout.tsx, src/app/page.tsx, src/app/preference/page.tsx, src/app/profile/ProfileEditor.tsx, src/app/profile/actions.ts, src/app/profile/page.tsx, src/app/wardrobe/page.tsx, src/components/CardIllustrations.tsx, src/components/HomeCards.tsx, src/components/Navbar.tsx, src/components/NavbarSlot.tsx, src/components/PlaceholderPage.tsx, src/components/body/BodyFigure.css, src/components/body/BodyFigure.tsx, src/components/body/BodyInfoForm.css, src/components/body/BodyInfoForm.tsx, src/components/common/KnownLimits.tsx, src/components/coordi/CoordiResult.tsx, src/components/coordi/CoordiStudio.tsx, src/components/coordi/KakaoPlaceMap.tsx, src/components/wardrobe/WardrobeStudio.tsx, src/lib/ai/errors.ts, src/lib/ai/gemini.ts, src/lib/ai/image.test.ts, src/lib/ai/image.ts, src/lib/ai/text.test.ts, src/lib/ai/text.ts, src/lib/ai/vision.ts, src/lib/auth/redirect.test.ts, src/lib/auth/redirect.ts, src/lib/auth/session.ts, src/lib/body/estimate.test.ts, src/lib/body/estimate.ts, src/lib/body/limits.ts, src/lib/body/validate.test.ts, src/lib/body/validate.ts, src/lib/coordi/generate.test.ts, src/lib/coordi/generate.ts, src/lib/coordi/history.test.ts, src/lib/coordi/history.ts, src/lib/coordi/prompts.ts, src/lib/coordi/types.ts, src/lib/format/date.test.ts, src/lib/format/date.ts, src/lib/latest-token.test.ts, src/lib/latest-token.ts, src/lib/notices.test.ts, src/lib/notices.ts, src/lib/profile.test.ts, src/lib/profile.ts, src/lib/routes.test.ts, src/lib/routes.ts, src/lib/single-flight.test.ts, src/lib/single-flight.ts, src/lib/storage.ts, src/lib/supabase/client.ts, src/lib/supabase/database.types.ts, src/lib/supabase/env.ts, src/lib/supabase/server.test.ts, src/lib/supabase/server.ts, src/lib/usage.test.ts, src/lib/usage.ts, src/lib/wardrobe/items.ts, src/lib/wardrobe/resize.test.ts, src/lib/wardrobe/resize.ts, src/lib/wardrobe/scan.test.ts, src/lib/wardrobe/scan.ts, src/lib/wardrobe/upload.test.ts, src/lib/wardrobe/upload.ts, src/proxy.ts, src/types/kakao.d.ts, supabase/migrations/0001_init.sql, tsconfig.json, vitest.config.ts, vitest.setup.ts (이전 검사 기준; 최초 검사는 전체 목록)
- 실행 규칙: {&quot;python_syntax&quot;: 0, &quot;json_syntax&quot;: 4, &quot;relative_imports&quot;: 63, &quot;dependency_manifests&quot;: 1, &quot;conflict_markers&quot;: 93, &quot;security_patterns&quot;: 93, &quot;duplicate_files&quot;: 0, &quot;js_ts_syntax&quot;: 90, &quot;generated_type_imports&quot;: 0, &quot;declared_node_modules_imports&quot;: 0, &quot;dependency_policy&quot;: 1, &quot;advisory_versions&quot;: 568, &quot;bun_lockfiles&quot;: 0, &quot;lock_parser_failures&quot;: 0}
- 제한·건너뜀: 없음
- 격리 3-way 충돌 경로: 없음 (작업 디렉터리 merge 미실행)
- 미검증: 팀원 코드 실행·빌드·타입 검사 / 오프라인 목록 밖 취약점 / 의미 기반 중복 / 런타임 병합 호환성

증분 검사 범위: {&quot;strategy&quot;: &quot;incremental&quot;, &quot;analyzed_files&quot;: [&quot;.claude/launch.json&quot;, &quot;eslint.config.mjs&quot;, &quot;next.config.ts&quot;, &quot;package-lock.json&quot;, &quot;package.json&quot;, &quot;scripts/ai-smoke.ts&quot;, &quot;scripts/server-only-stub.cjs&quot;, &quot;src/app/api/coordinate/route.test.ts&quot;, &quot;src/app/api/coordinate/route.ts&quot;, &quot;src/app/api/scan/route.test.ts&quot;, &quot;src/app/api/scan/route.ts&quot;, &quot;src/app/api/wardrobe/route.test.ts&quot;, &quot;src/app/api/wardrobe/route.ts&quot;, &quot;src/app/auth/AuthForm.tsx&quot;, &quot;src/app/auth/actions.ts&quot;, &quot;src/app/auth/page.tsx&quot;, &quot;src/app/coordi/page.tsx&quot;, &quot;src/app/error.tsx&quot;, &quot;src/app/global-error.tsx&quot;, &quot;src/app/globals.css&quot;, &quot;src/app/history/HistoryList.tsx&quot;, &quot;src/app/history/actions.ts&quot;, &quot;src/app/history/page.tsx&quot;, &quot;src/app/layout.tsx&quot;, &quot;src/app/page.tsx&quot;, &quot;src/app/preference/page.tsx&quot;, &quot;src/app/profile/ProfileEditor.tsx&quot;, &quot;src/app/profile/actions.ts&quot;, &quot;src/app/profile/page.tsx&quot;, &quot;src/app/wardrobe/page.tsx&quot;, &quot;src/components/CardIllustrations.tsx&quot;, &quot;src/components/HomeCards.tsx&quot;, &quot;src/components/Navbar.tsx&quot;, &quot;src/components/NavbarSlot.tsx&quot;, &quot;src/components/PlaceholderPage.tsx&quot;, &quot;src/components/body/BodyFigure.css&quot;, &quot;src/components/body/BodyFigure.tsx&quot;, &quot;src/components/body/BodyInfoForm.css&quot;, &quot;src/components/body/BodyInfoForm.tsx&quot;, &quot;src/components/common/KnownLimits.tsx&quot;, &quot;src/components/coordi/CoordiResult.tsx&quot;, &quot;src/components/coordi/CoordiStudio.tsx&quot;, &quot;src/components/coordi/KakaoPlaceMap.tsx&quot;, &quot;src/components/wardrobe/WardrobeStudio.tsx&quot;, &quot;src/lib/ai/errors.ts&quot;, &quot;src/lib/ai/gemini.ts&quot;, &quot;src/lib/ai/image.test.ts&quot;, &quot;src/lib/ai/image.ts&quot;, &quot;src/lib/ai/text.test.ts&quot;, &quot;src/lib/ai/text.ts&quot;, &quot;src/lib/ai/vision.ts&quot;, &quot;src/lib/auth/redirect.test.ts&quot;, &quot;src/lib/auth/redirect.ts&quot;, &quot;src/lib/auth/session.ts&quot;, &quot;src/lib/body/estimate.test.ts&quot;, &quot;src/lib/body/estimate.ts&quot;, &quot;src/lib/body/limits.ts&quot;, &quot;src/lib/body/validate.test.ts&quot;, &quot;src/lib/body/validate.ts&quot;, &quot;src/lib/coordi/generate.test.ts&quot;, &quot;src/lib/coordi/generate.ts&quot;, &quot;src/lib/coordi/history.test.ts&quot;, &quot;src/lib/coordi/history.ts&quot;, &quot;src/lib/coordi/prompts.ts&quot;, &quot;src/lib/coordi/types.ts&quot;, &quot;src/lib/format/date.test.ts&quot;, &quot;src/lib/format/date.ts&quot;, &quot;src/lib/latest-token.test.ts&quot;, &quot;src/lib/latest-token.ts&quot;, &quot;src/lib/notices.test.ts&quot;, &quot;src/lib/notices.ts&quot;, &quot;src/lib/profile.test.ts&quot;, &quot;src/lib/profile.ts&quot;, &quot;src/lib/routes.test.ts&quot;, &quot;src/lib/routes.ts&quot;, &quot;src/lib/single-flight.test.ts&quot;, &quot;src/lib/single-flight.ts&quot;, &quot;src/lib/storage.ts&quot;, &quot;src/lib/supabase/client.ts&quot;, &quot;src/lib/supabase/database.types.ts&quot;, &quot;src/lib/supabase/env.ts&quot;, &quot;src/lib/supabase/server.test.ts&quot;, &quot;src/lib/supabase/server.ts&quot;, &quot;src/lib/usage.test.ts&quot;, &quot;src/lib/usage.ts&quot;, &quot;src/lib/wardrobe/items.ts&quot;, &quot;src/lib/wardrobe/resize.test.ts&quot;, &quot;src/lib/wardrobe/resize.ts&quot;, &quot;src/lib/wardrobe/scan.test.ts&quot;, &quot;src/lib/wardrobe/scan.ts&quot;, &quot;src/lib/wardrobe/upload.test.ts&quot;, &quot;src/lib/wardrobe/upload.ts&quot;, &quot;src/proxy.ts&quot;, &quot;src/types/kakao.d.ts&quot;, &quot;tsconfig.json&quot;, &quot;vitest.config.ts&quot;, &quot;vitest.setup.ts&quot;], &quot;reused_files&quot;: [], &quot;deleted_files&quot;: [], &quot;renamed_files&quot;: {}, &quot;generated_excluded&quot;: 0, &quot;bytes_read&quot;: 560686}

## 박경은

- SHA: `b5a30cfd0c666d6b2a7b8e29b803f1732a96b330`
- 커밋: chore(control-center): reports e4f6b174c8f1 [skip ci]
- 파일 318 / 코드 파일 24
- 변경 파일: README.md, assets/dashboard/history-dark.svg, assets/dashboard/history-light.svg, assets/dashboard/runs-dark.svg, assets/dashboard/runs-light.svg, assets/dashboard/tests-dark.svg, assets/dashboard/tests-light.svg, docs/AI_COMPACT.md, docs/BRANCH_REPORT.md, docs/ERROR_LOG.md, docs/TEST_REPORT.md, docs/TODO.md, docs/WORKING_SUMMARY.md, docs/daily/2026-12-13.md, docs/evidence/dashboard.json, docs/evidence/history/states/509aa5302fddae988e23d1155c360426efdf1631734dbf661665bf0d1f3f117e.json, docs/evidence/history/states/5eaf2fd7b647121de1fd64553f1b1a0d619e300b92a9de35e45bf2835416cb60.json, docs/evidence/history/states/652cc53c6f8f0ee90e55d82a2ff7311e0262605e33977d3641f0778b423cb560.json, docs/evidence/history/states/ebffcc3cc150ed9e73c39470779cdc0e07960a67a51c44aec8738e8ec66c934c.json, docs/evidence/published-runs.json, docs/evidence/state.json, docs/evidence/tests-20261213-211351.txt (이전 검사 기준; 최초 검사는 전체 목록)
- 실행 규칙: {&quot;python_syntax&quot;: 0, &quot;json_syntax&quot;: 2, &quot;relative_imports&quot;: 0, &quot;dependency_manifests&quot;: 1, &quot;conflict_markers&quot;: 0, &quot;security_patterns&quot;: 0, &quot;duplicate_files&quot;: 0, &quot;js_ts_syntax&quot;: 0, &quot;generated_type_imports&quot;: 0, &quot;declared_node_modules_imports&quot;: 0, &quot;dependency_policy&quot;: 1, &quot;advisory_versions&quot;: 2, &quot;bun_lockfiles&quot;: 0, &quot;lock_parser_failures&quot;: 0}
- 제한·건너뜀: 없음
- 격리 3-way 충돌 경로: .gitignore, AGENTS.md, README.md, assets/dashboard/branches-dark.svg, assets/dashboard/branches-light.svg, assets/dashboard/history-dark.svg, assets/dashboard/history-light.svg, assets/dashboard/runner-dark.svg, assets/dashboard/runner-light.svg, assets/dashboard/runs-dark.svg, assets/dashboard/runs-light.svg, assets/dashboard/tasks-dark.svg, assets/dashboard/tasks-light.svg, assets/dashboard/tests-dark.svg, assets/dashboard/tests-light.svg, scripts/dashboard.py (작업 디렉터리 merge 미실행)
- 미검증: 팀원 코드 실행·빌드·타입 검사 / 오프라인 목록 밖 취약점 / 의미 기반 중복 / 런타임 병합 호환성

증분 검사 범위: {&quot;strategy&quot;: &quot;incremental&quot;, &quot;analyzed_files&quot;: [&quot;scripts/tooling/package-lock.json&quot;, &quot;scripts/tooling/package.json&quot;], &quot;reused_files&quot;: [&quot;scripts/advisories.json&quot;, &quot;scripts/analysis_v2.py&quot;, &quot;scripts/checkpoint_io.py&quot;, &quot;scripts/ci_failure.py&quot;, &quot;scripts/config.json&quot;, &quot;scripts/conflicts.py&quot;, &quot;scripts/control.py&quot;, &quot;scripts/controller_policy.py&quot;, &quot;scripts/controller_publish.py&quot;, &quot;scripts/dashboard.py&quot;, &quot;scripts/freshness.py&quot;, &quot;scripts/install-local-guards.ps1&quot;, &quot;scripts/js_syntax.cjs&quot;, &quot;scripts/operations.py&quot;, &quot;scripts/persistence.py&quot;, &quot;scripts/publisher.py&quot;, &quot;scripts/refresh-now.ps1&quot;, &quot;scripts/run-scheduled.ps1&quot;, &quot;scripts/schedule_v2.py&quot;, &quot;scripts/scheduled_run.py&quot;, &quot;scripts/v2_engine.py&quot;, &quot;tests/test_control.py&quot;, &quot;tests/test_controller_operations.py&quot;, &quot;tests/test_operations.py&quot;, &quot;tests/test_team_inspection.py&quot;, &quot;tests/test_v2.py&quot;], &quot;deleted_files&quot;: [], &quot;renamed_files&quot;: {}, &quot;generated_excluded&quot;: 254, &quot;bytes_read&quot;: 943}

## 박윤우

- SHA: `206709f2221b00d024949db2b7a4daf9500948bb`
- 커밋: Initial commit
- 파일 1 / 코드 파일 0
- 변경 파일: 없음 (이전 검사 기준; 최초 검사는 전체 목록)
- 실행 규칙: {&quot;python_syntax&quot;: 0, &quot;json_syntax&quot;: 0, &quot;relative_imports&quot;: 0, &quot;dependency_manifests&quot;: 0, &quot;conflict_markers&quot;: 0, &quot;security_patterns&quot;: 0, &quot;duplicate_files&quot;: 0, &quot;js_ts_syntax&quot;: 0, &quot;generated_type_imports&quot;: 0, &quot;declared_node_modules_imports&quot;: 0, &quot;dependency_policy&quot;: 0, &quot;advisory_versions&quot;: 0, &quot;bun_lockfiles&quot;: 0, &quot;lock_parser_failures&quot;: 0}
- 제한·건너뜀: 없음
- 격리 3-way 충돌 경로: 없음 (작업 디렉터리 merge 미실행)
- 미검증: 팀원 코드 실행·빌드·타입 검사 / 오프라인 목록 밖 취약점 / 의미 기반 중복 / 런타임 병합 호환성

증분 검사 범위: {&quot;strategy&quot;: &quot;full&quot;, &quot;analyzed_files&quot;: [], &quot;reused_files&quot;: [], &quot;deleted_files&quot;: [], &quot;renamed_files&quot;: {}, &quot;generated_excluded&quot;: 0, &quot;bytes_read&quot;: 0}

## 백수민

- SHA: `0240d54bcd9910735fcc3c261970a18d0b3688c2`
- 커밋: 백수민 나만의 코디 프로젝트 업로드
- 파일 21 / 코드 파일 11
- 변경 파일: 없음 (이전 검사 기준; 최초 검사는 전체 목록)
- 실행 규칙: {&quot;python_syntax&quot;: 0, &quot;json_syntax&quot;: 4, &quot;relative_imports&quot;: 9, &quot;dependency_manifests&quot;: 1, &quot;conflict_markers&quot;: 11, &quot;security_patterns&quot;: 11, &quot;duplicate_files&quot;: 0, &quot;js_ts_syntax&quot;: 9, &quot;generated_type_imports&quot;: 0, &quot;declared_node_modules_imports&quot;: 0, &quot;dependency_policy&quot;: 1, &quot;advisory_versions&quot;: 294, &quot;bun_lockfiles&quot;: 1, &quot;lock_parser_failures&quot;: 0}
- 제한·건너뜀: 없음
- 격리 3-way 충돌 경로: 없음 (작업 디렉터리 merge 미실행)
- 미검증: 팀원 코드 실행·빌드·타입 검사 / 오프라인 목록 밖 취약점 / 의미 기반 중복 / 런타임 병합 호환성

증분 검사 범위: {&quot;strategy&quot;: &quot;full&quot;, &quot;analyzed_files&quot;: [&quot;bun.lock&quot;, &quot;index.html&quot;, &quot;metadata.json&quot;, &quot;package-lock.json&quot;, &quot;package.json&quot;, &quot;server.ts&quot;, &quot;src/App.tsx&quot;, &quot;src/components/KakaoPlaceMap.tsx&quot;, &quot;src/index.css&quot;, &quot;src/lib/coordiDbBridge.ts&quot;, &quot;src/main.tsx&quot;, &quot;src/types/coordinate.ts&quot;, &quot;src/types/kakao.d.ts&quot;, &quot;src/vite-env.d.ts&quot;, &quot;tsconfig.json&quot;, &quot;vite.config.ts&quot;], &quot;reused_files&quot;: [], &quot;deleted_files&quot;: [], &quot;renamed_files&quot;: {}, &quot;generated_excluded&quot;: 0, &quot;bytes_read&quot;: 302293}

기능·업로드 분석 (현재 SHA 확인): React/TypeScript + Vite UI와 Express server.ts / 카카오맵 키워드 검색·장소 선택 / XAI/Groq 코디 텍스트와 Cloudflare 이미지 요청 경로 / 추천 결과·이미지 다운로드·최근 12개 localStorage 이력

미연동·한계: DB bridge는 실제 Supabase 조회/저장이 아니라 고정 신체정보·빈 저장 함수 / API 키·외부 서비스 연결/지도 SDK·빌드·실행은 미검증 / src/App.tsx의 85행 예시와 bridge 53행 예시는 주석이므로 구문 오류로 세지 않음

의존성·파일 상세: [최신 전체 검사](TEAM_INSPECTION.md).

## 변지현

- SHA: `206709f2221b00d024949db2b7a4daf9500948bb`
- 커밋: Initial commit
- 파일 1 / 코드 파일 0
- 변경 파일: 없음 (이전 검사 기준; 최초 검사는 전체 목록)
- 실행 규칙: {&quot;python_syntax&quot;: 0, &quot;json_syntax&quot;: 0, &quot;relative_imports&quot;: 0, &quot;dependency_manifests&quot;: 0, &quot;conflict_markers&quot;: 0, &quot;security_patterns&quot;: 0, &quot;duplicate_files&quot;: 0, &quot;js_ts_syntax&quot;: 0, &quot;generated_type_imports&quot;: 0, &quot;declared_node_modules_imports&quot;: 0, &quot;dependency_policy&quot;: 0, &quot;advisory_versions&quot;: 0, &quot;bun_lockfiles&quot;: 0, &quot;lock_parser_failures&quot;: 0}
- 제한·건너뜀: 없음
- 격리 3-way 충돌 경로: 없음 (작업 디렉터리 merge 미실행)
- 미검증: 팀원 코드 실행·빌드·타입 검사 / 오프라인 목록 밖 취약점 / 의미 기반 중복 / 런타임 병합 호환성

증분 검사 범위: {&quot;strategy&quot;: &quot;full&quot;, &quot;analyzed_files&quot;: [], &quot;reused_files&quot;: [], &quot;deleted_files&quot;: [], &quot;renamed_files&quot;: {}, &quot;generated_excluded&quot;: 0, &quot;bytes_read&quot;: 0}

## 신선혜

- SHA: `105eb9352a0a36ad0b126cf907441b3da586f366`
- 커밋: 왼쪽 위 나가기 버튼 추가
- 파일 24 / 코드 파일 12
- 변경 파일: 없음 (이전 검사 기준; 최초 검사는 전체 목록)
- 실행 규칙: {&quot;python_syntax&quot;: 0, &quot;json_syntax&quot;: 3, &quot;relative_imports&quot;: 11, &quot;dependency_manifests&quot;: 1, &quot;conflict_markers&quot;: 12, &quot;security_patterns&quot;: 12, &quot;duplicate_files&quot;: 0, &quot;js_ts_syntax&quot;: 7, &quot;generated_type_imports&quot;: 0, &quot;declared_node_modules_imports&quot;: 0, &quot;dependency_policy&quot;: 1, &quot;advisory_versions&quot;: 70, &quot;bun_lockfiles&quot;: 0, &quot;lock_parser_failures&quot;: 0}
- 제한·건너뜀: 없음
- 격리 3-way 충돌 경로: 없음 (작업 디렉터리 merge 미실행)
- 미검증: 팀원 코드 실행·빌드·타입 검사 / 오프라인 목록 밖 취약점 / 의미 기반 중복 / 런타임 병합 호환성

증분 검사 범위: {&quot;strategy&quot;: &quot;full&quot;, &quot;analyzed_files&quot;: [&quot;body-info-form/.oxlintrc.json&quot;, &quot;body-info-form/index.html&quot;, &quot;body-info-form/package-lock.json&quot;, &quot;body-info-form/package.json&quot;, &quot;body-info-form/src/App.css&quot;, &quot;body-info-form/src/App.jsx&quot;, &quot;body-info-form/src/components/BodyFigure.css&quot;, &quot;body-info-form/src/components/BodyFigure.jsx&quot;, &quot;body-info-form/src/components/BodyInfoForm.css&quot;, &quot;body-info-form/src/components/BodyInfoForm.jsx&quot;, &quot;body-info-form/src/constants/body.js&quot;, &quot;body-info-form/src/index.css&quot;, &quot;body-info-form/src/main.jsx&quot;, &quot;body-info-form/src/utils/bodySize.js&quot;, &quot;body-info-form/vite.config.js&quot;], &quot;reused_files&quot;: [], &quot;deleted_files&quot;: [], &quot;renamed_files&quot;: {}, &quot;generated_excluded&quot;: 0, &quot;bytes_read&quot;: 100112}

기능·업로드 분석 (새 SHA에 대해 재확인 필요): body-info-form 하위 React/Vite 프로젝트 / 키·몸무게·성별 및 어깨·허벅지·가슴·허리·팔·신발 치수 입력 / cm/mm 범위·슬라이더·직접 입력, 추정치 계산 / SVG 체형 실시간 미리보기와 제출 JSON 표시

미연동·한계: 제출은 App의 React state/JSON preview로 연결되며 서버·DB 저장 경로 없음 / 측정 추정식은 화면 기본값용 heuristic으로 의학적 정확성 검증 대상 아님 / 코디 API와 값 범위·추가 치수 계약 통합 필요

의존성·파일 상세: [최신 전체 검사](TEAM_INSPECTION.md).

## 안지민

- SHA: `206709f2221b00d024949db2b7a4daf9500948bb`
- 커밋: Initial commit
- 파일 1 / 코드 파일 0
- 변경 파일: 없음 (이전 검사 기준; 최초 검사는 전체 목록)
- 실행 규칙: {&quot;python_syntax&quot;: 0, &quot;json_syntax&quot;: 0, &quot;relative_imports&quot;: 0, &quot;dependency_manifests&quot;: 0, &quot;conflict_markers&quot;: 0, &quot;security_patterns&quot;: 0, &quot;duplicate_files&quot;: 0, &quot;js_ts_syntax&quot;: 0, &quot;generated_type_imports&quot;: 0, &quot;declared_node_modules_imports&quot;: 0, &quot;dependency_policy&quot;: 0, &quot;advisory_versions&quot;: 0, &quot;bun_lockfiles&quot;: 0, &quot;lock_parser_failures&quot;: 0}
- 제한·건너뜀: 없음
- 격리 3-way 충돌 경로: 없음 (작업 디렉터리 merge 미실행)
- 미검증: 팀원 코드 실행·빌드·타입 검사 / 오프라인 목록 밖 취약점 / 의미 기반 중복 / 런타임 병합 호환성

증분 검사 범위: {&quot;strategy&quot;: &quot;full&quot;, &quot;analyzed_files&quot;: [], &quot;reused_files&quot;: [], &quot;deleted_files&quot;: [], &quot;renamed_files&quot;: {}, &quot;generated_excluded&quot;: 0, &quot;bytes_read&quot;: 0}

## 이가흔

- SHA: `93075ab104c1990ee35a44e60b91926bd3b75243`
- 커밋: 메인화면입니다
- 파일 32 / 코드 파일 25
- 변경 파일: 없음 (이전 검사 기준; 최초 검사는 전체 목록)
- 실행 규칙: {&quot;python_syntax&quot;: 0, &quot;json_syntax&quot;: 3, &quot;relative_imports&quot;: 46, &quot;dependency_manifests&quot;: 1, &quot;conflict_markers&quot;: 25, &quot;security_patterns&quot;: 25, &quot;duplicate_files&quot;: 0, &quot;js_ts_syntax&quot;: 24, &quot;generated_type_imports&quot;: 2, &quot;declared_node_modules_imports&quot;: 0, &quot;dependency_policy&quot;: 1, &quot;advisory_versions&quot;: 350, &quot;bun_lockfiles&quot;: 1, &quot;lock_parser_failures&quot;: 0}
- 제한·건너뜀: 없음
- 격리 3-way 충돌 경로: README.md, next.config.mjs, package.json (작업 디렉터리 merge 미실행)
- 미검증: 팀원 코드 실행·빌드·타입 검사 / 오프라인 목록 밖 취약점 / 의미 기반 중복 / 런타임 병합 호환성

증분 검사 범위: {&quot;strategy&quot;: &quot;full&quot;, &quot;analyzed_files&quot;: [&quot;bun.lock&quot;, &quot;metadata.json&quot;, &quot;next-env.d.ts&quot;, &quot;next.config.mjs&quot;, &quot;package.json&quot;, &quot;postcss.config.mjs&quot;, &quot;scripts/dev.mjs&quot;, &quot;src/App.tsx&quot;, &quot;src/app/auth/page.tsx&quot;, &quot;src/app/coordi/page.tsx&quot;, &quot;src/app/globals.css&quot;, &quot;src/app/history/page.tsx&quot;, &quot;src/app/layout.tsx&quot;, &quot;src/app/page.tsx&quot;, &quot;src/app/preference/page.tsx&quot;, &quot;src/app/profile/page.tsx&quot;, &quot;src/app/wardrobe/page.tsx&quot;, &quot;src/components/CardIllustrations.tsx&quot;, &quot;src/components/Navbar.tsx&quot;, &quot;src/components/NextAppShell.tsx&quot;, &quot;src/types/routes.ts&quot;, &quot;src/views/AuthPage.tsx&quot;, &quot;src/views/CoordiHistoryPage.tsx&quot;, &quot;src/views/CoordiPage.tsx&quot;, &quot;src/views/HomePage.tsx&quot;, &quot;src/views/PreferencePage.tsx&quot;, &quot;src/views/ProfilePage.tsx&quot;, &quot;src/views/WardrobePage.tsx&quot;, &quot;tsconfig.json&quot;], &quot;reused_files&quot;: [], &quot;deleted_files&quot;: [], &quot;renamed_files&quot;: {}, &quot;generated_excluded&quot;: 0, &quot;bytes_read&quot;: 145973}

기능·업로드 분석 (현재 SHA 확인): Next App Router + React/TypeScript 메인 화면 / 공통 Navbar·홈 카드·검색·모바일 메뉴 / NextAppShell context와 URL/history 연동 / 일곱 route와 기능별 view 연결용 구조

미연동·한계: 코디·기록·취향·옷장·프로필·로그인은 제목/홈 복귀 중심의 placeholder / Bun lockfile은 있으나 README 설치 명령은 npm install / 실제 인증·저장·AI 호출 등 업무 기능은 다른 담당 코드와 연결 전

의존성·파일 상세: [최신 전체 검사](TEAM_INSPECTION.md).

## 장경준선배

- SHA: `fd76dfd800b5cc76e5153b434f2c8ec5164f7c85`
- 커밋: docs(ui): simplify dashboard layout and improve responsive readability
- 파일 234 / 코드 파일 24
- 변경 파일: 없음 (이전 검사 기준; 최초 검사는 전체 목록)
- 실행 규칙: {&quot;python_syntax&quot;: 20, &quot;json_syntax&quot;: 4, &quot;relative_imports&quot;: 0, &quot;dependency_manifests&quot;: 1, &quot;conflict_markers&quot;: 24, &quot;security_patterns&quot;: 24, &quot;duplicate_files&quot;: 0, &quot;js_ts_syntax&quot;: 1, &quot;generated_type_imports&quot;: 0, &quot;declared_node_modules_imports&quot;: 0, &quot;dependency_policy&quot;: 1, &quot;advisory_versions&quot;: 2, &quot;bun_lockfiles&quot;: 0, &quot;lock_parser_failures&quot;: 0}
- 제한·건너뜀: 없음
- 격리 3-way 충돌 경로: .gitignore, AGENTS.md, README.md, assets/dashboard/branches-dark.svg, assets/dashboard/branches-light.svg, assets/dashboard/history-dark.svg, assets/dashboard/history-light.svg, assets/dashboard/runner-dark.svg, assets/dashboard/runner-light.svg, assets/dashboard/runs-dark.svg, assets/dashboard/runs-light.svg, assets/dashboard/tasks-dark.svg, assets/dashboard/tasks-light.svg, assets/dashboard/tests-dark.svg, assets/dashboard/tests-light.svg, scripts/dashboard.py (작업 디렉터리 merge 미실행)
- 미검증: 팀원 코드 실행·빌드·타입 검사 / 오프라인 목록 밖 취약점 / 의미 기반 중복 / 런타임 병합 호환성

증분 검사 범위: {&quot;strategy&quot;: &quot;full&quot;, &quot;analyzed_files&quot;: [&quot;scripts/advisories.json&quot;, &quot;scripts/analysis_v2.py&quot;, &quot;scripts/checkpoint_io.py&quot;, &quot;scripts/ci_failure.py&quot;, &quot;scripts/config.json&quot;, &quot;scripts/conflicts.py&quot;, &quot;scripts/control.py&quot;, &quot;scripts/controller_policy.py&quot;, &quot;scripts/controller_publish.py&quot;, &quot;scripts/dashboard.py&quot;, &quot;scripts/freshness.py&quot;, &quot;scripts/install-local-guards.ps1&quot;, &quot;scripts/js_syntax.cjs&quot;, &quot;scripts/operations.py&quot;, &quot;scripts/persistence.py&quot;, &quot;scripts/publisher.py&quot;, &quot;scripts/refresh-now.ps1&quot;, &quot;scripts/run-scheduled.ps1&quot;, &quot;scripts/schedule_v2.py&quot;, &quot;scripts/scheduled_run.py&quot;, &quot;scripts/tooling/package-lock.json&quot;, &quot;scripts/tooling/package.json&quot;, &quot;scripts/v2_engine.py&quot;, &quot;tests/test_control.py&quot;, &quot;tests/test_controller_operations.py&quot;, &quot;tests/test_operations.py&quot;, &quot;tests/test_team_inspection.py&quot;, &quot;tests/test_v2.py&quot;], &quot;reused_files&quot;: [], &quot;deleted_files&quot;: [], &quot;renamed_files&quot;: {}, &quot;generated_excluded&quot;: 173, &quot;bytes_read&quot;: 241093}

## 조예지

- SHA: `81d8fc9474c2355c7dd05607b853bfc4073148e0`
- 커밋: Document MyStyle AI wardrobe project on 조예지
- 파일 21 / 코드 파일 9
- 변경 파일: 없음 (이전 검사 기준; 최초 검사는 전체 목록)
- 실행 규칙: {&quot;python_syntax&quot;: 0, &quot;json_syntax&quot;: 3, &quot;relative_imports&quot;: 2, &quot;dependency_manifests&quot;: 1, &quot;conflict_markers&quot;: 9, &quot;security_patterns&quot;: 9, &quot;duplicate_files&quot;: 0, &quot;js_ts_syntax&quot;: 7, &quot;generated_type_imports&quot;: 0, &quot;declared_node_modules_imports&quot;: 0, &quot;dependency_policy&quot;: 1, &quot;advisory_versions&quot;: 434, &quot;bun_lockfiles&quot;: 0, &quot;lock_parser_failures&quot;: 0}
- 제한·건너뜀: 없음
- 격리 3-way 충돌 경로: .gitignore, AGENTS.md, README.md, next.config.mjs, package.json (작업 디렉터리 merge 미실행)
- 미검증: 팀원 코드 실행·빌드·타입 검사 / 오프라인 목록 밖 취약점 / 의미 기반 중복 / 런타임 병합 호환성

증분 검사 범위: {&quot;strategy&quot;: &quot;full&quot;, &quot;analyzed_files&quot;: [&quot;app/api/scan/generate.js&quot;, &quot;app/api/scan/route.js&quot;, &quot;app/globals.css&quot;, &quot;app/home/page.js&quot;, &quot;app/layout.js&quot;, &quot;app/page.js&quot;, &quot;app/page.module.css&quot;, &quot;eslint.config.mjs&quot;, &quot;jsconfig.json&quot;, &quot;next.config.mjs&quot;, &quot;package-lock.json&quot;, &quot;package.json&quot;], &quot;reused_files&quot;: [], &quot;deleted_files&quot;: [], &quot;renamed_files&quot;: {}, &quot;generated_excluded&quot;: 0, &quot;bytes_read&quot;: 258402}

## V2 팀원 간 3-way merge 분석

작업 디렉터리 전환 없이 별도 Git 객체 DB에서 계산합니다. clean-text-merge는 런타임 호환성 보증이 아닙니다. unrelated-history는 공통 조상이 없어 일반 3-way 병합을 판정할 수 없으며, 표시한 경로는 서로 다른 내용이 겹치는 통합 위험입니다.

| 브랜치 쌍 | 결과 | 충돌·이력 단절 시 겹침 경로 | 검사 시각 |
| --- | --- | --- | --- |
| 박경은 / 박윤우 | clean-text-merge | 없음 | 2026-12-13T21:19:25+09:00 |
| 박경은 / 백수민 | unrelated-history | .gitignore, README.md | 2026-12-13T21:19:25+09:00 |
| 박경은 / 변지현 | clean-text-merge | 없음 | 2026-12-13T21:19:25+09:00 |
| 박경은 / 신선혜 | clean-text-merge | 없음 | 2026-12-13T21:19:25+09:00 |
| 박경은 / 안지민 | clean-text-merge | 없음 | 2026-12-13T21:19:25+09:00 |
| 박경은 / 이가흔 | conflict | README.md | 2026-12-13T21:19:25+09:00 |
| 박경은 / 장경준선배 | conflict | README.md, assets/dashboard/branches-dark.svg, assets/dashboard/branches-light.svg, assets/dashboard/history-dark.svg, assets/dashboard/history-light.svg, assets/dashboard/runner-dark.svg, assets/dashboard/runner-light.svg, assets/dashboard/runs-dark.svg, assets/dashboard/runs-light.svg, assets/dashboard/tasks-dark.svg, assets/dashboard/tasks-light.svg, assets/dashboard/tests-dark.svg, assets/dashboard/tests-light.svg, scripts/dashboard.py | 2026-12-13T21:19:25+09:00 |
| 박경은 / 조예지 | conflict | .gitignore, AGENTS.md, README.md | 2026-12-13T21:19:25+09:00 |
| 박윤우 / 백수민 | unrelated-history | README.md | 2026-12-13T18:28:16+09:00 |
| 박윤우 / 변지현 | identical | 없음 | 2026-12-13T18:28:16+09:00 |
| 박윤우 / 신선혜 | clean-text-merge | 없음 | 2026-12-13T18:28:16+09:00 |
| 박윤우 / 안지민 | identical | 없음 | 2026-12-13T18:28:16+09:00 |
| 박윤우 / 이가흔 | clean-text-merge | 없음 | 2026-12-13T18:28:16+09:00 |
| 박윤우 / 장경준선배 | clean-text-merge | 없음 | 2026-12-13T18:28:16+09:00 |
| 박윤우 / 조예지 | clean-text-merge | 없음 | 2026-12-13T18:28:16+09:00 |
| 백수민 / 변지현 | unrelated-history | README.md | 2026-12-13T18:28:16+09:00 |
| 백수민 / 신선혜 | unrelated-history | README.md | 2026-12-13T18:28:16+09:00 |
| 백수민 / 안지민 | unrelated-history | README.md | 2026-12-13T18:28:16+09:00 |
| 백수민 / 이가흔 | unrelated-history | README.md, bun.lock, metadata.json, package.json, src/App.tsx, tsconfig.json | 2026-12-13T18:28:16+09:00 |
| 백수민 / 장경준선배 | unrelated-history | .gitignore, README.md | 2026-12-13T18:28:16+09:00 |
| 백수민 / 조예지 | unrelated-history | .gitignore, README.md, package-lock.json, package.json | 2026-12-13T18:28:16+09:00 |
| 변지현 / 신선혜 | clean-text-merge | 없음 | 2026-12-13T18:28:16+09:00 |
| 변지현 / 안지민 | identical | 없음 | 2026-12-13T18:28:16+09:00 |
| 변지현 / 이가흔 | clean-text-merge | 없음 | 2026-12-13T18:28:16+09:00 |
| 변지현 / 장경준선배 | clean-text-merge | 없음 | 2026-12-13T18:28:16+09:00 |
| 변지현 / 조예지 | clean-text-merge | 없음 | 2026-12-13T18:28:16+09:00 |
| 신선혜 / 안지민 | clean-text-merge | 없음 | 2026-12-13T18:28:16+09:00 |
| 신선혜 / 이가흔 | clean-text-merge | 없음 | 2026-12-13T18:28:16+09:00 |
| 신선혜 / 장경준선배 | clean-text-merge | 없음 | 2026-12-13T18:28:16+09:00 |
| 신선혜 / 조예지 | clean-text-merge | 없음 | 2026-12-13T18:28:16+09:00 |
| 안지민 / 이가흔 | clean-text-merge | 없음 | 2026-12-13T18:28:16+09:00 |
| 안지민 / 장경준선배 | clean-text-merge | 없음 | 2026-12-13T18:28:16+09:00 |
| 안지민 / 조예지 | clean-text-merge | 없음 | 2026-12-13T18:28:16+09:00 |
| 이가흔 / 장경준선배 | conflict | README.md | 2026-12-13T18:28:16+09:00 |
| 이가흔 / 조예지 | conflict | README.md, next.config.mjs, package.json | 2026-12-13T18:28:16+09:00 |
| 장경준선배 / 조예지 | conflict | .gitignore, AGENTS.md, README.md | 2026-12-13T18:28:16+09:00 |
<!-- CONTROL:CENTER:END -->
