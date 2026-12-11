# 읽기 전용 브랜치 검사

<!-- CONTROL:CENTER:START -->
갱신: 2026-12-11T22:50:35+09:00

원격 목록 조회: 2026-12-11T22:02:44+09:00. main과 작업 브랜치는 팀원 수에서 제외합니다.

| 브랜치 | 구분 | SHA | 상태 | 검사 시각 | 코드 수 |
| --- | --- | --- | --- | --- | --- |
| main | 기준 | 206709f2221b | 검사 대상 코드 없음 | 2026-12-11T19:52:38+09:00 | 0 |
| 박경은 | 작업 | 8240d6fd34da | 정적 규칙 통과 | 2026-12-11T22:02:44+09:00 | 24 |
| 박윤우 | 팀원 | 206709f2221b | 검사 대상 코드 없음 | 2026-12-11T19:52:38+09:00 | 0 |
| 백수민 | 팀원 | 0240d54bcd99 | 검토 항목 발견 | 2026-12-11T19:52:38+09:00 | 11 |
| 변지현 | 팀원 | 206709f2221b | 검사 대상 코드 없음 | 2026-12-11T19:52:38+09:00 | 0 |
| 신선혜 | 팀원 | 551d2f0ebc15 | 검토 항목 발견 | 2026-12-11T19:52:38+09:00 | 12 |
| 안지민 | 팀원 | 206709f2221b | 검사 대상 코드 없음 | 2026-12-11T19:52:38+09:00 | 0 |
| 이가흔 | 팀원 | 93075ab104c1 | 검토 항목 발견 | 2026-12-11T19:52:38+09:00 | 25 |
| 장경준선배 | 팀원 | 8240d6fd34da | 정적 규칙 통과 | 2026-12-11T22:02:44+09:00 | 24 |
| 조예지 | 팀원 | 206709f2221b | 검사 대상 코드 없음 | 2026-12-11T19:52:38+09:00 | 0 |

## main

- SHA: `206709f2221b00d024949db2b7a4daf9500948bb`
- 커밋: Initial commit
- 파일 1 / 코드 파일 0
- 변경 파일: 없음 (이전 검사 기준; 최초 검사는 전체 목록)
- 실행 규칙: {&quot;python_syntax&quot;: 0, &quot;json_syntax&quot;: 0, &quot;relative_imports&quot;: 0, &quot;dependency_manifests&quot;: 0, &quot;conflict_markers&quot;: 0, &quot;security_patterns&quot;: 0, &quot;duplicate_files&quot;: 0, &quot;js_ts_syntax&quot;: 0, &quot;generated_type_imports&quot;: 0, &quot;declared_node_modules_imports&quot;: 0, &quot;dependency_policy&quot;: 0, &quot;advisory_versions&quot;: 0, &quot;bun_lockfiles&quot;: 0, &quot;lock_parser_failures&quot;: 0}
- 제한·건너뜀: 없음
- 격리 3-way 충돌 경로: 없음 (작업 디렉터리 merge 미실행)
- 미검증: 팀원 코드 실행·빌드·타입 검사 / 오프라인 목록 밖 취약점 / 의미 기반 중복 / 런타임 병합 호환성

증분 검사 범위: {&quot;strategy&quot;: &quot;full&quot;, &quot;analyzed_files&quot;: [], &quot;reused_files&quot;: [], &quot;deleted_files&quot;: [], &quot;renamed_files&quot;: {}, &quot;generated_excluded&quot;: 0, &quot;bytes_read&quot;: 0}

## 박경은

