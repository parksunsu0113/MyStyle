"""Report bundles and gated, single-branch publication. Execution disabled by default."""
import argparse
import hashlib
import json
from pathlib import Path, PurePosixPath
import subprocess
import sys
import zipfile

from control import BRANCH, REPOSITORY, ROOT, atomic, configuration, git, guard, now, read_json, remote_heads
from persistence import journal, retry

EXACT = {"README.md", "docs/AI_COMPACT.md", "docs/WORKING_SUMMARY.md", "docs/TODO.md", "docs/BRANCH_REPORT.md",
         "docs/ERROR_LOG.md", "docs/TEST_REPORT.md", "docs/evidence/state.json", "docs/evidence/dashboard.json", "docs/evidence/schedule.json"}


def schedule_advanced(files, root):
    """번들의 정시 전체 검사 완료 슬롯이 현재 브랜치 기록보다 새로우면 결과가 같아도 게시할 가치가 있다."""
    raw = files.get("docs/evidence/schedule.json")
    if raw is None:
        return False
    incoming = json.loads(raw).get("last_success_slot")
    current = read_json(root / "docs/evidence/schedule.json", {}).get("last_success_slot")
    return bool(incoming) and (current is None or incoming > current)


def allowed(path):
    parts = PurePosixPath(path).parts
    if not parts or path.startswith(("/", "\\")) or ":" in path or ".." in parts or "\\" in path:
        return False
    if path in EXACT:
        return True
    if path.startswith("assets/dashboard/"):
        return len(parts) == 3 and path.endswith(".svg")
    if path.startswith("docs/daily/"):
        return len(parts) == 3 and path.endswith(".md")
    if path.startswith("docs/evidence/history/"):
        return path.endswith((".json", ".log"))
    return path.startswith("docs/evidence/tests-") and len(parts) == 3 and path.endswith(".txt")


def run_key(root):
    state = read_json(root / "docs/evidence/state.json")
    failures = sorted(p.name for p in (root / "docs/evidence/history/failures").glob("*.json"))
    if not state or (not state.get("runs") and not failures):
        raise RuntimeError("실제 검사 기록 없음")
    latest = state["runs"][-1] if state.get("runs") else {}
    if latest and (latest.get("status") != "success" or latest.get("source") != "real-remote"):
        raise RuntimeError("성공한 실제 원격 검사만 게시 가능")
    identity = {"source_head": git(root, "rev-parse", "HEAD").strip(), "heads": state.get("remote_heads"),
                "observation": latest.get("started_at"), "failures": failures, "schedule": read_json(root / "docs/evidence/schedule.json", {}).get("last_success_slot")}
    return hashlib.sha256(json.dumps(identity, sort_keys=True).encode()).hexdigest()


