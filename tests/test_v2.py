"""V2 regression evidence. All commits/branches below belong to disposable local fixtures."""
import copy
from contextlib import contextmanager
from datetime import datetime
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
import zipfile

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import control as c
import dashboard as d
import analysis_v2 as a
import persistence as p
import publisher
import controller_policy
import schedule_v2 as schedule
import v2_engine as engine
from conflicts import merge_pair

CONFIG = {"timeout_seconds": 90, "max_files": 100, "max_blob_bytes": 500000, "max_total_bytes": 8000000,
          "schedule_hours_kst": [9, 18], "retry_attempts": 3, "retry_delay_seconds": 0,
          "catchup_days": 7, "max_catchup_slots": 14, "max_slot_attempts": 6}
SCRATCH = c.ROOT / "work/v2-fixtures"


@contextmanager
def workspace():
    SCRATCH.mkdir(parents=True, exist_ok=True)
    temp = tempfile.TemporaryDirectory(dir=SCRATCH)
    root = Path(temp.name)
    try:
        yield root
    finally:
        def repair(func, path, error):
            os.chmod(path, 0o700)
            func(path)
        shutil.rmtree(root, onerror=repair)
        temp.cleanup()


def raw(root, *args):
    result = subprocess.run(["git", "-c", "core.hooksPath=/dev/null", "-C", str(root), *args], capture_output=True)
    if result.returncode:
        raise RuntimeError(result.stderr.decode("utf-8", "replace"))
    return result.stdout.decode("utf-8").strip()


def init(root):
    raw(root, "init", "-b", c.BRANCH)
    raw(root, "config", "user.name", "Fixture")
    raw(root, "config", "user.email", "fixture@example.invalid")
    raw(root, "remote", "add", "origin", "https://github.com/parksunsu0113/MyStyle.git")
    (root / ".gitignore").write_text(".control/\nwork/\n__pycache__/\n", encoding="utf-8")
    (root / "README.md").write_text("fixture", encoding="utf-8")
    return commit(root)


def commit(root):
    raw(root, "add", ".")
    raw(root, "commit", "-m", "fixture", "--allow-empty")
    return raw(root, "rev-parse", "HEAD")


def scan(root, state, *, heads=None, config=None, rescan=False):
    sha = raw(root, "rev-parse", "HEAD")
    heads = heads or {c.BRANCH: sha, "team": sha, "main": sha}
    for name, value in heads.items():
        raw(root, "update-ref", "refs/remotes/origin/" + name, value)
    real = c.git
    def safe_git(root, *args, **kwargs):
        if args[0] == "fetch":
            return ""
        return real(root, *args, **kwargs)
    with patch.object(c, "remote_heads", return_value=heads), patch.object(c, "git", side_effect=safe_git):
        return c.inspect(root, state, config or CONFIG, rescan=rescan)


def skeleton(root):
    init(root)
    (root / "README.md").unlink()
    for name in ("AGENTS.md", "docs/AUTOMATION.md", "docs/PROJECT_SUMMARY.md", "docs/CHANGELOG.md", "docs/KNOWLEDGE.md", "docs/DECISIONS.md"):
        path = root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text("fixture", encoding="utf-8")
    c.atomic(root / "docs/evidence/tasks.json", [{"id":"T1", "priority":"P1", "status":"done", "title":"fixture", "evidence":"fixture"}])
    return c.initial_state()