- SHA: `8240d6fd34da0ce7882140b8f03dcb5caefcd609`
- 커밋: docs: record verified controller delivery and pending operational gates
- 파일 234 / 코드 파일 24
- 변경 파일: .control-hooks/pre-push, .gitattributes, .github/workflows/control-center.yml, .github/workflows/controller-publish.yml, .gitignore, AGENTS.md, README.md, assets/dashboard/branches-dark.svg, assets/dashboard/branches-light.svg, assets/dashboard/findings-dark.svg, assets/dashboard/findings-light.svg, assets/dashboard/history-dark.svg, assets/dashboard/history-light.svg, assets/dashboard/progress-dark.svg, assets/dashboard/progress-light.svg, assets/dashboard/runner-dark.svg, assets/dashboard/runner-light.svg, assets/dashboard/runs-dark.svg, assets/dashboard/runs-light.svg, assets/dashboard/tasks-dark.svg, assets/dashboard/tasks-light.svg, assets/dashboard/tests-dark.svg, assets/dashboard/tests-light.svg, docs/AI_COMPACT.md, docs/AUTOMATION.md, docs/BRANCH_REPORT.md, docs/CHANGELOG.md, docs/CONTROLLER_REPORT.md, docs/DECISIONS.md, docs/ERROR_LOG.md, docs/FINAL_REPORT.md, docs/KNOWLEDGE.md, docs/OPERATIONS_REPORT.md, docs/PROJECT_SUMMARY.md, docs/REFRESH_PLAN.md, docs/TEAM_INSPECTION.md, docs/TEST_REPORT.md, docs/TODO.md, docs/V2_REPORT.md, docs/WORKING_SUMMARY.md, docs/archive/FINAL_REPORT.local-2026-12-10.md, docs/archive/FINAL_REPORT.local-2026-12-10.original.txt, docs/archive/README.initial.md, docs/archive/final-verification.local.json, docs/archive/remote-safety.before-publish.json, docs/daily/2026-12-10.md, docs/daily/2026-12-11.md, docs/evidence/README.preview.html, docs/evidence/actions-48554471586.log, docs/evidence/actions-48554611041.log, docs/evidence/actions-48716855516.log, docs/evidence/actions-48719425329.log, docs/evidence/actions-48724684693.log, docs/evidence/controller-verification.json, docs/evidence/dashboard-desktop-dark.png, docs/evidence/dashboard-desktop-light.png, docs/evidence/dashboard-light.png, docs/evidence/dashboard-mobile-dark.png, docs/evidence/dashboard-mobile-light.png, docs/evidence/dashboard.json, docs/evidence/file-manifest.json, docs/evidence/final-verification.json, docs/evidence/github-actions.json, docs/evidence/github-desktop-dark.png, docs/evidence/github-desktop-light.png, docs/evidence/github-mobile-dark.png, docs/evidence/github-publication.json, docs/evidence/history/approvals/1796963972995514900.json, docs/evidence/history/failures/1796965022303723100.json, docs/evidence/history/failures/1796965030790839200.json, docs/evidence/history/states/0055cbe26b38b3f0cf209652dc46d7f8df260153838680dd5bb44d22bc2524ae.json, docs/evidence/history/states/00fc4cff684d6e7f7df99785818ffd92353faa91ca5f5440808e048363b4f5ec.json, docs/evidence/history/states/02adf1e1e5912ba67f27f6ff28109f6c8ec054cdbfa881e038fc586b5d800519.json, docs/evidence/history/states/053e9b6a3028e6653051a6849714b8ce83e2f8d673fa9a0bc61fee32fb6d6ed1.json, docs/evidence/history/states/05c2580a602fec18e1f1193d9488db76291a7f84bd3f659573edcf146610ca54.json, docs/evidence/history/states/0673c671ef0979b180630dd1189422e2e7a947595e6723893d739f4c2602e05f.json, docs/evidence/history/states/173d166fb1f1dd749f4fd70d8a69514634e0c96fe0c86d91d98b78aa9a4b0c04.json, docs/evidence/history/states/1868dec76eb87128895a461adb76c153d2fc4acea3536419840db1d422f6b8dd.json, docs/evidence/history/states/1f03002bf19012e39b69c982d14d2da7b524503b0b98f9e151c6e0dccb0a0519.json, docs/evidence/history/states/1fbc459d37a67439cff9ed1ef462c7b1972511c7dc3b31df6e36ddda312a7fda.json, docs/evidence/history/states/212ae99ab04c03dbd3255d270fec8d6716ac7f8996ec58936793df9188f19f78.json, docs/evidence/history/states/22e002fcd6d5b5d03fdd8f91f03e1ca9a2c3acfc0d35a3e2cb743a56f5722d53.json, docs/evidence/history/states/230c6cdd8c30583e151855685d6429977936d3c0e99a845b96606819d97f1896.json, docs/evidence/history/states/26451a8cc1737571c67dbc287410679672f0fe5ed0b5b9cf71d359baa97f8928.json, docs/evidence/history/states/267840b5dd23cd47c8a499acc2e5e1a9f154ea3f2d2ced3b2453c9759badf869.json, docs/evidence/history/states/26ffd51cc1c824df83fc1ec9dae09a82bfb6b094d94c8d5f62795c91c8f73fe3.json, docs/evidence/history/states/2851ab77519c06bae2dd27dc88c152c2898f4fa28a2b9a6f148a2d1c5a6ca51f.json, docs/evidence/history/states/2a6875d3076a0540a63be31b0e7913db4201fc3257f8d6f10347f792d8617db0.json, docs/evidence/history/states/2d53b4f5e894a5a3b7ef50b8b1fd8f094709f6bcda535200cd36fc9df7a8e6cb.json, docs/evidence/history/states/301bd99d78a94b337df4d519080fb9870d51183f45d8440739121b314735864d.json, docs/evidence/history/states/31d77cd0c484c5c756e0c431518dcff5e0f622f06302ee65b6f35b3f7b969cca.json, docs/evidence/history/states/323e4a2a87b2a24251141eb5816434fee9497fa6a5a4bf802889cfea9f35593e.json, docs/evidence/history/states/3891acd9fb0bc1337e88072ef60e694f695b6a297d0539ff7d2f72e4e31cdd03.json, docs/evidence/history/states/42f4433a4305397d50d51a58d1c75fb63f1e4a7a300bf6deb5890b194f517889.json, docs/evidence/history/states/45b376b278068b0e6d172689e9bd0273b45f606364e116f0a3efc7864bc8e106.json, docs/evidence/history/states/46c1a1326e628bdff6f9814f6563fd570555e2f2f2ecb20c06786099f1063060.json, docs/evidence/history/states/47b526b774043f26ebf5d93ea170c89e71757f2cae81125c116895199901e335.json, docs/evidence/history/states/491d8fbb1bd77eeb6b42b1379d9eee9306e806e9b2c8a7600fd147e33588ed5f.json, docs/evidence/history/states/4a0ab4fbe385d016ca8fc40adb74c1b9a5675b239ee8685da6be2e93271f665d.json, docs/evidence/history/states/5024a59588e1737651c2de9079cb3f17c15720a32afcc3eca79c3bd37918d2fe.json, docs/evidence/history/states/5652de4f9bcf514676893c350154be2d609498fe77e707d6ae280c3156471e15.json, docs/evidence/history/states/61726199986ecfcc46aed68c078cdc5892748a292816132d5f87aef1c8d6ce3e.json, docs/evidence/history/states/642644c24e42d7fbdb176a80581c5ffc00cafafcdd7594aaaef92f6237aa991e.json, docs/evidence/history/states/6a503033fafca8b5887f29fe3e4a392c654671e7ba19eb2595f90287cd4b5ccc.json, docs/evidence/history/states/6b687af46926e10c7e7b8565f9bd43caa0a73f840e405e6247db98e8cd2fa772.json, docs/evidence/history/states/714dad9b5154f8973d16b52b2c780af644308a3acff9ad3c23b51c61889ddd56.json, docs/evidence/history/states/75174dbf2249f55e5c14223423622ee01cbb4f359745ec7d322edcafeebfae69.json, docs/evidence/history/states/76724b841b4a6d77fced4ea53f264491636add62c06211bbd5b26e0623a81a50.json, docs/evidence/history/states/7b89f9abe1e80012679b4ae0dfc8095ade75eae34598077c81e7ebaa4d372fe6.json, docs/evidence/history/states/7f91631f5a1f2556de55bf232902301ec67d702b71ec4789dcc5a402b1169c1b.json, docs/evidence/history/states/80c9307fd0c8d0ac57b69feb70b5b6099daa5e85444f43536be7f2cc949386f0.json, docs/evidence/history/states/828ed3be168b5f163ec847796cb36c5bb939d0b2051a179390841c0bf0a2595a.json, docs/evidence/history/states/83ad7009f42855ead7380058350821c84463881be17f24369a47ed73144324a5.json, docs/evidence/history/states/867d060b4107fcb53f1a5b04fe24b70c0eeb1b4c970b7d17464cc68b7ca31bac.json, docs/evidence/history/states/882bd98494ee32ca1967558ee38aa879022e29f04ee564196d9c50bcd83a28ea.json, docs/evidence/history/states/884875269918ae552ab9e72d0efd64fba40f5c004b291e3028a22dbc18034f58.json, docs/evidence/history/states/888658905c54a0df6e3cd4f77a2f3e6afc4224335160b2b7a962583f082ba944.json, docs/evidence/history/states/8888f6451e815dc334907e62cacb88755cea3d9d472d721b755eb792fb76402f.json, docs/evidence/history/states/8af0801ad1fc0971d70d743b0a566062f488dc94642edacbab590b617e2fdba5.json, docs/evidence/history/states/8e2652a69d5d522300601fc3e1252f5b7d82cf95a992a49f0870d2cfac9d0a25.json, docs/evidence/history/states/8fe090c9612766536322166a503f5c2fe96d09b6911c6c04fb2b0f2cdd681718.json, docs/evidence/history/states/9b52a6aec3d2efc719e219748542903dc467f92ee3b1bf58f2fce3a8bc0f259a.json, docs/evidence/history/states/9ccbefff4c834b96877b40b9444a4f60b7f8bd725fd6967d583b66f236d873aa.json, docs/evidence/history/states/9d685473163917df1defe6f45a06e5e5bf34f24fcc27c3d2cb4c9f109cdddb17.json, docs/evidence/history/states/9de12fb717158397cba05bd8d0bb68bbc89427b0a6889e8bcaadda408e0e89fa.json, docs/evidence/history/states/a07420199bf01396578cdcc99d8644c5c014cd92e68fde9528dc8cb241ddd1a9.json, docs/evidence/history/states/a35de2741f09f891cf70fbf0dbb1e8dce49d132c7f6e106e6e3d9656df29b1e4.json, docs/evidence/history/states/a7434161005de2afd3e7352770550a6623447cb2c78903974a8e9fb94bee880c.json, docs/evidence/history/states/b18fe57a8d29fb4b9546328588f3e6e123980975d45295e244e5f06d219629a6.json, docs/evidence/history/states/b51cbd10e8f5f139a5016babce0f1588d4ca33338160c37ce3590bc95014b5f0.json, docs/evidence/history/states/bad4d7422d928aaa8eb8384fffb2debda21b3d3aa6f1df89ab8b6d8508d659f9.json, docs/evidence/history/states/bd8ac273906c2c75d8c2bbdbeadc12582526c3e5cb2cb812d780f25d14449ce0.json, docs/evidence/history/states/bf830ac41b3455594909bd9d19afde1fac72355c29dff50f9a13a9198adb8dd3.json, docs/evidence/history/states/c57c168e564f67c7a7539cfc1e50b782de45e5d0587543db5853c32879dc47c9.json, docs/evidence/history/states/c73198852cfa3f4db58a845c51a76aafdb21ace1c67d0b07a1a61389d2666edc.json, docs/evidence/history/states/ca6819879dd31cbae3a14e676f13c9abee9a3ae6123eba742d269fd68d0ee40c.json, docs/evidence/history/states/cb816c5e42bed31c2574caef53eb53f9d224d4243bfe740ef7dbf9ccd051b7c1.json, docs/evidence/history/states/ccaf41b61ff35a6ba3f04903ed2293b2365ac4d06bcca02f999bec1ddca3ab2f.json, docs/evidence/history/states/cde579c3beeff08283107ca4d9bc53d8f059a52748bfed3dc61d5269f5cc9118.json, docs/evidence/history/states/cfba1146bb5ff7dec55d96c6dd4ed604aa990111f31f13b47676c3a655bb48e9.json, docs/evidence/history/states/d3e51a9044b466845ad10af2f3642d478a3fd0bb21473e23cefdaa35b2a55fce.json, docs/evidence/history/states/d49148da425d760c25833ca5057a3586d8d8202a156e410f06b73a861ea25f2d.json, docs/evidence/history/states/d4db61a0ee1edf15647abb6294eeb14a2f9caf16017bc3042fafe3fcf2907054.json, docs/evidence/history/states/d5333acba6e838ca085b53d1c8c0618d33e8fa025268e913803cf34422bf3215.json, docs/evidence/history/states/d5876b571a1bd91ff1f3a9b1b8defa0a369c71acdfdbb7b94521ab6ec5701f0f.json, docs/evidence/history/states/dc6fee344721ffe8017835e894d690e53c736c2ec81ae0b2afd151d6852142cf.json, docs/evidence/history/states/deb8ebbb3b1b7f7dca28bacb15139ce4db4a9ac827f186ed1013dd2d1f961176.json, docs/evidence/history/states/e38d4f388b893981f5db446986d0cfded463d8810df87046cd7d5031be7d2ace.json, docs/evidence/history/states/e4b2f6afdbd9bbb262f2e2d2e80a7444c0f47440f3d6b6629a4be587efed024f.json, docs/evidence/history/states/e824d62e6910002cdae48f734e42964cb04a9e9782200cabba008a25d6bdbb70.json, docs/evidence/history/states/ecdfefdf4cbbcc2d4b5dc9da5d0107f4e2d06c39228ea00a8c046eaa68570f57.json, docs/evidence/history/states/ed14dd4440d17a61193d0e855a67f63bf08162d5dc5a1d98ae9a8ea6d4c54063.json, docs/evidence/history/states/ef94a515df4163f5e440d5f6869f735405e020b4fba35bdba795f045d8235b09.json, docs/evidence/history/states/f05ca49301bfe6d3b0a7e5b74bdc48569feb2687cd4bc42facd5ab547091dc37.json, docs/evidence/history/states/f59c0ca39caa394ea69dd982da001c825b1668f9492710c8965e147f3c1573d5.json, docs/evidence/history/states/f6f9f4070aef40053b5aa1dd1e6518cae34bb383feb2fe6fc27d00e731e0cacf.json, docs/evidence/history/states/fa71b201732842eb6d191a96bbd27de76cb034962ed04919eaa7d1da112d5ac9.json, docs/evidence/history/states/fd516a4b6eb8a7a28bece92d88b0577293c13a6a3cb744ce0e1263d23593847c.json, docs/evidence/history/tasks/1796912671162249900.json, docs/evidence/history/transactions/1796965022028136600.json, docs/evidence/history/transactions/1796965030525356300.json, docs/evidence/operations-followup-tests.txt, docs/evidence/operations-verification.json, docs/evidence/pre-push.json, docs/evidence/remote-before.json, docs/evidence/remote-safety.json, docs/evidence/state.json, docs/evidence/tasks.json, docs/evidence/team-actions.json, docs/evidence/team-analysis.json, docs/evidence/team-inspection-verification.json, docs/evidence/tests-20261210-220402.txt, docs/evidence/tests-20261210-220514.txt, docs/evidence/tests-20261210-220820.txt, docs/evidence/tests-20261210-220926.txt, docs/evidence/tests-20261210-221449.txt, docs/evidence/tests-20261210-221535.txt, docs/evidence/tests-20261210-222112.txt, docs/evidence/tests-20261210-232058.txt, docs/evidence/tests-20261210-232242.txt, docs/evidence/tests-20261211-133706.txt, docs/evidence/tests-20261211-134150.txt, docs/evidence/tests-20261211-134340.txt, docs/evidence/tests-20261211-134931.txt, docs/evidence/tests-20261211-135252.txt, docs/evidence/tests-20261211-135351.txt, docs/evidence/tests-20261211-135521.txt, docs/evidence/tests-20261211-141035.txt, docs/evidence/tests-20261211-141359.txt, docs/evidence/tests-20261211-142145.txt, docs/evidence/tests-20261211-145034.txt, docs/evidence/tests-20261211-145628.txt, docs/evidence/tests-20261211-194335.txt, docs/evidence/v2-actionlint.json, docs/evidence/v2-design.json, docs/evidence/v2-file-manifest.json, docs/evidence/v2-publish-plan.json, docs/evidence/v2-verification.json, docs/evidence/visual-review.json, docs/examples/external-controller.yml, docs/raw/CONTROLLER_REQUEST.md, docs/raw/IMPLEMENTATION.md, docs/raw/OPERATIONS_REQUEST.md, docs/raw/PUBLISH_APPROVAL.md, docs/raw/TEAM_SCAN_APPROVAL.md, docs/raw/V2_IMPLEMENTATION.md, scripts/advisories.json, scripts/analysis_v2.py, scripts/checkpoint_io.py, scripts/ci_failure.py, scripts/config.json, scripts/conflicts.py, scripts/control.py, scripts/controller_policy.py, scripts/controller_publish.py, scripts/dashboard.py, scripts/freshness.py, scripts/install-local-guards.ps1, scripts/js_syntax.cjs, scripts/operations.py, scripts/persistence.py, scripts/publisher.py, scripts/refresh-now.ps1, scripts/run-scheduled.ps1, scripts/schedule_v2.py, scripts/scheduled_run.py, scripts/tooling/package-lock.json, scripts/tooling/package.json, scripts/v2_engine.py, tests/test_control.py, tests/test_controller_operations.py, tests/test_operations.py, tests/test_team_inspection.py, tests/test_v2.py (이전 검사 기준; 최초 검사는 전체 목록)
- 실행 규칙: {&quot;python_syntax&quot;: 20, &quot;json_syntax&quot;: 4, &quot;relative_imports&quot;: 0, &quot;dependency_manifests&quot;: 1, &quot;conflict_markers&quot;: 24, &quot;security_patterns&quot;: 24, &quot;duplicate_files&quot;: 0, &quot;js_ts_syntax&quot;: 1, &quot;generated_type_imports&quot;: 0, &quot;declared_node_modules_imports&quot;: 0, &quot;dependency_policy&quot;: 1, &quot;advisory_versions&quot;: 2, &quot;bun_lockfiles&quot;: 0, &quot;lock_parser_failures&quot;: 0}
- 제한·건너뜀: 없음
- 격리 3-way 충돌 경로: README.md (작업 디렉터리 merge 미실행)
- 미검증: 팀원 코드 실행·빌드·타입 검사 / 오프라인 목록 밖 취약점 / 의미 기반 중복 / 런타임 병합 호환성