def export_bundle(root, destination):
    guard(root)
    key = run_key(root)
    files = {}
    for path in root.rglob("*"):
        relative = path.relative_to(root).as_posix()
        if path.is_file() and allowed(relative):
            if path.is_symlink():
                raise RuntimeError("보고서 symlink 금지")
            data = path.read_bytes()
            files[relative] = {"sha256": hashlib.sha256(data).hexdigest(), "size": len(data)}
    source_changes = git(root, "diff", "--name-only", "HEAD", "--", "scripts", "tests", ".github", "AGENTS.md").strip()
    untracked_sources = [p for p in git(root,"ls-files","--others","--exclude-standard","-z").split("\0") if p.startswith(("scripts/","tests/",".github/"))]
    manifest = {"schema": 2, "repository": REPOSITORY, "branch": BRANCH, "source_head": git(root, "rev-parse", "HEAD").strip(),
                "trusted_source_clean": not source_changes and not untracked_sources, "run_key": key, "created_at": now(), "files": files}
    state = read_json(root / 'docs/evidence/state.json', {})
    if state.get('operations', {}).get('report_policy') == 'semantic-v1':
        from operations import result_digest
        manifest['operations_result_digest'] = result_digest(state)
    destination.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(destination, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        archive.writestr("manifest.json", json.dumps(manifest, ensure_ascii=False))
        for relative in files:
            archive.writestr(relative, (root / relative).read_bytes())
    return manifest


def read_bundle(bundle):
    with zipfile.ZipFile(bundle) as archive:
        infos = archive.infolist()
        names = [i.filename for i in infos]
        if len(names) != len(set(names)) or names.count("manifest.json") != 1:
            raise RuntimeError("중복 bundle 항목")
        if len(names) > 10000 or sum(i.file_size for i in infos) > 128 * 1024 * 1024 or any(i.file_size > 20 * 1024 * 1024 for i in infos):
            raise RuntimeError("bundle 크기 제한")
        for info in infos:
            if ((info.external_attr >> 16) & 0o170000) == 0o120000:
                raise RuntimeError("bundle symlink 금지")
        manifest = json.loads(archive.read("manifest.json"))
        if manifest.get("schema") != 2 or manifest.get("repository") != REPOSITORY or manifest.get("branch") != BRANCH:
            raise RuntimeError("bundle 작업 범위 불일치")
        files = manifest.get("files", {})
        if set(names) != {"manifest.json", *files} or not all(allowed(p) for p in files):
            raise RuntimeError("허용되지 않은 보고서 경로")
        data = {}
        for relative, entry in files.items():
            value = archive.read(relative)
            if len(value) != entry["size"] or hashlib.sha256(value).hexdigest() != entry["sha256"]:
                raise RuntimeError("bundle 내용 해시 불일치")
            data[relative] = value
        return manifest, data


def apply_bundle(root, bundle):
    guard(root)
    manifest, files = read_bundle(bundle)
    if manifest["source_head"] != git(root, "rev-parse", "HEAD").strip():
        raise RuntimeError("검사 이후 원본 branch 변경; 오래된 보고서 적용 중단")
    # Validate every target before the first write, including ancestor symlinks.
    for relative in files:
        target = root / relative
        if target.is_symlink() or root.resolve() not in target.resolve().parents:
            raise RuntimeError("bundle 대상 경로 탈출")
    from persistence import transaction
    with transaction(root):
        for relative, value in files.items():
            target = root / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            temp = target.with_name(target.name + ".bundle")
            temp.write_bytes(value)
            temp.replace(target)
    return manifest


def publish(root, bundle, approved_sha):
    guard(root, BRANCH)
    config = configuration(root)
    # Both gates are required. This task leaves the configuration gate false.
    if not config.get("remote_publish_enabled") or not approved_sha:
        raise PermissionError("원격 게시 비활성: 설정 활성화와 사용자의 정확한 source SHA 승인 필요")
    from controller_policy import enforce
    enforce(config)
    current = git(root, "rev-parse", "HEAD").strip()
    manifest, files = read_bundle(bundle)
    if approved_sha != current or manifest["source_head"] != current:
        raise RuntimeError("승인 SHA / 검사 SHA / 현재 HEAD 불일치")
    if manifest.get("trusted_source_clean") is not True:
        raise RuntimeError("미커밋 분석 코드에서 만든 bundle은 검토 전용이며 게시할 수 없음")
    if git(root, "status", "--porcelain").strip():
        raise RuntimeError("게시 checkout에 기존 변경 존재; 보존하고 중단")
    before = remote_heads(root)
    if before[BRANCH] != current:
        raise RuntimeError("원격에 새 작업 존재; 자동 rebase/force 금지")
    if manifest.get('operations_result_digest'):
        from operations import result_digest
        incoming = json.loads(files['docs/evidence/state.json'])
        if manifest['operations_result_digest'] != result_digest(incoming):
            raise RuntimeError('운영 결과 digest 불일치')
        if result_digest(incoming) == result_digest(read_json(root / 'docs/evidence/state.json', {})):
            if not schedule_advanced(files, root):
                return {'status': 'no-change', 'reason': 'Observation-only change; no report commit', 'run_key': manifest['run_key']}
    receipts_path = root / "docs/evidence/published-runs.json"
    receipts = read_json(receipts_path, {"runs": {}})
    if manifest["run_key"] in receipts["runs"]:
        return {"status": "already-published", "run_key": manifest["run_key"]}
    apply_bundle(root, bundle)
    # A byte-identical bundle does not produce an empty commit or receipt-only commit.
    changed = git(root, "diff", "--name-only", "-z").split("\0")
    untracked = git(root, "ls-files", "--others", "--exclude-standard", "-z").split("\0")
    paths = sorted(set(filter(None, changed + untracked)))
    if not paths:
        return {"status": "no-change", "run_key": manifest["run_key"]}
    if any(not allowed(p) for p in paths):
        raise RuntimeError("자동 게시가 코드 또는 허용 범위 밖 파일을 변경함")
    receipts["runs"][manifest["run_key"]] = {"at": now(), "source_head": current, "branch": BRANCH}
    atomic(receipts_path, receipts)
    paths.append("docs/evidence/published-runs.json")
    git(root, "add", "--", *paths)
    git(root, "diff", "--cached", "--check")
    git(root, "-c", "user.name=MyStyle Automation", "-c", "user.email=mystyle-automation@users.noreply.github.com",
        "commit", "-m", f"chore(control-center): reports {manifest['run_key'][:12]} [skip ci]")
    committed = git(root, "rev-parse", "HEAD").strip()
    url = f"https://github.com/{REPOSITORY}.git"
    def push_once():
        enforce(config) # A running job observes a newly activated stop switch before each push.
        heads = remote_heads(root)
        if heads[BRANCH] == committed:
            return
        if heads != before:
            raise ValueError("push 전 원격 변경 감지; 다른 작업 보존")
        # gh reads GH_TOKEN from its environment; credentials never enter argv/logs.
        result = subprocess.run(["git", "-c", "core.hooksPath=/dev/null", "-c", "credential.helper=", "-c", "credential.helper=!gh auth git-credential",
                                 "-C", str(root), "push", url, f"HEAD:refs/heads/{BRANCH}"], capture_output=True, timeout=60)
        if result.returncode:
            raise RuntimeError(f"허용 branch push 실패 (exit {result.returncode}); force/rebase 수행 안 함")
    retry(push_once, root=root, label="approved-report-push", attempts=config.get("retry_attempts", 3))
    after = remote_heads(root)
    if after[BRANCH] != committed or any(after.get(b) != sha for b, sha in before.items() if b != BRANCH):
        raise RuntimeError("게시 후 원격 SHA 재검증 필요")
    return {"status": "published", "sha": committed, "run_key": manifest["run_key"]}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=["export", "plan", "publish"])
    parser.add_argument("--bundle", type=Path, default=ROOT / ".control/report-bundle.zip")
    parser.add_argument("--approved-source-sha")
    args = parser.parse_args()
    guard(ROOT)
    if args.command == "export":
        manifest = export_bundle(ROOT, args.bundle)
        print(json.dumps({"source_head": manifest["source_head"], "trusted_source_clean": manifest["trusted_source_clean"], "run_key": manifest["run_key"], "files": len(manifest["files"]), "remote_write": False}, indent=2))
    elif args.command == "plan":
        manifest, _ = read_bundle(args.bundle)
        print(json.dumps({"source_head": manifest["source_head"], "files": sorted(manifest["files"]), "enabled": configuration(ROOT).get("remote_publish_enabled", False), "remote_write": False}, ensure_ascii=False, indent=2))
    else:
        print(json.dumps(publish(ROOT, args.bundle, args.approved_source_sha), ensure_ascii=False, indent=2))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