class ParserAndSecurityTests(unittest.TestCase):
    def test_js_ts_tsx_valid_and_invalid_syntax(self):
        data = a.syntax_js({"ok.js":"const x = 1;", "bad.js":"const = ;", "ok.ts":"const x: number = 1;", "bad.ts":"interface {", "ok.tsx":"const node = <div/>;", "wrong.js":"const x: number = 1;"})
        self.assertTrue(data["available"])
        for name in ("ok.js", "ok.ts", "ok.tsx"):
            self.assertFalse(data["files"][name]["diagnostics"], name)
        for name in ("bad.js", "bad.ts", "wrong.js"):
            self.assertTrue(data["files"][name]["diagnostics"], name)

    def test_js_source_and_lifecycle_never_execute(self):
        with workspace() as root:
            sentinel = root / "executed"
            source = f"require('node:fs').writeFileSync({json.dumps(str(sentinel))},'bad');"
            result = a.syntax_js({"danger.js":source})
            self.assertTrue(result["available"])
            self.assertFalse(sentinel.exists())

    def test_parser_failure_is_explicit(self):
        with patch.object(a.subprocess, "run", side_effect=FileNotFoundError("node")):
            result = a.syntax_js({"a.ts":"const a = 1;"})
        self.assertFalse(result["available"])

    def test_mjs_imports_are_checked_but_comments_are_not_imports(self):
        sources={"a.mjs":"// import fake from 'missing-comment';\nimport real from './absent';"}
        contexts={"package.json":"{}"}
        found,_,_,incomplete=a.analyze_selected("fixture","a"*40,sources,contexts,set(sources)|set(contexts))
        self.assertFalse(incomplete)
        self.assertEqual([f["type"] for f in found],["missing-relative-import"])

    def test_js_security_ast_ignores_quoted_code(self):
        source="const note = \"eval(input)\"; const password = 'private_fixture';"
        found,_,_,_=a.analyze_selected("fixture","a"*40,{"a.js":source},{},{"a.js"})
        self.assertEqual([f["type"] for f in found],["hardcoded-credential"])
        self.assertNotIn("private_fixture",json.dumps(found))

    def test_parser_does_not_receive_secret_environment(self):
        # Do not clear/repopulate Windows' real environment: empty Git config
        # values can disappear through SetEnvironmentVariable during patch.dict.
        with patch.object(a.os, "environ", {**os.environ, "GH_TOKEN":"must-not-inherit", "NODE_OPTIONS":"must-not-load"}):
            real = subprocess.run
            with patch.object(a.subprocess, "run", wraps=real) as run:
                self.assertTrue(a.syntax_js({"a.ts":"const a = 1;"})["available"])
                env = run.call_args.kwargs["env"]
                self.assertNotIn("GH_TOKEN", env)
                self.assertNotIn("NODE_OPTIONS", env)

    def test_credential_and_tls_rules_redact_values(self):
        value = "private_" + "fixture_value"
        source = f"password = '{value}'\nrequests.get(url, verify=False)\n"
        found = a.extra_security("fixture", "a"*40, "a.py", source)
        self.assertEqual({f["type"] for f in found}, {"hardcoded-credential", "tls-verification-disabled"})
        self.assertNotIn(value, json.dumps(found))

    def test_lifecycle_unpinned_lockfile_and_known_advisory(self):
        sources = {"package.json":json.dumps({"dependencies":{"lodash":"*"},"scripts":{"postinstall":"echo untrusted"}}),
                   "package-lock.json":json.dumps({"packages":{"node_modules/lodash":{"version":"4.17.20"}}})}
        found, checks = a.dependency_findings("fixture", "a"*40, sources, set(sources))
        kinds = {f["type"] for f in found}
        self.assertTrue({"unbounded-dependency", "install-lifecycle", "known-vulnerability"} <= kinds)
        self.assertGreater(checks["advisory_versions"], 0)

    def test_patched_version_and_python_pin(self):
        sources = {"package.json":'{"dependencies":{"lodash":"4.18.1"}}',"package-lock.json":'{"packages":{"node_modules/lodash":{"version":"4.18.1"}}}',"requirements.txt":"requests==2.31.0\n"}
        found, _ = a.dependency_findings("fixture", "a"*40, sources, set(sources))
        self.assertEqual(len([f for f in found if f["type"] == "known-vulnerability"]), 1)
        self.assertIn("requests", found[0]["message"])

    def test_missing_and_inconsistent_lockfile(self):
        package = '{"dependencies":{"x":"1.0.0"}}'
        found, _ = a.dependency_findings("fixture", "a"*40, {"package.json":package}, {"package.json"})
        self.assertIn("missing-lockfile", {f["type"] for f in found})
        found, _ = a.dependency_findings("fixture", "a"*40, {"package.json":package,"package-lock.json":'{"packages":{}}'}, {"package.json","package-lock.json"})
        self.assertIn("lockfile-missing-dependency", {f["type"] for f in found})