증분 검사 범위: {&quot;strategy&quot;: &quot;incremental&quot;, &quot;analyzed_files&quot;: [&quot;scripts/advisories.json&quot;, &quot;scripts/analysis_v2.py&quot;, &quot;scripts/checkpoint_io.py&quot;, &quot;scripts/ci_failure.py&quot;, &quot;scripts/config.json&quot;, &quot;scripts/conflicts.py&quot;, &quot;scripts/control.py&quot;, &quot;scripts/controller_policy.py&quot;, &quot;scripts/controller_publish.py&quot;, &quot;scripts/dashboard.py&quot;, &quot;scripts/freshness.py&quot;, &quot;scripts/install-local-guards.ps1&quot;, &quot;scripts/js_syntax.cjs&quot;, &quot;scripts/operations.py&quot;, &quot;scripts/persistence.py&quot;, &quot;scripts/publisher.py&quot;, &quot;scripts/refresh-now.ps1&quot;, &quot;scripts/run-scheduled.ps1&quot;, &quot;scripts/schedule_v2.py&quot;, &quot;scripts/scheduled_run.py&quot;, &quot;scripts/tooling/package-lock.json&quot;, &quot;scripts/tooling/package.json&quot;, &quot;scripts/v2_engine.py&quot;, &quot;tests/test_control.py&quot;, &quot;tests/test_controller_operations.py&quot;, &quot;tests/test_operations.py&quot;, &quot;tests/test_team_inspection.py&quot;, &quot;tests/test_v2.py&quot;], &quot;reused_files&quot;: [], &quot;deleted_files&quot;: [], &quot;renamed_files&quot;: {}, &quot;generated_excluded&quot;: 173, &quot;bytes_read&quot;: 225423}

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

