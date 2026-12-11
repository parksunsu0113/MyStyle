"""Actual-upload regressions. Fixtures are disposable; no teammate source executes."""
import copy
from pathlib import Path
import sys
import unittest
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1] / 'scripts'))
import control as c
import analysis_v2 as a
import dashboard as d
from conflicts import merge_pair
from v2_engine import reconcile_v2
from test_v2 import workspace,init,commit,raw,scan

class ActualUploadRegressions(unittest.TestCase):
    def test_large_bun_jsonc_response_is_fully_flushed_on_pipes(self):
        import json
        packages={f'package-{i}':[f'package-{i}@1.0.0','',{},'x'*120] for i in range(1600)}
        source=json.dumps({'packages':packages})
        self.assertGreater(len(source),200000)
        parsed=a.jsonc_data(source)
        self.assertEqual(len(parsed['packages']),1600)

    def test_parser_transport_failure_is_not_a_team_syntax_error(self):
        sources={'package.json':'{"dependencies":{"react":"1.0.0"}}','bun.lock':'{}'}
        with patch.object(a,'jsonc_data',side_effect=RuntimeError('truncated pipe')):
            found,checks=a.dependency_findings('fixture','a'*40,sources,set(sources))
        self.assertEqual(checks['lock_parser_failures'],1)
        self.assertNotIn('invalid-bun-lock',{f['type'] for f in found})

    def test_python_rule_literals_are_not_executed_commands(self):
        source='note = "eval(input)"\npattern = r"curl anything | bash"\n'
        found,_,_,_=a.analyze_selected('fixture','a'*40,{'a.py':source},{},{'a.py'})
        self.assertFalse(found)
        source='import subprocess\nsubprocess.run("curl example | sh", shell=True)\n'
        found,_,_,_=a.analyze_selected('fixture','a'*40,{'a.py':source},{},{'a.py'})
        self.assertTrue({'dynamic-execution','remote-shell-pipe'} <= {f['type'] for f in found})

    def test_freshness_does_not_loop_on_own_report_only_commit(self):
        import freshness
        with workspace() as root:
            before=init(root)
            (root / 'README.md').write_text('report update',encoding='utf-8')
            after=commit(root)
            state=c.initial_state()
            state.update(remote_heads={c.BRANCH:before,'team':before},inventory_at=c.now())
            c.atomic(root / 'docs/evidence/state.json',state)
            with patch.object(freshness,'remote_heads',return_value={c.BRANCH:after,'team':before}):
                result=freshness.check(root,{})
            self.assertFalse(result['refresh_required'])
            self.assertEqual(len(result['ignored_self_report_changes']),1)

    def test_freshness_detects_new_commit_without_writing_state(self):
        from freshness import check
        with workspace() as root:
            state=c.initial_state()
            state.update(remote_heads={c.BRANCH:'a','team':'old'},inventory_at=c.now())
            c.atomic(root / 'docs/evidence/state.json',state)
            before=(root / 'docs/evidence/state.json').read_bytes()
            with patch.object(c,'remote_heads',return_value={c.BRANCH:'a','team':'new'}):
                # freshness imports the function at module load; patch that read boundary.
                import freshness
                with patch.object(freshness,'remote_heads',return_value={c.BRANCH:'a','team':'new'}):
                    result=check(root,{})
            self.assertTrue(result['refresh_required'])
            self.assertEqual(result['changed_refs'][0]['branch'],'team')
            self.assertEqual((root / 'docs/evidence/state.json').read_bytes(),before)

    def test_unrelated_root_full_scan_continues_without_checkout(self):
        with workspace() as root:
            initial=init(root)
            raw(root,'checkout','--orphan','independent')
            (root / 'README.md').write_text('independent project',encoding='utf-8')
            (root / 'app.ts').write_text('const value: number = 1;',encoding='utf-8')
            independent=commit(root)
            raw(root,'checkout',c.BRANCH)
            before=raw(root,'rev-parse','HEAD')
            result=merge_pair(root,initial,independent)
            self.assertEqual(result['status'],'unrelated-history')
            self.assertIn('README.md',result['different_content_paths'])
            state=c.initial_state()
            run=scan(root,state,heads={c.BRANCH:initial,'team':independent,'main':initial},rescan=True)
            self.assertEqual(run['status'],'success')
            self.assertEqual(len(run['checked']),3)
            self.assertEqual(state['branches']['team']['code_files'],1)
            self.assertEqual(raw(root,'rev-parse','HEAD'),before)
            self.assertEqual(raw(root,'branch','--show-current'),c.BRANCH)

    def test_bad_object_is_not_falsely_classified_as_unrelated(self):
        with workspace() as root:
            sha=init(root)
            result=merge_pair(root,sha,'0'*40)
            self.assertEqual(result['status'],'unverified')
            self.assertNotEqual(result.get('returncode'),1)

    def test_rescan_bypasses_branch_and_conflict_caches(self):
        with workspace() as root:
            init(root)
            state=c.initial_state()
            scan(root,state)
            import conflicts
            with patch.object(conflicts,'merge_pair',wraps=conflicts.merge_pair) as calculate:
                run=scan(root,state,rescan=True)
                self.assertTrue(calculate.called)
            self.assertEqual(run['cached'],[])
            self.assertTrue(run['force_full_rescan'])
            self.assertFalse(run['persistent_cache_used'])
            self.assertTrue(all(v['strategy']=='full' and not v['reused_files'] for v in run['file_coverage'].values()))

    def test_declaration_file_import_is_a_real_resolved_file(self):
        sources={'src/Map.tsx':"import type { Map } from './types/kakao';"}
        found,_,_,_=a.analyze_selected('fixture','a'*40,sources,{},set(sources)|{'src/types/kakao.d.ts'})
        self.assertFalse(any(f['type']=='missing-relative-import' for f in found))
        found,checks,_,_=a.analyze_selected('fixture','a'*40,{'scripts/tool.cjs':"require('./tooling/node_modules/typescript');"},
                                          {'scripts/tooling/package.json':'{"dependencies":{"typescript":"5.9.3"}}'},
                                          {'scripts/tool.cjs','scripts/tooling/package.json'})
        self.assertFalse(any(f['type']=='missing-relative-import' for f in found))
        self.assertEqual(checks['declared_node_modules_imports'],1)

    def test_next_generated_types_are_reported_as_unverified_not_missing(self):
        source='import "./.next/dev/types/routes.d.ts";\nimport "./.next/dev/types/root-params.d.ts";'
        found,checks,_,_=a.analyze_selected('fixture','a'*40,{'next-env.d.ts':source},{},{'next-env.d.ts'})
        self.assertFalse(found)
        self.assertEqual(checks['generated_type_imports'],2)
        found,_,_,_=a.analyze_selected('fixture','a'*40,{'next-env.d.ts':"import './truly-missing';"},{},{'next-env.d.ts'})
        self.assertTrue(any(f['type']=='missing-relative-import' for f in found))

    def test_bun_jsonc_lockfile_is_not_reported_missing(self):
        sources={'package.json':'{"dependencies":{"react":"^19.0.0"}}',
                 'bun.lock':'{"lockfileVersion":2,"packages":{"react":["react@19.0.1", "", {}, "hash"],},}'}
        found,checks=a.dependency_findings('fixture','a'*40,sources,set(sources))
        self.assertFalse(found)
        self.assertEqual(checks['bun_lockfiles'],1)
        self.assertEqual(checks['advisory_versions'],1)

    def test_rule_correction_is_not_counted_as_teammate_bug_fix(self):
        state=c.initial_state()
        issue=c.finding('team','a','package.json',1,'missing-lockfile','missing',verified=False)
        c.reconcile(state,'team','a',[copy.deepcopy(issue)],True,'first')
        reconcile_v2(state,'team','a',[],True,'second')
        self.assertEqual(state['findings'][0]['status'],'dismissed')
        metrics=d.metrics(state,[])
        self.assertEqual((metrics['errors'],metrics['resolved'],metrics['unresolved']),(0,0,0))
        infrastructure=c.finding('other','a','bun.lock',1,'lock-parser-unavailable','transport',verified=False)
        c.reconcile(state,'other','a',[infrastructure],True,'first')
        reconcile_v2(state,'other','a',[],True,'second')
        self.assertEqual(state['findings'][-1]['status'],'dismissed')

    def test_manual_static_review_is_not_resolved_by_unrelated_scanner_rules(self):
        state=c.initial_state()
        issue=c.finding('team','a','server.ts',1,'manual-security-review','review',verified=False)
        issue['origin']='AI-static-review'
        c.reconcile(state,'team','a',[issue],True,'first')
        c.reconcile(state,'team','b',[],True,'second')
        self.assertEqual(state['findings'][0]['status'],'open')
        self.assertTrue(state['findings'][0]['needs_revalidation'])

if __name__=='__main__': unittest.main()
