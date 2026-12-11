import copy
from datetime import datetime
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import control as c
import dashboard as d


class AnalyzerTests(unittest.TestCase):
    def scan(self, sources, files=None):
        return c.analyze("fixture", "a" * 40, sources, set(files or sources))

    def test_python_syntax_never_executes(self):
        with tempfile.TemporaryDirectory() as folder:
            sentinel = Path(folder) / "must-not-exist"
            source = f"from pathlib import Path\nPath({str(sentinel)!r}).touch()\ndef broken(\n"
            findings, checks = self.scan({"bad.py": source})
            self.assertEqual(findings[0]["type"], "python-syntax")
            self.assertEqual(checks["python_syntax"], 1)
            self.assertFalse(sentinel.exists())

    def test_valid_python(self):
        self.assertEqual(self.scan({"ok.py": "value = 1\n"})[0], [])

    def test_json_syntax(self):
        findings, _ = self.scan({"package.json": '{"name":'})
        self.assertEqual(findings[0]["type"], "json-syntax")

    def test_missing_relative_import(self):
        findings, _ = self.scan({"src/app.ts": "import x from './missing';"})
        self.assertEqual(findings[0]["type"], "missing-relative-import")
        self.assertEqual(findings[0]["verification"], "검토 필요")

    def test_relative_import_resolves_index(self):
        findings, _ = self.scan({"src/app.ts": "import x from './lib';"}, {"src/app.ts", "src/lib/index.ts"})
        self.assertEqual(findings, [])

    def test_python_relative_import(self):
        findings, _ = self.scan({"pkg/a.py": "from .missing import x\n"})
        self.assertEqual(findings[0]["type"], "missing-relative-import")

    def test_python_parent_import(self):
        self.assertTrue(c.resolve_local("pkg/sub/a.py", "..util", {"pkg/util.py"}, True))

    def test_undeclared_dependency_and_builtin(self):
        findings, _ = self.scan({"package.json": '{}', "a.js": "import x from 'unknown'; import fs from 'node:fs';"})
        self.assertEqual(len(findings), 1)
        self.assertEqual(findings[0]["type"], "undeclared-dependency")

    def test_nearest_package(self):
        findings, _ = self.scan({"package.json": '{}', "app/package.json": '{"dependencies":{"react":"1"}}', "app/a.js": "import R from 'react';"})
        self.assertFalse(findings)

    def test_conflict_marker(self):
        findings, _ = self.scan({"a.ts": "<<<<<<< HEAD\nconst a = 1;\n=======\n>>>>>>> other\n"})
        self.assertEqual(sum(f["type"] == "conflict-marker" for f in findings), 3)

    def test_secrets_are_redacted(self):
        secret = "AKIA" + "X" * 16
        findings, _ = self.scan({"a.py": f"key = '{secret}'\n"})
        self.assertEqual(findings[0]["type"], "possible-secret")
        self.assertNotIn(secret, json.dumps(findings))

    def test_duplicate_file(self):
        source = "\n".join(f"x{i} = {i}" for i in range(15))
        findings, _ = self.scan({"a.py": source, "b.py": source})
        self.assertEqual(findings[0]["type"], "duplicate-file")

    def test_no_code_is_not_normal(self):
        findings, checks = self.scan({"README.md": "Hello"})
        self.assertFalse(findings)
        self.assertTrue(all(x == 0 for x in checks.values()))

    def test_dedup_resolved_reopened(self):
        state = c.initial_state()
        findings, _ = self.scan({"bad.py": "def ("})
        c.reconcile(state, "fixture", "a", copy.deepcopy(findings), True, "t1")
        c.reconcile(state, "fixture", "a", copy.deepcopy(findings), True, "t2")
        self.assertEqual(len(state["findings"]), 1)
        self.assertEqual(state["findings"][0]["first_seen"], "t1")
        c.reconcile(state, "fixture", "b", [], False, "t3")
        self.assertEqual(state["findings"][0]["status"], "open")
        c.reconcile(state, "fixture", "b", [], True, "t4")
        self.assertEqual(state["findings"][0]["status"], "resolved")
        c.reconcile(state, "fixture", "c", copy.deepcopy(findings), True, "t5")
        self.assertEqual(state["findings"][0]["status"], "open")
        self.assertIsNone(state["findings"][0]["resolved_at"])