- SHA: `551d2f0ebc15c4e8c5385e5f8f8991c58000aca8`
- 커밋: 팔둘레·신발 사이즈 입력 추가
- 파일 24 / 코드 파일 12
- 변경 파일: 없음 (이전 검사 기준; 최초 검사는 전체 목록)
- 실행 규칙: {&quot;python_syntax&quot;: 0, &quot;json_syntax&quot;: 3, &quot;relative_imports&quot;: 11, &quot;dependency_manifests&quot;: 1, &quot;conflict_markers&quot;: 12, &quot;security_patterns&quot;: 12, &quot;duplicate_files&quot;: 0, &quot;js_ts_syntax&quot;: 7, &quot;generated_type_imports&quot;: 0, &quot;declared_node_modules_imports&quot;: 0, &quot;dependency_policy&quot;: 1, &quot;advisory_versions&quot;: 70, &quot;bun_lockfiles&quot;: 0, &quot;lock_parser_failures&quot;: 0}
- 제한·건너뜀: 없음
- 격리 3-way 충돌 경로: 없음 (작업 디렉터리 merge 미실행)
- 미검증: 팀원 코드 실행·빌드·타입 검사 / 오프라인 목록 밖 취약점 / 의미 기반 중복 / 런타임 병합 호환성

증분 검사 범위: {&quot;strategy&quot;: &quot;full&quot;, &quot;analyzed_files&quot;: [&quot;body-info-form/.oxlintrc.json&quot;, &quot;body-info-form/index.html&quot;, &quot;body-info-form/package-lock.json&quot;, &quot;body-info-form/package.json&quot;, &quot;body-info-form/src/App.css&quot;, &quot;body-info-form/src/App.jsx&quot;, &quot;body-info-form/src/components/BodyFigure.css&quot;, &quot;body-info-form/src/components/BodyFigure.jsx&quot;, &quot;body-info-form/src/components/BodyInfoForm.css&quot;, &quot;body-info-form/src/components/BodyInfoForm.jsx&quot;, &quot;body-info-form/src/constants/body.js&quot;, &quot;body-info-form/src/index.css&quot;, &quot;body-info-form/src/main.jsx&quot;, &quot;body-info-form/src/utils/bodySize.js&quot;, &quot;body-info-form/vite.config.js&quot;], &quot;reused_files&quot;: [], &quot;deleted_files&quot;: [], &quot;renamed_files&quot;: {}, &quot;generated_excluded&quot;: 0, &quot;bytes_read&quot;: 98544}

