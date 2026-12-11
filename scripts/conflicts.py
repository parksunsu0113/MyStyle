"""True Git three-way text merges in an isolated local object database, no checkout."""
import itertools
import os
from pathlib import Path
import subprocess
import tempfile
import time


def merge_pair(root, left_sha, right_sha, timeout=15):
    from control import git
    if left_sha == right_sha:
        return {"status": "identical", "paths": [], "method": "identical-commit"}
    try:
        base_result = subprocess.run(["git", "-c", "core.hooksPath=/dev/null", "-C", str(root), "merge-base", left_sha, right_sha],
                                     capture_output=True, timeout=timeout)
    except subprocess.TimeoutExpired:
        return {'status':'timeout','paths':[],'method':'merge-base'}
    if base_result.returncode == 1:
        # No common ancestor is a valid graph state, not a scan failure.
        def tree(sha):
            result = {}
            for entry in filter(None, git(root,"ls-tree","-r","-z",sha).split("\0")):
                meta,path = entry.split("\t",1)
                result[path] = meta.split()[2]
            return result
        try:
            left,right = tree(left_sha),tree(right_sha)
        except RuntimeError:
            return {'status':'unverified','paths':[],'method':'unrelated-tree-read','reason':'Object read failed after no merge base'}
        shared = sorted(set(left) & set(right))
        different = [path for path in shared if left[path] != right[path]]
        return {"status":"unrelated-history","paths":[],"base":None,"method":"merge-base-and-tree-overlap",
                "shared_paths":shared,"different_content_paths":different,
                "integration":"No normal three-way merge base; path collisions are risks, not proven merge conflicts"}
    if base_result.returncode != 0:
        return {"status":"unverified","paths":[],"method":"merge-base","returncode":base_result.returncode,
                "reason":"Git object/ref/command failure; not classified as unrelated history"}
    base = base_result.stdout.decode("utf-8","replace").strip()
    objects = Path(git(root, "rev-parse", "--git-path", "objects").strip())
    if not objects.is_absolute():
        objects = root / objects
    parent = root / ".control/merge-scratch"
    parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=parent) as folder:
        scratch = Path(folder)
        # Ignore global/system Git configuration, merge drivers and attributes.
        env = {k: v for k, v in os.environ.items() if k.upper() in {"PATH", "SYSTEMROOT", "WINDIR", "TEMP", "TMP"}}
        env.update(GIT_CONFIG_NOSYSTEM="1", GIT_CONFIG_GLOBAL=os.devnull, GIT_ATTR_NOSYSTEM="1",
                   HOME=str(scratch), XDG_CONFIG_HOME=str(scratch), GIT_ALTERNATE_OBJECT_DIRECTORIES=str(objects.resolve()))
        def run(*args):
            return subprocess.run(["git", "-c", "core.hooksPath=/dev/null", "-c", "core.attributesFile=/dev/null", "-C", str(scratch), *args],
                                  env=env, capture_output=True, timeout=timeout)
        result = run("init", "--bare", "--quiet")
        if result.returncode:
            raise RuntimeError("임시 merge object DB 생성 실패")
        try:
            result = run("merge-tree", "--write-tree", "--messages", "--name-only", "-z", left_sha, right_sha)
        except subprocess.TimeoutExpired:
            return {"status": "timeout", "paths": [], "base": base, "method": "isolated-git-merge-tree"}
        if result.returncode not in (0, 1):
            return {"status": "unverified", "paths": [], "base": base, "method": "isolated-git-merge-tree", "returncode": result.returncode}
        chunks = result.stdout.decode("utf-8", "replace").split("\0")
        paths = []
        for chunk in chunks[1:]:
            if not chunk:
                break
            paths.append(chunk)
        return {"status": "conflict" if result.returncode == 1 else "clean-text-merge", "paths": paths,
                "base": base, "method": "isolated-git-merge-tree", "runtime_compatibility": "unverified"}


def analyze_pairs(root, heads, previous=None, *, max_pairs=64, deadline=None):
    from control import BRANCH, now
    # Team pairs plus the permitted branch; main is only a shared history source.
    names = [b for b in heads if b != "main"]
    previous = previous or {}
    output = {}
    for index, (left, right) in enumerate(itertools.combinations(names, 2)):
        key = "\0".join(sorted((left, right)))
        shas = [heads[left], heads[right]]
        old = previous.get(key)
        if old and old.get("shas") == shas and old.get("status") in {"identical", "clean-text-merge", "conflict", "unrelated-history"}:
            output[key] = old
            continue
        if index >= max_pairs or (deadline and time.monotonic() > deadline):
            result = {"status": "limit-not-inspected", "paths": []}
        else:
            result = merge_pair(root, *shas)
        output[key] = {"branches": [left, right], "shas": shas, "checked_at": now(), **result}
    return output