class PersistenceTests(unittest.TestCase):
    def test_lock_blocks_concurrent_and_cleans_after_failure(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            with self.assertRaises(ValueError):
                with c.lock(root):
                    with self.assertRaises(RuntimeError):
                        with c.lock(root):
                            pass
                    raise ValueError("fixture failure")
            self.assertFalse((root / ".control/run.lock").exists())

    def test_atomic_and_backup_recovery(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            state = c.initial_state()
            c.save(root, state)
            state["events"].append({"fixture": True})
            c.save(root, state)
            (root / "docs/evidence/state.json").write_text("corrupt", encoding="utf-8")
            c.recover(root)
            self.assertEqual(c.load(root)["events"], [])
            self.assertTrue(list((root / "docs/archive").glob("state-before-recovery-*.json")))

    def test_active_lock_cannot_be_recovered(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            with c.lock(root):
                with self.assertRaises(RuntimeError):
                    c.recover(root, True)

    def test_corrupt_state_does_not_destroy_backup(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            c.save(root, c.initial_state())
            c.save(root, c.initial_state())
            backup = (root / ".control/state.backup.json").read_bytes()
            (root / "docs/evidence/state.json").write_text("bad", encoding="utf-8")
            with self.assertRaises(json.JSONDecodeError):
                c.save(root, c.initial_state())
            self.assertEqual((root / ".control/state.backup.json").read_bytes(), backup)

    def test_managed_preserves_human_notes(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "a.md"
            path.write_text(f"human before\n{d.START}\nold\n{d.END}\nhuman after", encoding="utf-8")
            d.managed(path, "a", "new")
            content = path.read_text(encoding="utf-8")
            self.assertIn("human before", content)
            self.assertIn("human after", content)
            self.assertNotIn("old", content)

    def test_unmanaged_document_is_not_overwritten(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "a.md"
            path.write_text("existing", encoding="utf-8")
            with self.assertRaises(RuntimeError):
                d.managed(path, "a", "replace")


class RepositoryTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.raw("init", "-b", c.BRANCH)
        self.raw("config", "user.name", "Fixture")
        self.raw("config", "user.email", "fixture@example.invalid")
        self.raw("remote", "add", "origin", "https://github.com/parksunsu0113/MyStyle.git")
        (self.root / "README.md").write_text("fixture only", encoding="utf-8")
        self.commit()
        self.config = {"timeout_seconds": 60, "max_files": 20, "max_blob_bytes": 10000, "max_total_bytes": 30000, "schedule_hours_kst": [9, 18]}

    def tearDown(self):
        # Windows read-only git objects can prevent TemporaryDirectory cleanup.
        import shutil
        def repair(func, path, exc):
            os.chmod(path, 0o700)
            func(path)
        shutil.rmtree(self.root, onerror=repair)
        self.temp.cleanup()

    def raw(self, *args):
        return subprocess.run(["git", "-C", str(self.root), *args], capture_output=True, check=True).stdout.decode().strip()

    def commit(self):
        self.raw("add", ".")
        self.raw("commit", "-m", "fixture")
        return self.raw("rev-parse", "HEAD")

    def fake_inspect(self, state, rescan=False, config=None):
        sha = self.raw("rev-parse", "HEAD")
        heads = {c.BRANCH: sha, "team-fixture": sha, "main": sha}
        for branch in heads:
            self.raw("update-ref", f"refs/remotes/origin/{branch}", sha)
        real_git = c.git
        def isolated_git(root, *args, **kwargs):
            if args[0] == "fetch":
                return ""
            return real_git(root, *args, **kwargs)
        with patch.object(c, "remote_heads", return_value=heads), patch.object(c, "git", side_effect=isolated_git):
            return c.inspect(self.root, state, config or self.config, rescan=rescan)

    def test_scope_guard_and_wrong_target(self):
        self.assertEqual(c.guard(self.root)["branch"], c.BRANCH)
        for branch in ("main", "other", f"{c.BRANCH}/other", "장경준선배"):
            with self.assertRaises(RuntimeError):
                c.guard(self.root, branch)

    def test_main_and_other_checkout_blocked(self):
        for branch in ("main", "teammate"):
            self.raw("checkout", "-b", branch)
            with self.assertRaises(RuntimeError):
                c.guard(self.root)

    def test_wrong_remote_and_push_url_blocked(self):
        self.raw("remote", "set-url", "origin", "https://github.com/other/MyStyle.git")
        with self.assertRaises(RuntimeError):
            c.guard(self.root)
        self.raw("remote", "set-url", "origin", "https://github.com/parksunsu0113/MyStyle.git")
        self.raw("remote", "set-url", "--push", "origin", "https://github.com/other/MyStyle.git")
        with self.assertRaises(RuntimeError):
            c.guard(self.root)

    def test_unexpected_remote_and_subdirectory_blocked(self):
        self.raw("remote", "add", "other", "https://example.invalid/repo")
        with self.assertRaises(RuntimeError):
            c.guard(self.root)
        self.raw("remote", "remove", "other")
        child = self.root / "sub"
        child.mkdir()
        with self.assertRaises(RuntimeError):
            c.guard(child)

    def test_initial_no_code_and_cache_without_checkout(self):
        state = c.initial_state()
        before = self.raw("rev-parse", "HEAD")
        first = self.fake_inspect(state)
        second = self.fake_inspect(state)
        self.assertEqual(len(first["checked"]), 3)
        self.assertEqual(len(second["checked"]), 0)
        self.assertEqual(len(second["cached"]), 3)
        self.assertEqual(state["branches"]["team-fixture"]["status"], "no-code")
        self.assertEqual(self.raw("branch", "--show-current"), c.BRANCH)
        self.assertEqual(self.raw("rev-parse", "HEAD"), before)

    def test_new_commit_detection_error_report_and_resolution(self):
        state = c.initial_state()
        self.fake_inspect(state)
        (self.root / "bad.py").write_text("def (", encoding="utf-8")
        sha = self.commit()
        self.fake_inspect(state)
        self.assertEqual(state["branches"]["team-fixture"]["sha"], sha)
        self.assertEqual(state["branches"]["team-fixture"]["changed_files"], ["bad.py"])
        count = len(state["findings"])
        self.fake_inspect(state, rescan=True)
        self.assertEqual(len(state["findings"]), count)
        (self.root / "bad.py").write_text("value = 1\n", encoding="utf-8")
        self.commit()
        self.fake_inspect(state)
        self.assertTrue(all(f["status"] == "resolved" for f in state["findings"]))

    def test_size_limit_marks_partial(self):
        (self.root / "big.py").write_text("#" * 15000, encoding="utf-8")
        self.commit()
        state = c.initial_state()
        self.fake_inspect(state)
        self.assertEqual(state["branches"]["team-fixture"]["status"], "partial")
        self.assertTrue(state["branches"]["team-fixture"]["skipped"])

    def test_timeout_does_not_publish_partial_state(self):
        state = c.initial_state()
        before = copy.deepcopy(state)
        with patch.object(c, "remote_heads", side_effect=TimeoutError("fixture network timeout")):
            with self.assertRaises(TimeoutError):
                c.inspect(self.root, state, self.config)
        self.assertEqual(before, state)

    def test_render_metrics_links_svg_and_history(self):
        state = c.initial_state()
        self.fake_inspect(state)
        tasks = [{"id": "T1", "priority": "P1", "status": "done", "title": "fixture", "evidence": "fixture"}]
        c.atomic(self.root / "docs/evidence/tasks.json", tasks)
        (self.root / "README.md").unlink()
        for name in ("AGENTS.md", "docs/AUTOMATION.md", "docs/PROJECT_SUMMARY.md", "docs/CHANGELOG.md", "docs/KNOWLEDGE.md", "docs/DECISIONS.md"):
            path = self.root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text("fixture", encoding="utf-8")
        d.render(self.root, state, self.config)
        self.assertEqual(c.validate_generated(self.root, state), [])
        m = d.metrics(state, tasks)
        self.assertEqual(m["team_branches"], 1)
        self.assertEqual(m["normal"], 0)
        self.assertEqual(m["no_code"], 1)
        events = copy.deepcopy(state["events"])
        d.render(self.root, state, self.config)
        self.assertEqual(state["events"], events)
        self.assertEqual(len(list((self.root / "assets/dashboard").glob("*.svg"))), 16)
        removed = self.root / "assets/dashboard/tasks-dark.svg"
        content = removed.read_text(encoding="utf-8")
        removed.unlink()
        self.assertTrue(any("tasks-dark.svg" in error for error in c.validate_generated(self.root, state)))
        removed.write_text(content, encoding="utf-8")
        self.assertEqual(c.validate_generated(self.root, state), [])
        state["deployment"] = {"publication": "pending", "actions": {"status": "pending"}, "schedule": {"status": "blocked-default-branch"}}
        d.render(self.root, state, self.config)
        preview = (self.root / "README.md").read_text(encoding="utf-8")
        self.assertIn("ACTIONS PENDING", preview)
        self.assertIn("SCHEDULE BLOCKED", preview)
        self.assertNotIn("ACTIONS VERIFIED", preview)
        state["deployment"]["publication"] = "published"
        state["deployment"]["actions"] = {"status": "success", "run_url": "https://github.com/example/run"}
        d.render(self.root, state, self.config)
        preview = (self.root / "README.md").read_text(encoding="utf-8")
        self.assertIn("PUBLISHED", preview)
        self.assertIn("ACTIONS VERIFIED", preview)
        self.assertIn("https://github.com/example/run", preview)
        self.assertNotIn("원격 반영 없이 로컬에서 완성", preview)
        self.assertEqual(c.validate_generated(self.root, state), [])


class ScheduleTests(unittest.TestCase):
    def test_next_kst_slot(self):
        config = {"schedule_hours_kst": [9, 18]}
        for hour, expected in ((8, "09:00:00"), (9, "18:00:00"), (18, "09:00:00")):
            stamp = datetime(2026, 12, 10, hour, 0, tzinfo=c.KST)
            self.assertIn(expected, c.next_slot(config, stamp))
        self.assertTrue(c.next_slot(config, datetime(2026, 12, 10, 18, 0, tzinfo=c.KST)).startswith("2026-12-11"))

    def test_scheduler_due(self):
        from scheduled_run import due_slot
        config = {"schedule_hours_kst": [9, 18]}
        self.assertEqual(due_slot(config, datetime(2026, 12, 10, 9, 2, tzinfo=c.KST)), "2026-12-10T09")
        self.assertIsNone(due_slot(config, datetime(2026, 12, 10, 8, 59, tzinfo=c.KST)))
        self.assertIsNone(due_slot(config, datetime(2026, 12, 10, 9, 15, tzinfo=c.KST)))

    def test_scheduler_success_is_not_repeated(self):
        import scheduled_run as scheduler
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            with patch.object(scheduler, "ROOT", root), patch.object(scheduler, "guard"), patch.object(scheduler, "configuration", return_value={"timeout_seconds": 3}), patch.object(scheduler, "due_slot", return_value="2026-12-10T09"), patch.object(scheduler.subprocess, "run", return_value=subprocess.CompletedProcess([], 0)) as run:
                self.assertEqual(scheduler.main(), 0)
                self.assertEqual(scheduler.main(), 0)
                self.assertEqual(run.call_count, 1)
                self.assertEqual(c.read_json(root / ".control/schedule.json")["last_success_slot"], "2026-12-10T09")

    def test_scheduler_failure_is_retryable_and_logs_preserved(self):
        import scheduled_run as scheduler
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            with patch.object(scheduler, "ROOT", root), patch.object(scheduler, "guard"), patch.object(scheduler, "configuration", return_value={"timeout_seconds": 3}), patch.object(scheduler, "due_slot", return_value="2026-12-10T09"), patch.object(scheduler.subprocess, "run", return_value=subprocess.CompletedProcess([], 1)) as run:
                self.assertEqual(scheduler.main(), 1)
                self.assertEqual(scheduler.main(), 1)
                self.assertEqual(run.call_count, 2)
                self.assertFalse((root / ".control/schedule.json").exists())
                self.assertEqual(len(list((root / ".control/scheduled").glob("*.log"))), 2)
                self.assertFalse((root / ".control/scheduler.lock").exists())

    def test_scheduler_timeout_releases_lock(self):
        import scheduled_run as scheduler
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            with patch.object(scheduler, "ROOT", root), patch.object(scheduler, "guard"), patch.object(scheduler, "configuration", return_value={"timeout_seconds": 3}), patch.object(scheduler, "due_slot", return_value="2026-12-10T09"), patch.object(scheduler.subprocess, "run", side_effect=subprocess.TimeoutExpired("fixture", 3)):
                with self.assertRaises(subprocess.TimeoutExpired):
                    scheduler.main()
                self.assertFalse((root / ".control/scheduler.lock").exists())


if __name__ == "__main__":
    unittest.main()