기능·업로드 분석 (현재 SHA 확인): body-info-form 하위 React/Vite 프로젝트 / 키·몸무게·성별 및 어깨·허벅지·가슴·허리·팔·신발 치수 입력 / cm/mm 범위·슬라이더·직접 입력, 추정치 계산 / SVG 체형 실시간 미리보기와 제출 JSON 표시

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
- 격리 3-way 충돌 경로: README.md (작업 디렉터리 merge 미실행)
- 미검증: 팀원 코드 실행·빌드·타입 검사 / 오프라인 목록 밖 취약점 / 의미 기반 중복 / 런타임 병합 호환성

증분 검사 범위: {&quot;strategy&quot;: &quot;full&quot;, &quot;analyzed_files&quot;: [&quot;bun.lock&quot;, &quot;metadata.json&quot;, &quot;next-env.d.ts&quot;, &quot;next.config.mjs&quot;, &quot;package.json&quot;, &quot;postcss.config.mjs&quot;, &quot;scripts/dev.mjs&quot;, &quot;src/App.tsx&quot;, &quot;src/app/auth/page.tsx&quot;, &quot;src/app/coordi/page.tsx&quot;, &quot;src/app/globals.css&quot;, &quot;src/app/history/page.tsx&quot;, &quot;src/app/layout.tsx&quot;, &quot;src/app/page.tsx&quot;, &quot;src/app/preference/page.tsx&quot;, &quot;src/app/profile/page.tsx&quot;, &quot;src/app/wardrobe/page.tsx&quot;, &quot;src/components/CardIllustrations.tsx&quot;, &quot;src/components/Navbar.tsx&quot;, &quot;src/components/NextAppShell.tsx&quot;, &quot;src/types/routes.ts&quot;, &quot;src/views/AuthPage.tsx&quot;, &quot;src/views/CoordiHistoryPage.tsx&quot;, &quot;src/views/CoordiPage.tsx&quot;, &quot;src/views/HomePage.tsx&quot;, &quot;src/views/PreferencePage.tsx&quot;, &quot;src/views/ProfilePage.tsx&quot;, &quot;src/views/WardrobePage.tsx&quot;, &quot;tsconfig.json&quot;], &quot;reused_files&quot;: [], &quot;deleted_files&quot;: [], &quot;renamed_files&quot;: {}, &quot;generated_excluded&quot;: 0, &quot;bytes_read&quot;: 145973}

