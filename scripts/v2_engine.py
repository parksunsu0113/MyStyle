"""Incremental static inspection, stable issue identity and remote branch lifecycle."""
import copy
import hashlib
import json
from pathlib import PurePosixPath
import time

from analysis_v2 import JS_EXT, PRIORITY, analyze_selected, anchor, dependency_findings

GENERATED = ("docs/evidence/", "docs/archive/", "assets/dashboard/")
MANIFESTS = {"package.json", "package-lock.json", "npm-shrinkwrap.json", "bun.lock", "tsconfig.json", "jsconfig.json", "requirements.txt", "pyproject.toml", "yarn.lock", "pnpm-lock.yaml"}


def lifecycle(state, heads, stamp):
    before = state.get("remote_heads", {})
    events = state.setdefault("branch_events", [])
    added = set(heads) - set(before)
    removed = set(before) - set(heads)
    for name in sorted(added):
        events.append({"at": stamp, "type": "created" if before else "inventory-initial", "branch": name, "sha": heads[name]})
    for name in sorted(removed):
        events.append({"at": stamp, "type": "deleted", "branch": name, "sha": before[name]})
        for issue in state["findings"]:
            if issue["branch"] == name:
                issue["branch_presence"] = "deleted-not-resolved"
    # Git refs have no rename identity. A unique equal-SHA pair is a candidate only.
    for old in sorted(removed):
        matches = [new for new in added if heads[new] == before[old]]
        reverse = [item for item in removed if before[item] == before[old]]
        if len(matches) == len(reverse) == 1:
            events.append({"at": stamp, "type": "rename-candidate", "from": old, "to": matches[0], "sha": before[old], "verification": "unique equal-SHA inference; not confirmed"})
    return events


def reconcile_v2(state, branch, sha, found, complete, stamp, renames=None):
    from control import reconcile
    renames = renames or {}
    used = set()
    candidates = [f for f in state["findings"] if f["branch"] == branch]
    for item in found:
        possible = [old for old in candidates if old["id"] not in used and old["type"] == item["type"] and
                    old["path"] in {item["path"], renames.get(item["path"])} and
                    ((old.get("anchor") and old["anchor"] == item.get("anchor")) or old["id"] == item["id"])]
        if possible:
            old = min(possible, key=lambda f: (f["path"] != item["path"], abs(f["line"] - item["line"])))
            item["id"] = old["id"]
            used.add(old["id"])
            item["location_history"] = copy.deepcopy(old.get("location_history", [{"sha": old["sha"], "path": old["path"], "line": old["line"]}]))
            location = {"sha": sha, "path": item["path"], "line": item["line"]}
            if item["location_history"][-1] != location:
                item["location_history"].append(location)
        else:
            item["location_history"] = [{"sha": sha, "path": item["path"], "line": item["line"]}]
        item["branch_presence"] = "present"
        item["priority"] = PRIORITY.get(item["severity"], "P2")
    corrected={old['id'] for old in candidates if complete and old.get('sha') == sha and old.get('status') == 'open'
               and old['type'] in {'missing-relative-import','missing-lockfile','lock-parser-unavailable'} and old['id'] not in {f['id'] for f in found}}
    reconcile(state, branch, sha, found, complete, stamp)
    for item in state['findings']:
        if item['id'] in corrected and item['status'] == 'resolved':
            item.update(status='dismissed',dismissed_at=stamp,resolved_at=None,
                        resolution='검사 규칙 보정 후 같은 불변 SHA에서 오탐 제외; 팀원 코드 수정으로 집계하지 않음')


def diff_changes(root, old_sha, new_sha):
    from control import git
    chunks = git(root, "diff", "--name-status", "-M", "-z", old_sha, new_sha).split("\0")
    changed, deleted, renames = set(), set(), {}
    index = 0
    while index < len(chunks) and chunks[index]:
        status = chunks[index]
        path = chunks[index + 1]
        index += 2
        if status.startswith(("R", "C")):
            new_path = chunks[index]
            index += 1
            changed.add(new_path)
            if status.startswith("R"):
                deleted.add(path)
                renames[new_path] = path
        elif status == "D":
            deleted.add(path)
        else:
            changed.add(path)
    return changed, deleted, renames