class IncrementalAndTrackingTests(unittest.TestCase):
    def test_changed_file_only_and_reused_file_issue_retained(self):
        with workspace() as root:
            init(root)
            (root / "bad.py").write_text("def (", encoding="utf-8")
            (root / "good.py").write_text("a = 1\n", encoding="utf-8")
            commit(root)
            state = c.initial_state()
            scan(root, state)
            issue = next(f for f in state["findings"] if f["branch"] == "team")
            (root / "good.py").write_text("a = 2\n", encoding="utf-8")
            commit(root)
            scan(root, state)
            coverage = state["branches"]["team"]["coverage"]
            self.assertEqual(coverage["analyzed_files"], ["good.py"])
            self.assertIn("bad.py", coverage["reused_files"])
            self.assertEqual(next(f for f in state["findings"] if f["id"] == issue["id"])["status"], "open")

    def test_deleted_target_rechecks_unchanged_importer(self):
        with workspace() as root:
            init(root)
            (root / "a.ts").write_text("import {x} from './lib';", encoding="utf-8")
            (root / "lib.ts").write_text("export const x = 1;", encoding="utf-8")
            commit(root)
            state = c.initial_state()
            scan(root, state)
            (root / "lib.ts").unlink()
            commit(root)
            scan(root, state)
            self.assertIn("a.ts", state["branches"]["team"]["coverage"]["analyzed_files"])
            self.assertTrue(any(f["type"] == "missing-relative-import" and f["status"] == "open" for f in state["findings"]))

    def test_manifest_change_invalidates_import_checks(self):
        with workspace() as root:
            init(root)
            (root / "a.js").write_text("import x from 'demo';", encoding="utf-8")
            (root / "package.json").write_text('{"dependencies":{"demo":"1.0.0"}}', encoding="utf-8")
            commit(root)
            state = c.initial_state()
            scan(root, state)
            (root / "package.json").write_text('{}', encoding="utf-8")
            commit(root)
            scan(root, state)
            self.assertIn("a.js", state["branches"]["team"]["coverage"]["analyzed_files"])
            self.assertTrue(any(f["type"] == "undeclared-dependency" for f in state["findings"]))

    def test_moved_line_and_renamed_file_keep_issue_identity(self):
        with workspace() as root:
            init(root)
            source = "def function():\n    broken =\n"
            (root / "bad.py").write_text(source, encoding="utf-8")
            commit(root)
            state = c.initial_state()
            scan(root, state)
            issue = next(f for f in state["findings"] if f["branch"] == "team" and f["type"] == "python-syntax")
            identity = issue["id"]
            (root / "bad.py").write_text("# new heading\n\n" + source, encoding="utf-8")
            commit(root)
            scan(root, state)
            current = next(f for f in state["findings"] if f["id"] == identity)
            self.assertEqual(current["line"], 4)
            raw(root,"mv","bad.py","renamed.py")
            commit(root)
            scan(root, state)
            current = next(f for f in state["findings"] if f["id"] == identity)
            self.assertEqual(current["path"], "renamed.py")
            self.assertEqual(current["status"], "open")
            self.assertGreaterEqual(len(current["location_history"]), 3)

    def test_priority_and_reopen_keep_first_seen(self):
        state = c.initial_state()
        item = a.anchor(c.finding("team","a","file.py",1,"python-syntax","syntax","high"),"broken =")
        engine.reconcile_v2(state,"team","a",[copy.deepcopy(item)],True,"first")
        engine.reconcile_v2(state,"team","b",[],True,"second")
        engine.reconcile_v2(state,"team","c",[copy.deepcopy(item)],True,"third")
        self.assertEqual(len(state["findings"]),1)
        self.assertEqual(state["findings"][0]["priority"],"P1")
        self.assertEqual(state["findings"][0]["first_seen"],"first")
        self.assertEqual(state["findings"][0]["status"],"open")

    def test_partial_parser_failure_does_not_resolve_issue(self):
        with workspace() as root:
            init(root)
            (root / "bad.ts").write_text("const = ;", encoding="utf-8")
            commit(root)
            state = c.initial_state()
            scan(root,state)
            (root / "bad.ts").write_text("const fixed = 1;", encoding="utf-8")
            commit(root)
            with patch.object(a,"syntax_js",return_value={"available":False,"files":{}}):
                scan(root,state)
            self.assertEqual(state["branches"]["team"]["status"],"partial")
            self.assertTrue(any(f["type"] == "js-ts-syntax" and f["status"] == "open" for f in state["findings"]))

    def test_branch_create_delete_rename_candidate_and_history(self):
        state = c.initial_state()
        state["remote_heads"] = {"old":"a",c.BRANCH:"x"}
        state["findings"] = [{"branch":"old","id":"keep","status":"open"}]
        engine.lifecycle(state,{"new":"a",c.BRANCH:"x"},"now")
        kinds = {e["type"] for e in state["branch_events"]}
        self.assertEqual(kinds,{"created","deleted","rename-candidate"})
        self.assertEqual(state["findings"][0]["status"],"open")
        self.assertEqual(state["findings"][0]["branch_presence"],"deleted-not-resolved")

    def test_ambiguous_equal_sha_is_not_claimed_rename(self):
        state = c.initial_state()
        state["remote_heads"] = {"old-a":"a","old-b":"a"}
        engine.lifecycle(state,{"new":"a"},"now")
        self.assertNotIn("rename-candidate", {e["type"] for e in state["branch_events"]})