기능·업로드 분석 (현재 SHA 확인): Next App Router + React/TypeScript 메인 화면 / 공통 Navbar·홈 카드·검색·모바일 메뉴 / NextAppShell context와 URL/history 연동 / 일곱 route와 기능별 view 연결용 구조

미연동·한계: 코디·기록·취향·옷장·프로필·로그인은 제목/홈 복귀 중심의 placeholder / Bun lockfile은 있으나 README 설치 명령은 npm install / 실제 인증·저장·AI 호출 등 업무 기능은 다른 담당 코드와 연결 전

의존성·파일 상세: [최신 전체 검사](TEAM_INSPECTION.md).

## 장경준선배

- SHA: `8240d6fd34da0ce7882140b8f03dcb5caefcd609`
- 커밋: docs: record verified controller delivery and pending operational gates
- 파일 234 / 코드 파일 24
- 변경 파일: README.md, assets/dashboard/history-dark.svg, assets/dashboard/history-light.svg, assets/dashboard/runs-dark.svg, assets/dashboard/runs-light.svg, docs/AI_COMPACT.md, docs/BRANCH_REPORT.md, docs/CONTROLLER_REPORT.md, docs/ERROR_LOG.md, docs/TEST_REPORT.md, docs/TODO.md, docs/WORKING_SUMMARY.md, docs/daily/2026-12-11.md, docs/evidence/controller-verification.json, docs/evidence/dashboard.json, docs/evidence/file-manifest.json, docs/evidence/history/states/0673c671ef0979b180630dd1189422e2e7a947595e6723893d739f4c2602e05f.json, docs/evidence/history/states/3891acd9fb0bc1337e88072ef60e694f695b6a297d0539ff7d2f72e4e31cdd03.json, docs/evidence/history/states/491d8fbb1bd77eeb6b42b1379d9eee9306e806e9b2c8a7600fd147e33588ed5f.json, docs/evidence/history/states/80c9307fd0c8d0ac57b69feb70b5b6099daa5e85444f43536be7f2cc949386f0.json, docs/evidence/history/states/f59c0ca39caa394ea69dd982da001c825b1668f9492710c8965e147f3c1573d5.json, docs/evidence/pre-push.json, docs/evidence/state.json (이전 검사 기준; 최초 검사는 전체 목록)
- 실행 규칙: {&quot;python_syntax&quot;: 0, &quot;json_syntax&quot;: 2, &quot;relative_imports&quot;: 0, &quot;dependency_manifests&quot;: 1, &quot;conflict_markers&quot;: 0, &quot;security_patterns&quot;: 0, &quot;duplicate_files&quot;: 0, &quot;js_ts_syntax&quot;: 0, &quot;generated_type_imports&quot;: 0, &quot;declared_node_modules_imports&quot;: 0, &quot;dependency_policy&quot;: 1, &quot;advisory_versions&quot;: 2, &quot;bun_lockfiles&quot;: 0, &quot;lock_parser_failures&quot;: 0}
- 제한·건너뜀: 없음
- 격리 3-way 충돌 경로: README.md (작업 디렉터리 merge 미실행)
- 미검증: 팀원 코드 실행·빌드·타입 검사 / 오프라인 목록 밖 취약점 / 의미 기반 중복 / 런타임 병합 호환성