def inspect_v2(root, state, config, selected=None, rescan=False):
    from control import BRANCH, CODE_EXT, SCANNER, finding, git, now, remote_heads
    from conflicts import analyze_pairs
    started = now()
    deadline = time.monotonic() + config["timeout_seconds"]
    heads = remote_heads(root)
    if selected and selected not in heads:
        raise ValueError("요청한 원격 branch 없음")
    git(root, "fetch", "--no-tags", "origin", "+refs/heads/*:refs/remotes/origin/*", timeout=config["timeout_seconds"])
    from analysis_v2 import PARSER_ROOT
    policy = {"scanner": SCANNER, "parser": "typescript-5.9.3", "advisories": hashlib.sha256((PARSER_ROOT / "advisories.json").read_bytes()).hexdigest(),
              "limits": {k: config[k] for k in ("max_files", "max_blob_bytes", "max_total_bytes")}}
    signature = hashlib.sha256(json.dumps(policy, sort_keys=True).encode()).hexdigest()
    lifecycle(state, heads, started)
    run = {"started_at": started, "mode": "static-only-v2", "source": "real-remote", "checked": [], "cached": [], "status": "success", "file_coverage": {}, "force_full_rescan":rescan,"persistent_cache_used":not rescan}
    blob_cache = {}
    for branch, sha in heads.items():
        if selected and branch != selected:
            continue
        if time.monotonic() > deadline:
            raise TimeoutError("V2 전체 검사 제한시간 초과")
        if git(root, "rev-parse", f"refs/remotes/origin/{branch}").strip() != sha:
            raise RuntimeError("원격 ref 조회 중 변경됨")
        old = state["branches"].get(branch)
        same_policy = old and old.get("signature") == signature and "file_results" in old
        if same_policy and old["sha"] == sha and not rescan and old["status"] != "partial":
            run["cached"].append(branch)
            continue
        entries = git(root, "ls-tree", "-r", "-l", "-z", sha).split("\0")
        blobs, skipped = {}, []
        for entry in filter(None, entries):
            meta, path = entry.split("\t", 1)
            mode, kind, oid, size = meta.split()
            if kind != "blob" or mode == "120000":
                skipped.append(path + " (symlink/submodule)")
            else:
                blobs[path] = {"oid": oid, "size": int(size)}
        files = set(blobs)
        eligible = {p for p in files if not p.startswith(GENERATED) and
                    (PurePosixPath(p).suffix in CODE_EXT | JS_EXT | {".json"} or PurePosixPath(p).name in MANIFESTS | {".env"})}
        changed, deleted, renames = set(files), set(), {}
        full = not same_policy or rescan
        if old and old["sha"] != sha:
            try:
                changed, deleted, renames = diff_changes(root, old["sha"], sha)
            except RuntimeError:
                full = True
        elif old:
            changed = set()
        cache = copy.deepcopy(old.get("file_results", {})) if same_policy else {}
        context_paths = {p for p in eligible if PurePosixPath(p).name in MANIFESTS}
        affected = eligible if full or (changed | deleted) & context_paths or any(PurePosixPath(p).name in MANIFESTS for p in changed | deleted) else (eligible & changed) | {p for p, v in cache.items() if set(v.get("references", [])) & (changed | deleted)}
        affected |= {p for p in eligible if p not in cache or cache[p].get("oid") != blobs[p]["oid"]}
        sources, contexts = {}, {}
        total = 0
        def read(path):
            nonlocal total
            meta = blobs[path]
            if meta["size"] > config["max_blob_bytes"] or total + meta["size"] > config["max_total_bytes"] or len(set(sources) | set(contexts)) >= config["max_files"]:
                skipped.append(path + " (size limit)")
                return None
            if time.monotonic() > deadline:
                raise TimeoutError("V2 소스 읽기 제한시간 초과")
            oid = meta["oid"]
            if oid not in blob_cache:
                blob_cache[oid] = git(root, "show", oid, timeout=min(30, max(1, int(deadline - time.monotonic()))))
            total += meta["size"]
            return blob_cache[oid]
        for path in sorted(context_paths):
            source = read(path)
            if source is not None:
                contexts[path] = source
        for path in sorted(affected):
            source = contexts.get(path) if path in contexts else read(path)
            if source is not None:
                sources[path] = source
        found, checks, references, incomplete = analyze_selected(branch, sha, sources, contexts, files)
        skipped += incomplete
        deps, dep_checks = dependency_findings(branch, sha, contexts, files)
        if dep_checks.get('lock_parser_failures'):
            skipped.append('dependency lockfiles (trusted parser output unavailable)')
        found.extend(anchor(f, contexts.get(f["path"], "")) for f in deps)
        checks.update(dep_checks)
        # JSON context findings always refresh; other unchanged file findings survive.
        evaluated = set(sources) | set(contexts)
        for path in list(cache):
            if path not in files:
                del cache[path]
        for path in evaluated:
            if any(p.startswith(path + " (") for p in skipped):
                continue
            cache[path] = {"oid": blobs[path]["oid"], "references": references.get(path, []),
                           "findings": [copy.deepcopy(f) for f in found if f["path"] == path], "checked_at": started}
        combined = []
        for path, result in cache.items():
            for item in result["findings"]:
                item = copy.deepcopy(item)
                item["sha"] = sha
                item["evidence"] = f"git blob {result['oid']} at {sha}:{path}; parsed {result['checked_at']}; scanner {SCANNER}"
                combined.append(item)
        # Uncached partial results still report newly discovered problems.
        combined.extend(f for f in found if f["path"] not in cache)
        duplicates = {}
        for path in sorted(eligible):
            if PurePosixPath(path).suffix not in CODE_EXT | JS_EXT or blobs[path]["size"] < 160:
                continue
            oid = blobs[path]["oid"]
            if oid in duplicates:
                item = finding(branch, sha, path, 1, "duplicate-file", f"동일 Git blob 파일: {duplicates[oid]}", "low", verified=False)
                item["anchor"] = oid[:24]
                combined.append(item)
            else:
                duplicates[oid] = path
        # Deterministic dedup for a manifest that is both selected and a context.
        combined = list({(f["path"], f["line"], f["type"], f["message"]): f for f in combined}.values())
        reconcile_v2(state, branch, sha, combined, not skipped, started, renames)
        code_count = sum(PurePosixPath(p).suffix in CODE_EXT | JS_EXT for p in eligible)
        has_manual=any(f['branch']==branch and f.get('status')=='open' and f.get('origin')=='AI-static-review' for f in state['findings'])
        status = "partial" if skipped else "issues" if combined or has_manual else "no-code" if code_count == 0 else "static-clean"
        coverage = {"strategy": "full" if full else "incremental", "analyzed_files": sorted(evaluated),
                    "reused_files": sorted(eligible - evaluated), "deleted_files": sorted(deleted), "renamed_files": renames,
                    "generated_excluded": sum(p.startswith(GENERATED) for p in files), "bytes_read": total}
        state["branches"][branch] = {"sha": sha, "checked_at": started, "signature": signature, "status": status,
            "files": len(files), "code_files": code_count, "checks": checks, "skipped": skipped, "changed_files": sorted(changed | deleted),
            "previous_sha": old["sha"] if old else None, "commit": git(root, "log", "-1", "--format=%s", sha).strip(),
            "possible_conflicts": [], "file_results": cache, "file_blobs": blobs, "coverage": coverage,
            "unverified": ["팀원 코드 실행·빌드·타입 검사", "오프라인 목록 밖 취약점", "의미 기반 중복", "런타임 병합 호환성"]}
        run["checked"].append(branch)
        run["file_coverage"][branch] = coverage
    state["conflicts"] = analyze_pairs(root, heads, {} if rescan else state.get("conflicts"), max_pairs=config.get("max_conflict_pairs", 64), deadline=deadline)
    for result in state["conflicts"].values():
        if result["status"] == "conflict":
            for branch in result["branches"]:
                if branch in state["branches"]:
                    state["branches"][branch]["possible_conflicts"] = sorted(set(state["branches"][branch]["possible_conflicts"]) | set(result["paths"]))
    state.update(remote_heads=heads, inventory_at=started, schema=2)
    run["finished_at"] = now()
    state["runs"].append(run)
    state["events"].append({"at": run["finished_at"], "actor": "script", "message": f"V2 원격 정적 검사 {len(run['checked'])}개 / SHA 재사용 {len(run['cached'])}개; 팀원 코드 실행 없음"})
    return run