class SchedulingAndPersistenceTests(unittest.TestCase):
    def test_late_invocation_recovers_both_kst_slots(self):
        history = {"initialized_at":"2026-12-10T08:00:00+09:00", "slots":{}}
        slots = schedule.pending_slots(CONFIG,history,datetime(2026,12,10,22,tzinfo=c.KST))
        self.assertEqual(slots,["2026-12-10T09","2026-12-10T18"])

    def test_restart_retries_then_deduplicates_completed_slots(self):
        with workspace() as root:
            c.atomic(root / "docs/evidence/schedule.json",{"initialized_at":"2026-12-10T08:00:00+09:00","slots":{}})
            calls=[]
            def execute():
                calls.append(1)
                if len(calls)<3:
                    raise TimeoutError("fixture transient timeout")
                return {"fixture":True}
            stamp=datetime(2026,12,10,22,tzinfo=c.KST)
            first=schedule.run_due(root,CONFIG,stamp,executor=execute,sleep=lambda _:None)
            second=schedule.run_due(root,CONFIG,stamp,executor=lambda:self.fail("duplicate execution"))
            self.assertEqual(first["attempts"],3)
            self.assertEqual(second["status"],"no-due-slots")
            self.assertEqual(len(list((root / "docs/evidence/history/attempts").glob("*.json"))),3)

    def test_failure_exhaustion_persists_and_stops_polling(self):
        with workspace() as root:
            stamp=datetime(2026,12,10,22,tzinfo=c.KST)
            execute=lambda:(_ for _ in ()).throw(RuntimeError("fixture failure"))
            for _ in range(2):
                with self.assertRaises(RuntimeError):
                    schedule.run_due(root,CONFIG,stamp,executor=execute,sleep=lambda _:None)
            record=c.read_json(root / "docs/evidence/schedule.json")
            self.assertEqual(record["slots"]["2026-12-10T18"]["status"],"exhausted")
            self.assertEqual(schedule.run_due(root,CONFIG,stamp,executor=lambda:self.fail("unbounded retry"))["status"],"no-due-slots")

    def test_catchup_horizon_and_bootstrap_are_bounded(self):
        stamp=datetime(2026,12,10,22,tzinfo=c.KST)
        self.assertEqual(schedule.pending_slots(CONFIG,{},stamp),["2026-12-10T18"])
        slots=schedule.pending_slots(CONFIG,{"initialized_at":"2025-01-01T00:00:00+09:00"},stamp)
        self.assertLessEqual(len(slots),14)
        self.assertTrue(all(s >= "2026-12-03" for s in slots))

    def test_journal_scrubs_credentials_and_snapshot_is_immutable(self):
        with workspace() as root:
            path=p.journal(root,"failures",{"message":"password=private_value token=private_value"})
            self.assertNotIn("private_value", (root / path).read_text(encoding="utf-8"))
            state=c.initial_state()
            first=p.snapshot(root,state)
            self.assertEqual(p.snapshot(root,state),first)
            state["events"].append({"real":"fixture"})
            self.assertNotEqual(p.snapshot(root,state),first)
            self.assertEqual(len(list((root / "docs/evidence/history/states").glob("*.json"))),2)

    def test_late_document_failure_restores_entire_set(self):
        with workspace() as root:
            state=skeleton(root)
            d.render(root,state,CONFIG)
            before={name:(root / name).read_bytes() for name in p.generated_paths(root)}
            memory=copy.deepcopy(state)
            managed=d.managed
            def fail(path,*args):
                if path.name == "TEST_REPORT.md":
                    raise OSError("fixture disk failure")
                return managed(path,*args)
            with patch.object(d,"managed",side_effect=fail):
                with self.assertRaises(OSError):
                    d.render(root,state,CONFIG)
            self.assertEqual(before,{name:(root / name).read_bytes() for name in p.generated_paths(root)})
            self.assertEqual(state,memory)
            self.assertTrue(list((root / "docs/evidence/history/transactions").glob("*.json")))

    def test_interrupted_transaction_recovers_on_next_run(self):
        with workspace() as root:
            state=skeleton(root)
            d.render(root,state,CONFIG)
            original=(root / "README.md").read_bytes()
            try:
                with p.transaction(root,state):
                    (root / "README.md").write_text("half written",encoding="utf-8")
                    marker=root / ".control/document-transaction.json"
                    record=c.read_json(marker)
                    # Save a crash marker for a process that no longer owns the transaction.
                    saved=copy.deepcopy(record)
                    raise OSError("simulate crash snapshot")
            except OSError:
                pass
            (root / "README.md").write_text("half written",encoding="utf-8")
            saved["pid"]=-123
            c.atomic(marker,saved)
            p.recover_pending(root)
            self.assertEqual((root / "README.md").read_bytes(),original)

    def test_active_and_dead_pid_locks(self):
        with workspace() as root:
            with schedule.scheduler_lock(root):
                with self.assertRaises(RuntimeError):
                    with schedule.scheduler_lock(root):
                        pass
            c.atomic(root / ".control/run.lock",{"pid":99999999})
            with patch.object(c,"pid_alive",return_value=False):
                with c.lock(root):
                    self.assertTrue((root / ".control/run.lock").exists())