증분 검사 범위: {&quot;strategy&quot;: &quot;incremental&quot;, &quot;analyzed_files&quot;: [&quot;scripts/tooling/package-lock.json&quot;, &quot;scripts/tooling/package.json&quot;], &quot;reused_files&quot;: [&quot;scripts/advisories.json&quot;, &quot;scripts/analysis_v2.py&quot;, &quot;scripts/checkpoint_io.py&quot;, &quot;scripts/ci_failure.py&quot;, &quot;scripts/config.json&quot;, &quot;scripts/conflicts.py&quot;, &quot;scripts/control.py&quot;, &quot;scripts/controller_policy.py&quot;, &quot;scripts/controller_publish.py&quot;, &quot;scripts/dashboard.py&quot;, &quot;scripts/freshness.py&quot;, &quot;scripts/install-local-guards.ps1&quot;, &quot;scripts/js_syntax.cjs&quot;, &quot;scripts/operations.py&quot;, &quot;scripts/persistence.py&quot;, &quot;scripts/publisher.py&quot;, &quot;scripts/refresh-now.ps1&quot;, &quot;scripts/run-scheduled.ps1&quot;, &quot;scripts/schedule_v2.py&quot;, &quot;scripts/scheduled_run.py&quot;, &quot;scripts/v2_engine.py&quot;, &quot;tests/test_control.py&quot;, &quot;tests/test_controller_operations.py&quot;, &quot;tests/test_operations.py&quot;, &quot;tests/test_team_inspection.py&quot;, &quot;tests/test_v2.py&quot;], &quot;deleted_files&quot;: [], &quot;renamed_files&quot;: {}, &quot;generated_excluded&quot;: 173, &quot;bytes_read&quot;: 943}

## 조예지

- SHA: `206709f2221b00d024949db2b7a4daf9500948bb`
- 커밋: Initial commit
- 파일 1 / 코드 파일 0
- 변경 파일: 없음 (이전 검사 기준; 최초 검사는 전체 목록)
- 실행 규칙: {&quot;python_syntax&quot;: 0, &quot;json_syntax&quot;: 0, &quot;relative_imports&quot;: 0, &quot;dependency_manifests&quot;: 0, &quot;conflict_markers&quot;: 0, &quot;security_patterns&quot;: 0, &quot;duplicate_files&quot;: 0, &quot;js_ts_syntax&quot;: 0, &quot;generated_type_imports&quot;: 0, &quot;declared_node_modules_imports&quot;: 0, &quot;dependency_policy&quot;: 0, &quot;advisory_versions&quot;: 0, &quot;bun_lockfiles&quot;: 0, &quot;lock_parser_failures&quot;: 0}
- 제한·건너뜀: 없음
- 격리 3-way 충돌 경로: 없음 (작업 디렉터리 merge 미실행)
- 미검증: 팀원 코드 실행·빌드·타입 검사 / 오프라인 목록 밖 취약점 / 의미 기반 중복 / 런타임 병합 호환성

