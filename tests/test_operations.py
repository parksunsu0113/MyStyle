"""Operating ticks and publication boundaries; all Git writes are disposable fixtures."""
import copy
from datetime import datetime, timedelta
import json
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import control as c
import dashboard as d
import operations as ops
import publisher
import checkpoint_io
import persistence
from test_v2 import workspace, skeleton, commit, raw, scan, CONFIG

STAMP = datetime(2026, 12, 11, 14, 0, tzinfo=c.KST)


class OperationsTests(unittest.TestCase):
    def test_retry_journals_do_not_overwrite_when_clock_resolution_collides(self):
        with workspace() as root:
            with patch.object(persistence.time,'time_ns',return_value=123456789):
                first=persistence.journal(root,'attempts',{'status':'failed','attempt':1})
                second=persistence.journal(root,'attempts',{'status':'recovered','attempt':2})
            self.assertNotEqual(first,second)
            self.assertEqual(c.read_json(root/first)['status'],'failed')
            self.assertEqual(c.read_json(root/second)['status'],'recovered')

    def setup_tick(self, root):
        state = skeleton(root)
        (root / 'app.py').write_text('value = 1\n', encoding='utf-8')
        sha = commit(root)
        heads = {c.BRANCH: sha, 'main': sha, 'team': sha}
        scan(root, state, heads=heads)
        c.save(root, state)
        d.render(root, state, CONFIG)
        schedule = {'initialized_at': '2026-12-11T09:00:00+09:00', 'last_success_slot': '2026-12-11T09',
                    'slots': {'2026-12-11T09': {'status': 'done'}}}
        ops.write_checkpoint(root, {'source_signature': ops.source_signature(root), 'state': state, 'schedule': schedule})
        return state, heads

    def tick(self, root, heads, **kwargs):
        def inspect(root, state, config, rescan=False):
            return scan(root, state, heads=heads, config=config, rescan=rescan)
        return ops.tick(root, CONFIG, stamp=kwargs.pop('stamp', STAMP), scanner=kwargs.pop('scanner', inspect),
                        heads_reader=lambda _: heads, sleep=lambda _: None, **kwargs)

    def test_unchanged_poll_does_not_render_or_mutate_any_report(self):
        with workspace() as root:
            state, heads = self.setup_tick(root)
            state.update(deployment={'publication':'published'},operations_delivery={'status':'new release'},tests={'count':98,'returncode':0})
            c.atomic(root/'docs/evidence/state.json',state)
            before = {p: p.read_bytes() for p in root.rglob('*') if p.is_file() and (p == root/'README.md' or root/'docs' in p.parents or root/'assets' in p.parents)}
            with patch.object(d, 'render', side_effect=AssertionError('Unnecessary render')):
                result = self.tick(root, heads, scanner=lambda *a, **kw: self.fail('Unnecessary scan'))
            self.assertEqual(result['status'], 'no-change')
            self.assertFalse(result['report_changed'])
            self.assertEqual(before, {p: p.read_bytes() for p in before})
            self.assertEqual(ops.load_checkpoint(root)['last_poll_at'], STAMP.isoformat())
            latest=ops.load_checkpoint(root)['state']
            self.assertEqual(latest['operations_delivery']['status'],'new release')
            self.assertEqual(latest['deployment']['publication'],'published')
            self.assertEqual(latest['tests']['count'],98)

    def test_new_commit_checks_only_changed_branch_incrementally(self):
        with workspace() as root:
            _, heads = self.setup_tick(root)
            (root/'app.py').write_text('value = 2\n', encoding='utf-8')
            raw(root, 'add', 'app.py')
            raw(root, 'commit', '-m', 'fixture team commit')
            heads['team'] = raw(root, 'rev-parse', 'HEAD')
            result = self.tick(root, heads)
            self.assertEqual(result['mode'], 'incremental')
            self.assertEqual(result['checked'], ['team'])
            self.assertTrue(result['report_changed'])
            self.assertEqual(c.load(root)['branches']['team']['coverage']['strategy'], 'incremental')

    def test_0900_and_1800_slots_force_full_and_deduplicate(self):
        with workspace() as root:
            _, heads = self.setup_tick(root)
            for stamp in (datetime(2026,12,11,18,tzinfo=c.KST), datetime(2026,12,12,9,tzinfo=c.KST)):
                result = self.tick(root, heads, stamp=stamp)
                self.assertEqual(result['mode'], 'full')
                self.assertEqual(set(result['checked']), set(heads))
                self.assertFalse(result['cached'])
                self.assertFalse(result['report_changed'])
                again = self.tick(root, heads, stamp=stamp+timedelta(minutes=5))
                self.assertEqual(again['status'], 'no-change')

    def test_delayed_poll_recovers_missing_full_slots_once(self):
        with workspace() as root:
            _, heads = self.setup_tick(root)
            result = self.tick(root, heads, stamp=datetime(2026,12,12,10,2,tzinfo=c.KST))
            self.assertEqual(result['slots'], ['2026-12-11T18','2026-12-12T09'])
            checkpoint = ops.load_checkpoint(root)
            self.assertEqual(checkpoint['schedule']['slots']['2026-12-11T18']['status'], 'done')
            self.assertIn('not historical', checkpoint['schedule']['slots']['2026-12-12T09']['coverage'])

    def test_new_deleted_and_renamed_refs_change_results(self):
        with workspace() as root:
            state, heads = self.setup_tick(root)
            state['branches']['team']['status']='partial'
            c.atomic(root/'docs/evidence/state.json',state)
            checkpoint=ops.load_checkpoint(root)
            checkpoint['state']=state
            ops.write_checkpoint(root,checkpoint)
            heads['renamed'] = heads.pop('team')
            result = self.tick(root, heads)
            self.assertTrue(result['report_changed'])
            self.assertEqual(result['changed_refs'], ['renamed','team'])
            events = c.load(root)['branch_events']
            self.assertTrue(any(e['type']=='rename-candidate' and e['to']=='renamed' for e in events))

    def test_own_report_commit_is_not_a_refresh_loop(self):
        with workspace() as root:
            _, heads = self.setup_tick(root)
            # Commit generated reports, with source files unchanged.
            after = commit(root)
            heads[c.BRANCH] = after
            with patch.object(d, 'render', side_effect=AssertionError('report loop')):
                result = self.tick(root, heads, scanner=lambda *a, **kw: self.fail('report loop scan'))
            self.assertEqual(result['status'], 'no-change')
            self.assertFalse(result['report_changed'])

    def test_source_policy_change_invalidates_checkpoint_and_forces_full(self):
        with workspace() as root:
            _, heads = self.setup_tick(root)
            (root/'scripts').mkdir(exist_ok=True)
            (root/'scripts/policy.json').write_text('{"new":true}', encoding='utf-8')
            result = self.tick(root, heads)
            self.assertEqual(result['mode'], 'full')
            self.assertEqual(set(result['checked']), set(heads))

    def test_scan_failure_retries_without_corrupting_previous_state(self):
        with workspace() as root:
            state, heads = self.setup_tick(root)
            calls = []
            def flaky(root, candidate, config, rescan=False):
                calls.append(1)
                if len(calls)==1:
                    candidate['findings'].append({'bad':'partial mutation'})
                    candidate['branches']['team']['status']='partial'
                    return {'status':'success','checked':['team'],'cached':[]}
                self.assertEqual(candidate['findings'], state['findings'])
                return scan(root, candidate, heads=heads, config=config, rescan=rescan)
            result = self.tick(root, heads, scanner=flaky, force_full=True)
            self.assertEqual(len(calls),2)
            self.assertFalse(result['report_changed'])
            self.assertTrue(list((root/'docs/evidence/history/attempts').glob('*.json')))
            self.assertTrue(any('Incomplete scan' in entry.get('reason','') for entry in ops.load_checkpoint(root)['audit']))

    def test_failure_budget_persists_across_process_ticks(self):
        with workspace() as root:
            _, heads = self.setup_tick(root)
            stamp = datetime(2026,12,11,18,tzinfo=c.KST)
            calls=[]
            def fail(*a, **kw):
                calls.append(1)
                raise RuntimeError('fixture outage')
            for _ in range(2):
                with self.assertRaises(RuntimeError): self.tick(root,heads,stamp=stamp,scanner=fail)
            result = self.tick(root,heads,stamp=stamp+timedelta(minutes=5),scanner=fail)
            self.assertEqual(result['status'],'retry-exhausted')
            self.assertEqual(len(calls),6)
            self.assertEqual(ops.load_checkpoint(root)['schedule']['slots']['2026-12-11T18']['status'],'exhausted')
            # The following scheduled observation has a fresh bounded budget.
            recovered=self.tick(root,heads,stamp=datetime(2026,12,12,9,tzinfo=c.KST))
            self.assertEqual(recovered['mode'],'full')

    def test_document_failure_rolls_back_then_recovers(self):
        with workspace() as root:
            _, heads = self.setup_tick(root)
            (root/'app.py').write_text('value = 3\n', encoding='utf-8')
            raw(root,'add','app.py')
            raw(root,'commit','-m','fixture change')
            heads['team']=raw(root,'rev-parse','HEAD')
            render=d.render
            calls=[]
            def flaky(root,state,config):
                calls.append(1)
                if len(calls)==1:
                    (root/'README.md').write_text('broken midway',encoding='utf-8')
                    raise OSError('fixture disk interruption')
                self.assertNotIn('broken midway',(root/'README.md').read_text(encoding='utf-8'))
                return render(root,state,config)
            with patch.object(d,'render',side_effect=flaky):
                self.assertTrue(self.tick(root,heads)['report_changed'])
            self.assertEqual(len(calls),2)

    def test_corrupt_checkpoint_recovers_backup_and_wrong_scope_is_rejected(self):
        with workspace() as root:
            state, heads = self.setup_tick(root)
            self.tick(root,heads)
            (root/ops.CHECKPOINT).write_text('{broken',encoding='utf-8')
            self.assertEqual(ops.load_checkpoint(root)['state']['remote_heads'],state['remote_heads'])
            envelope=json.loads((root/ops.CHECKPOINT).with_suffix('.backup.json').read_text(encoding='utf-8'))
            envelope['body']['branch']='main'
            envelope['sha256']=ops.digest(envelope['body'])
            c.atomic(root/ops.CHECKPOINT,envelope)
            with self.assertRaises(ValueError): ops.read_checkpoint(root/ops.CHECKPOINT)

    def test_observation_only_bundle_cannot_create_a_commit(self):
        with workspace() as root:
            state, heads = self.setup_tick(root)
            commit(root)
            initial=(root/'docs/evidence/state.json').read_bytes()
            incoming=copy.deepcopy(state)
            incoming['inventory_at']='later'
            incoming['events'].append({'at':c.now(),'actor':'fixture','message':'observation only'})
            incoming['operations']={'report_policy':'semantic-v1'}
            c.atomic(root/'docs/evidence/state.json',incoming)
            bundle=root/'.control/reports.zip'
            manifest=publisher.export_bundle(root,bundle)
            (root/'docs/evidence/state.json').write_bytes(initial)
            head=raw(root,'rev-parse','HEAD')
            with patch.object(publisher,'configuration',return_value={'remote_publish_enabled':True}), \
                 patch.object(publisher,'remote_heads',return_value={c.BRANCH:head}), \
                 patch.object(publisher,'apply_bundle',side_effect=AssertionError('No application/commit allowed')):
                self.assertEqual(publisher.publish(root,bundle,head)['status'],'no-change')
            self.assertEqual(raw(root,'rev-parse','HEAD'),head)
            self.assertEqual(manifest['operations_result_digest'],ops.result_digest(state))

    def test_checkpoint_provenance_excludes_other_branches_forks_and_workflows(self):
        run={'id':1,'status':'completed','head_branch':c.BRANCH,'head_repository':{'full_name':c.REPOSITORY},
             'path':'.github/workflows/control-center.yml','event':'workflow_dispatch'}
        self.assertTrue(checkpoint_io.eligible(run,2))
        for change in ({'head_branch':'main'},{'head_repository':{'full_name':'someone/fork'}},{'path':'evil.yml'},{'event':'pull_request'},{'id':2}):
            self.assertFalse(checkpoint_io.eligible({**run,**change},2))

    def test_result_digest_ignores_times_and_own_report_sha_but_detects_real_error(self):
        state={'remote_heads':{c.BRANCH:'old','team':'same'},'branches':{},'findings':[]}
        other=copy.deepcopy(state)
        other.update(inventory_at='later',tests={'at':'later'},runs=[{'started_at':'later'}])
        other['remote_heads'][c.BRANCH]='report'
        self.assertEqual(ops.result_digest(state),ops.result_digest(other))
        other['findings']=[{'id':'real','branch':'team','type':'python-syntax','status':'open'}]
        self.assertNotEqual(ops.result_digest(state),ops.result_digest(other))


if __name__=='__main__': unittest.main()