class MergeAndPublicationTests(unittest.TestCase):
    def branches(self,root,overlap):
        init(root)
        (root / "shared.txt").write_text("one\ntwo\nthree\nfour\nfive\n",encoding="utf-8")
        (root / ".gitattributes").write_text("shared.txt merge=evil\n",encoding="utf-8")
        base=commit(root)
        raw(root,"checkout","-b","left",base)
        (root / "shared.txt").write_text("LEFT\ntwo\nthree\nfour\nfive\n",encoding="utf-8")
        left=commit(root)
        raw(root,"checkout","-b","right",base)
        (root / "shared.txt").write_text("RIGHT\ntwo\nthree\nfour\nfive\n" if overlap else "one\ntwo\nthree\nfour\nRIGHT\n",encoding="utf-8")
        right=commit(root)
        raw(root,"checkout",c.BRANCH)
        return left,right

    def test_same_file_disjoint_edits_merge_cleanly_without_checkout(self):
        with workspace() as root:
            left,right=self.branches(root,False)
            before=raw(root,"rev-parse","HEAD")
            result=merge_pair(root,left,right)
            self.assertEqual(result["status"],"clean-text-merge")
            self.assertEqual(raw(root,"rev-parse","HEAD"),before)
            self.assertEqual(raw(root,"branch","--show-current"),c.BRANCH)

    def test_real_conflict_paths_and_no_custom_driver_execution(self):
        with workspace() as root:
            left,right=self.branches(root,True)
            sentinel=root / "driver-executed"
            raw(root,"config","merge.evil.driver",f"echo executed > {sentinel}")
            result=merge_pair(root,left,right)
            self.assertEqual(result["status"],"conflict")
            self.assertIn("shared.txt",result["paths"])
            self.assertFalse(sentinel.exists())

    def test_report_bundle_scope_and_hash_validation(self):
        with workspace() as root:
            init(root)
            state=c.initial_state()
            state["runs"]=[{"status":"success","source":"real-remote","started_at":"fixture"}]
            c.atomic(root / "docs/evidence/state.json",state)
            bundle=root / ".control/report.zip"
            manifest=publisher.export_bundle(root,bundle)
            self.assertEqual(publisher.read_bundle(bundle)[0]["run_key"],manifest["run_key"])
            self.assertNotIn("scripts/config.json",manifest["files"])
            bad=root / ".control/bad.zip"
            with zipfile.ZipFile(bad,"w") as archive:
                altered=copy.deepcopy(manifest)
                altered["files"]={"../outside.md":{"size":1,"sha256":"x"}}
                archive.writestr("manifest.json",json.dumps(altered))
                archive.writestr("../outside.md","x")
            with self.assertRaises(RuntimeError):
                publisher.read_bundle(bad)
            (root / "scripts").mkdir()
            (root / "scripts/uncommitted.py").write_text("value = 1\n",encoding="utf-8")
            dirty = publisher.export_bundle(root,root / ".control/dirty.zip")
            self.assertFalse(dirty["trusted_source_clean"])
            with patch.object(publisher,"configuration",return_value={"remote_publish_enabled":True}),patch.object(publisher,"remote_heads",side_effect=AssertionError("no network")):
                with self.assertRaisesRegex(RuntimeError,"미커밋"):
                    publisher.publish(root,root / ".control/dirty.zip",dirty["source_head"])

    def test_tampered_bundle_rejected_before_writes(self):
        with workspace() as root:
            init(root)
            bundle=root / "bad.zip"
            manifest={"schema":2,"repository":c.REPOSITORY,"branch":c.BRANCH,"source_head":"a","run_key":"x","files":{"README.md":{"size":3,"sha256":"wrong"}}}
            with zipfile.ZipFile(bundle,"w") as archive:
                archive.writestr("manifest.json",json.dumps(manifest))
                archive.writestr("README.md","bad")
            before=(root / "README.md").read_bytes()
            with self.assertRaises(RuntimeError):
                publisher.apply_bundle(root,bundle)
            self.assertEqual((root / "README.md").read_bytes(),before)

    def test_no_approval_performs_no_network_or_commit(self):
        with workspace() as root:
            init(root)
            with patch.object(publisher,"configuration",return_value={"remote_publish_enabled":False}),patch.object(publisher,"remote_heads",side_effect=AssertionError("network must not run")):
                with self.assertRaises(PermissionError):
                    publisher.publish(root,root / "not-needed.zip",None)
            self.assertEqual(len(raw(root,"log","--format=%H").splitlines()),1)

    def prepared_bundle(self,root,change=True):
        init(root)
        state=c.initial_state()
        state["runs"]=[{"status":"success","source":"real-remote","started_at":"fixture"}]
        c.atomic(root / "docs/evidence/state.json",state)
        commit(root)
        before=(root / "README.md").read_bytes()
        if change:
            (root / "README.md").write_text("generated report",encoding="utf-8")
        bundle=root / ".control/report.zip"
        publisher.export_bundle(root,bundle)
        (root / "README.md").write_bytes(before)
        return bundle,raw(root,"rev-parse","HEAD")

    def test_byte_identical_bundle_creates_no_empty_commit(self):
        with workspace() as root:
            bundle,sha=self.prepared_bundle(root,False)
            with patch.object(publisher,"configuration",return_value={"remote_publish_enabled":True}),patch.object(publisher,"remote_heads",return_value={c.BRANCH:sha,"main":sha}):
                result=publisher.publish(root,bundle,sha)
            self.assertEqual(result["status"],"no-change")
            self.assertEqual(raw(root,"rev-parse","HEAD"),sha)

    def test_approved_fixture_publish_uses_only_normal_exact_refspec(self):
        with workspace() as root:
            bundle,sha=self.prepared_bundle(root)
            actual_run=subprocess.run
            pushes=[]
            def fake_run(args,**kwargs):
                if args[0] == "git" and "push" in args:
                    pushes.append(args)
                    return subprocess.CompletedProcess(args,0,b"",b"")
                return actual_run(args,**kwargs)
            def heads(_):
                return {c.BRANCH:raw(root,"rev-parse","HEAD") if pushes else sha,"main":sha}
            with patch.object(publisher,"configuration",return_value={"remote_publish_enabled":True}),patch.object(publisher,"remote_heads",side_effect=heads),patch.object(publisher.subprocess,"run",side_effect=fake_run):
                result=publisher.publish(root,bundle,sha)
            self.assertEqual(result["status"],"published")
            self.assertEqual(len(pushes),1)
            self.assertEqual(pushes[0][-2:],["https://github.com/parksunsu0113/MyStyle.git",f"HEAD:refs/heads/{c.BRANCH}"])
            self.assertFalse(any(arg.startswith("--force") for arg in pushes[0]))
            self.assertIn("[skip ci]",raw(root,"log","-1","--format=%s"))
            self.assertEqual(len(c.read_json(root / "docs/evidence/published-runs.json")["runs"]),1)

    def test_stale_source_bundle_and_remote_race_are_preserved(self):
        with workspace() as root:
            bundle,sha=self.prepared_bundle(root)
            commit(root)
            with self.assertRaises(RuntimeError):
                publisher.apply_bundle(root,bundle)
            self.assertEqual((root / "README.md").read_text(encoding="utf-8"),"fixture")

    def test_report_allowlist_and_workflow_loop_guards(self):
        for path in ("main.py","scripts/control.py",".github/workflows/evil.yml","docs/../scripts/x.py","/README.md","C:/README.md"):
            self.assertFalse(publisher.allowed(path),path)
        workflow=(c.ROOT / ".github/workflows/control-center.yml").read_text(encoding="utf-8")
        self.assertIn("paths-ignore:",workflow)
        self.assertIn("github.actor != 'github-actions[bot]'",workflow)
        self.assertIn("default: false",workflow)
        self.assertIn("contents: read",workflow)

    def test_existing_design_function_preserved(self):
        import ast
        old=raw(c.ROOT,"show","HEAD:scripts/dashboard.py")
        current=(c.ROOT / "scripts/dashboard.py").read_text(encoding="utf-8")
        def functions(text):
            return {n.name:ast.dump(n,include_attributes=False) for n in ast.parse(text).body if isinstance(n,ast.FunctionDef)}
        for name in ("svg","picture","table"):
            self.assertEqual(functions(old)[name],functions(current)[name],name)