증분 검사 범위: {&quot;strategy&quot;: &quot;full&quot;, &quot;analyzed_files&quot;: [], &quot;reused_files&quot;: [], &quot;deleted_files&quot;: [], &quot;renamed_files&quot;: {}, &quot;generated_excluded&quot;: 0, &quot;bytes_read&quot;: 0}

## V2 팀원 간 3-way merge 분석

작업 디렉터리 전환 없이 별도 Git 객체 DB에서 계산합니다. clean-text-merge는 런타임 호환성 보증이 아닙니다. unrelated-history는 공통 조상이 없어 일반 3-way 병합을 판정할 수 없으며, 표시한 경로는 서로 다른 내용이 겹치는 통합 위험입니다.

| 브랜치 쌍 | 결과 | 충돌·이력 단절 시 겹침 경로 | 검사 시각 |
| --- | --- | --- | --- |
| 박경은 / 박윤우 | clean-text-merge | 없음 | 2026-12-11T22:02:46+09:00 |
| 박경은 / 백수민 | unrelated-history | .gitignore, README.md | 2026-12-11T22:02:46+09:00 |
| 박경은 / 변지현 | clean-text-merge | 없음 | 2026-12-11T22:02:46+09:00 |
| 박경은 / 신선혜 | clean-text-merge | 없음 | 2026-12-11T22:02:46+09:00 |
| 박경은 / 안지민 | clean-text-merge | 없음 | 2026-12-11T22:02:46+09:00 |
| 박경은 / 이가흔 | conflict | README.md | 2026-12-11T22:02:46+09:00 |
| 박경은 / 장경준선배 | identical | 없음 | 2026-12-11T22:02:46+09:00 |
| 박경은 / 조예지 | clean-text-merge | 없음 | 2026-12-11T22:02:46+09:00 |
| 박윤우 / 백수민 | unrelated-history | README.md | 2026-12-11T19:52:49+09:00 |
| 박윤우 / 변지현 | identical | 없음 | 2026-12-11T19:52:49+09:00 |
| 박윤우 / 신선혜 | clean-text-merge | 없음 | 2026-12-11T19:52:50+09:00 |
| 박윤우 / 안지민 | identical | 없음 | 2026-12-11T19:52:50+09:00 |
| 박윤우 / 이가흔 | clean-text-merge | 없음 | 2026-12-11T19:52:50+09:00 |
| 박윤우 / 장경준선배 | clean-text-merge | 없음 | 2026-12-11T22:02:46+09:00 |
| 박윤우 / 조예지 | identical | 없음 | 2026-12-11T19:52:50+09:00 |
| 백수민 / 변지현 | unrelated-history | README.md | 2026-12-11T19:52:50+09:00 |
| 백수민 / 신선혜 | unrelated-history | README.md | 2026-12-11T19:52:50+09:00 |
| 백수민 / 안지민 | unrelated-history | README.md | 2026-12-11T19:52:50+09:00 |
| 백수민 / 이가흔 | unrelated-history | README.md, bun.lock, metadata.json, package.json, src/App.tsx, tsconfig.json | 2026-12-11T19:52:51+09:00 |
| 백수민 / 장경준선배 | unrelated-history | .gitignore, README.md | 2026-12-11T22:02:46+09:00 |
| 백수민 / 조예지 | unrelated-history | README.md | 2026-12-11T19:52:51+09:00 |
| 변지현 / 신선혜 | clean-text-merge | 없음 | 2026-12-11T19:52:51+09:00 |
| 변지현 / 안지민 | identical | 없음 | 2026-12-11T19:52:51+09:00 |
| 변지현 / 이가흔 | clean-text-merge | 없음 | 2026-12-11T19:52:51+09:00 |
| 변지현 / 장경준선배 | clean-text-merge | 없음 | 2026-12-11T22:02:46+09:00 |
| 변지현 / 조예지 | identical | 없음 | 2026-12-11T19:52:52+09:00 |
| 신선혜 / 안지민 | clean-text-merge | 없음 | 2026-12-11T19:52:52+09:00 |
| 신선혜 / 이가흔 | clean-text-merge | 없음 | 2026-12-11T19:52:52+09:00 |
| 신선혜 / 장경준선배 | clean-text-merge | 없음 | 2026-12-11T22:02:46+09:00 |
| 신선혜 / 조예지 | clean-text-merge | 없음 | 2026-12-11T19:52:53+09:00 |
| 안지민 / 이가흔 | clean-text-merge | 없음 | 2026-12-11T19:52:53+09:00 |
| 안지민 / 장경준선배 | clean-text-merge | 없음 | 2026-12-11T22:02:46+09:00 |
| 안지민 / 조예지 | identical | 없음 | 2026-12-11T19:52:53+09:00 |
| 이가흔 / 장경준선배 | conflict | README.md | 2026-12-11T22:02:46+09:00 |
| 이가흔 / 조예지 | clean-text-merge | 없음 | 2026-12-11T19:52:54+09:00 |
| 장경준선배 / 조예지 | clean-text-merge | 없음 | 2026-12-11T22:02:46+09:00 |
<!-- CONTROL:CENTER:END -->
