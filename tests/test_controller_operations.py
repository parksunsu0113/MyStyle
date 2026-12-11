import copy
import json
from pathlib import Path
import sys
import unittest
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import control as c
import operations as ops
import controller_policy as policy
import controller_publish
import dashboard
import test_operations as fixtures
from test_v2 import workspace,raw,scan


class ControllerIntegrationRegressions(unittest.TestCase):
    def test_real_publication_policy_change_updates_reports_once(self):
        with workspace() as root:
            fixture=fixtures.OperationsTests()
            state,heads=fixture.setup_tick(root)
            state['inspection_policy']=ops.inspection_policy(root,fixtures.CONFIG)
            c.atomic(root/'docs/evidence/state.json',state)
            checkpoint=ops.load_checkpoint(root)
            checkpoint['state']=state
            ops.write_checkpoint(root,checkpoint)
            config={**fixtures.CONFIG,'remote_publish_enabled':True,'controller_gate_required':True}
            def forbidden(*a,**kw):self.fail('Same SHAs do not need another code scan')
            result=ops.tick(root,config,stamp=fixtures.STAMP,heads_reader=lambda _:heads,scanner=forbidden)
            self.assertTrue(result['report_changed'])
            self.assertTrue(c.load(root)['inspection_policy']['remote_publish_enabled'])
            again=ops.tick(root,config,stamp=fixtures.STAMP,heads_reader=lambda _:heads,scanner=forbidden)
            self.assertFalse(again['report_changed'])

    def test_pending_checkpoint_reports_publish_without_reexecuting_scan(self):
        with workspace() as root:
            fixture=fixtures.OperationsTests()
            state,heads=fixture.setup_tick(root)
            (root/'app.py').write_text('value = 8\n',encoding='utf-8')
            raw(root,'add','app.py')
            raw(root,'commit','-m','fixture team update')
            heads['team']=raw(root,'rev-parse','HEAD')
            observed=copy.deepcopy(state)
            scan(root,observed,heads=heads)
            cp=ops.load_checkpoint(root)
            cp['state']=observed
            ops.write_checkpoint(root,cp)
            result=ops.tick(root,fixtures.CONFIG,stamp=fixtures.STAMP,heads_reader=lambda _:heads,
                            scanner=lambda *a,**kw:self.fail('Checkpoint already contains this successful scan'))
            self.assertTrue(result['report_changed'])
            self.assertEqual(result['checked'],[])
            self.assertEqual(c.load(root)['remote_heads']['team'],heads['team'])

    def test_stop_switch_requires_literal_true_and_original_scope(self):
        value={'controller_repository':policy.CONTROLLER,'source_repository':c.REPOSITORY,'source_branch':c.BRANCH,
               'enabled':True,'publish_enabled':True,'owner_policy_confirmed':True}
        self.assertTrue(policy.permitted(value))
        for key,new in [('enabled',False),('publish_enabled',False),('owner_policy_confirmed','true'),('source_branch','main'),('source_repository','some/fork')]:
            self.assertFalse(policy.permitted({**value,key:new}))
        self.assertEqual(dashboard.controller_label({'controller_delivery':{'repository_created':True}})[0],'VERIFYING')
        self.assertEqual(dashboard.controller_label({'controller_delivery':{'scheduled_run_verified':True}})[0],'5MIN READ')
        self.assertEqual(dashboard.controller_label({'controller_delivery':{'scheduled_run_verified':True,'automatic_publish_verified':True}})[0],'ONLINE')

    def test_unavailable_stop_switch_fails_closed(self):
        with patch.object(policy,'urlopen',side_effect=OSError('fixture outage')):
            with self.assertRaises(PermissionError):policy.enforce({'controller_gate_required':True})

    def test_legacy_manual_publisher_fixture_does_not_need_controller_network(self):
        with patch.object(policy,'urlopen',side_effect=AssertionError('No network')):
            policy.enforce({'remote_publish_enabled':True})

    def test_disabled_original_configuration_stops_before_any_scan(self):
        with workspace() as root:
            fixtures.OperationsTests().setup_tick(root)
            with patch.object(c,'configuration',return_value={'remote_publish_enabled':False}),patch.object(ops,'tick',side_effect=AssertionError('No scan/write')):
                with self.assertRaises(PermissionError):controller_publish.publish_expected(root,raw(root,'rev-parse','HEAD'))

    def test_expired_temporary_checkpoint_bootstraps_safely(self):
        with workspace() as root:
            fixture=fixtures.OperationsTests()
            _,heads=fixture.setup_tick(root)
            (root/ops.CHECKPOINT).unlink()
            result=fixture.tick(root,heads)
            self.assertEqual(result['mode'],'full')
            self.assertEqual(set(result['checked']),set(heads))
            self.assertFalse(result['report_changed'])


if __name__=='__main__':unittest.main()