HANDOVER_WORK = "박경은"
HANDOVER_PREVIOUS = "장경준선배"
HANDOVER_ROOT = Path(__file__).resolve().parents[1]


class BranchHandoverTests(unittest.TestCase):
    def test_work_branch_is_park_gyeongeun(self):
        self.assertEqual(c.BRANCH, HANDOVER_WORK)
        self.assertEqual(c.REPOSITORY, "parksunsu0113/MyStyle")

    def test_config_scope_matches_and_is_validated(self):
        config = c.configuration(HANDOVER_ROOT)
        self.assertEqual(config["branch"], HANDOVER_WORK)
        # 2026-12-11 소유자 승인으로 박경은 자동 반영 ON. 중지 스위치(시계 control.json) gate는 필수 유지.
        self.assertTrue(config["remote_publish_enabled"])
        self.assertTrue(config["controller_gate_required"])

    def test_workflows_only_reference_work_branch(self):
        for name in ("control-center.yml", "controller-publish.yml"):
            text = (HANDOVER_ROOT / ".github/workflows" / name).read_text(encoding="utf-8")
            self.assertNotIn(HANDOVER_PREVIOUS, text, name)
            self.assertIn(f"refs/heads/{HANDOVER_WORK}", text, name)
            self.assertNotIn("refs/heads/main", text, name)

    def test_control_center_push_trigger_targets_work_branch_only(self):
        text = (HANDOVER_ROOT / ".github/workflows/control-center.yml").read_text(encoding="utf-8")
        self.assertIn(f"branches: ['{HANDOVER_WORK}']", text)

    def test_controller_policy_requires_work_branch(self):
        base = {"controller_repository": controller_policy.CONTROLLER,
                "source_repository": c.REPOSITORY, "enabled": True,
                "publish_enabled": True, "owner_policy_confirmed": True}
        self.assertTrue(controller_policy.permitted({**base, "source_branch": HANDOVER_WORK}))
        self.assertFalse(controller_policy.permitted({**base, "source_branch": HANDOVER_PREVIOUS}))
        self.assertFalse(controller_policy.permitted({**base, "source_branch": "main"}))
        self.assertFalse(controller_policy.permitted({**base, "source_branch": HANDOVER_WORK, "publish_enabled": False}))

    def test_previous_work_branch_is_counted_as_read_only_team_branch(self):
        heads = {"main": "m", HANDOVER_WORK: "w", HANDOVER_PREVIOUS: "p", "백수민": "b"}
        state = {"remote_heads": heads, "findings": [], "runs": [],
                 "branches": {HANDOVER_PREVIOUS: {"sha": "p", "status": "static-clean"},
                              "백수민": {"sha": "b", "status": "no-code"},
                              HANDOVER_WORK: {"sha": "w", "status": "static-clean"}}}
        m = d.metrics(state, [])
        self.assertEqual(m["team_branches"], 2)  # 장경준선배 + 백수민, main·박경은 제외
        self.assertEqual(m["checked"], 2)

    def test_stop_switch_lives_in_owner_clock_repository(self):
        self.assertEqual(controller_policy.CONTROLLER, "parksunsu0113/MyStyle-Clock")
        self.assertEqual(controller_policy.POLICY_REF, "main")

    def test_stop_switch_lookup_uses_token_header_without_leaking_it(self):
        import base64, io
        seen = {}
        policy = {"controller_repository": controller_policy.CONTROLLER, "source_repository": c.REPOSITORY,
                  "source_branch": HANDOVER_WORK, "enabled": True, "publish_enabled": True, "owner_policy_confirmed": True}
        body = json.dumps({"content": base64.b64encode(json.dumps(policy).encode()).decode()}).encode()
        class Response(io.BytesIO):
            def __enter__(self): return self
            def __exit__(self, *a): return False
        def fake(request, timeout):
            seen["url"] = request.full_url
            seen["auth"] = request.get_header("Authorization")
            return Response(body)
        with patch.dict(os.environ, {"GH_TOKEN": "fixture-token"}), patch.object(controller_policy, "urlopen", side_effect=fake):
            controller_policy.enforce({"controller_gate_required": True})
        self.assertIn("MyStyle-Clock/contents/control.json?ref=main", seen["url"])
        self.assertEqual(seen["auth"], "Bearer fixture-token")
        paused = dict(policy, publish_enabled=False)
        body = json.dumps({"content": base64.b64encode(json.dumps(paused).encode()).decode()}).encode()
        with patch.object(controller_policy, "urlopen", side_effect=fake):
            with self.assertRaises(PermissionError):
                controller_policy.enforce({"controller_gate_required": True})

    def test_publish_mode_gate_failures_are_visible_not_silently_skipped(self):
        text = (HANDOVER_ROOT / ".github/workflows/control-center.yml").read_text(encoding="utf-8")
        self.assertIn("controller-gate-check:", text)
        block = text.split("controller-gate-check:", 1)[1].split("\n  controller-publication:", 1)[0]
        self.assertIn("inputs.controller_mode == true", block)
        self.assertIn("permissions: {}", block)
        self.assertIn("MYSTYLE_OWNER_POLICY_CONFIRMED", block)
        self.assertIn('"$ok"', block)

    def test_short_dashboard_cells_do_not_wrap_between_hangul(self):
        value = d.nowrap("🔴 높음")
        self.assertEqual(value.replace("\u2060", ""), "🔴\u00a0높음")
        self.assertNotIn(" ", value)
        self.assertEqual(d.nowrap("백수민"), "백\u2060수\u2060민")

    def test_conflict_section_puts_teammate_pairs_first_and_folds_work_branch(self):
        conflicted = [({"branches": [HANDOVER_WORK, HANDOVER_PREVIOUS], "paths": [f"assets/{i}.svg" for i in range(18)]}, "a"),
                      ({"branches": ["이가흔", "조예지"], "paths": ["README.md", "next.config.mjs", "package.json", "x.ts"]}, "b")]
        out = d.conflict_section(conflicted)
        self.assertIn("팀원 브랜치 **1개 조합**", out)
        self.assertLess(out.index("이가흔 · 조예지"), out.index("<details>"))
        self.assertIn("외 1개", out)
        self.assertIn("외 15개", out)
        self.assertNotIn("assets/3.svg", out)


class SlotPersistenceRegressions(unittest.TestCase):
    """2026-12-13: runner 체크포인트가 실행마다 사라져 매 5분 tick이 같은 정시 슬롯을 전체 검사하던 문제."""

    def setup_root(self, root):
        import operations as ops
        state = skeleton(root)
        (root / "app.py").write_text("value = 1\n", encoding="utf-8")
        sha = commit(root)
        heads = {c.BRANCH: sha, "main": sha, "team": sha}
        scan(root, state, heads=heads)
        c.save(root, state)
        d.render(root, state, CONFIG)
        schedule = {"initialized_at": "2026-12-11T09:00:00+09:00", "last_success_slot": "2026-12-11T09",
                    "slots": {"2026-12-11T09": {"status": "done"}}}
        ops.write_checkpoint(root, {"source_signature": ops.source_signature(root), "state": state, "schedule": schedule})
        return ops, heads

    def tick(self, ops, root, heads, stamp):
        def inspect(root, state, config, rescan=False):
            return scan(root, state, heads=heads, config=config, rescan=rescan)
        return ops.tick(root, CONFIG, stamp=stamp, scanner=inspect, heads_reader=lambda _: heads, sleep=lambda _: None)

    def test_completed_slot_is_recorded_in_git_tracked_schedule(self):
        with workspace() as root:
            ops, heads = self.setup_root(root)
            result = self.tick(ops, root, heads, datetime(2026, 12, 11, 18, 2, tzinfo=c.KST))
            self.assertEqual(result["slots"], ["2026-12-11T18"])
            saved = c.read_json(root / "docs/evidence/schedule.json")
            self.assertEqual(saved["last_success_slot"], "2026-12-11T18")
            self.assertEqual(saved["slots"]["2026-12-11T18"]["status"], "done")
            self.assertTrue(publisher.allowed("docs/evidence/schedule.json"))

    def test_fresh_runner_reads_git_schedule_and_does_not_repeat_full_scan(self):
        with workspace() as root:
            ops, heads = self.setup_root(root)
            self.tick(ops, root, heads, datetime(2026, 12, 11, 18, 2, tzinfo=c.KST))
            # 새 GitHub runner: .control 체크포인트 없이 Git 파일만 남는다 (controller_publish와 같은 방식으로 seed).
            (root / ops.CHECKPOINT).unlink()
            ops.write_checkpoint(root, {"source_signature": ops.source_signature(root), "state": c.load(root),
                                        "schedule": c.read_json(root / "docs/evidence/schedule.json", {"slots": {}})})
            again = self.tick(ops, root, heads, datetime(2026, 12, 11, 18, 7, tzinfo=c.KST))
            self.assertEqual(again["slots"], [])
            self.assertNotEqual(again["mode"], "full")
            self.assertEqual(again["status"], "no-change")

    def test_runner_without_schedule_record_repeats_latest_slot(self):
        """수정 전 동작의 원인 재현: 기록이 없으면 매 실행이 최근 정시 슬롯을 미완료로 본다."""
        from schedule_v2 import pending_slots
        self.assertEqual(pending_slots(CONFIG, {"slots": {}}, datetime(2026, 12, 13, 17, 0, tzinfo=c.KST)), ["2026-12-13T09"])

    def test_publisher_publishes_only_a_newer_completed_slot(self):
        with workspace() as root:
            c.atomic(root / "docs/evidence/schedule.json", {"last_success_slot": "2026-12-13T09", "slots": {}})
            newer = json.dumps({"last_success_slot": "2026-12-13T18"}).encode()
            same = json.dumps({"last_success_slot": "2026-12-13T09"}).encode()
            older = json.dumps({"last_success_slot": "2026-12-12T18"}).encode()
            self.assertTrue(publisher.schedule_advanced({"docs/evidence/schedule.json": newer}, root))
            self.assertFalse(publisher.schedule_advanced({"docs/evidence/schedule.json": same}, root))
            self.assertFalse(publisher.schedule_advanced({"docs/evidence/schedule.json": older}, root))
            self.assertFalse(publisher.schedule_advanced({}, root))

    def test_dashboard_slot_label(self):
        self.assertEqual(d.slot_label("2026-12-13T09"), "12/13 09시 완료")
        self.assertEqual(d.slot_label(None), "기록 없음 (확인 전)")


class LiveStatusRegressions(unittest.TestCase):
    def test_header_links_live_clock_badge_and_alert_issues(self):
        text = d.live_status({"clock_repo": "parksunsu0113/MyStyle-Clock"})
        self.assertIn("https://github.com/parksunsu0113/MyStyle-Clock/actions/workflows/clock.yml/badge.svg", text)
        self.assertIn("https://github.com/parksunsu0113/MyStyle-Clock/issues", text)
        self.assertEqual(d.live_status({"clock_repo": None}), "")


if __name__ == "__main__":
    unittest.main()
