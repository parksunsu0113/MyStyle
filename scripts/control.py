#!/usr/bin/env python3
"""MyStyle read-only remote inspection. Python 3.10+, no third-party packages."""
from __future__ import annotations

import argparse
import ast
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
import hashlib
import importlib.util
import json
import os
from pathlib import Path, PurePosixPath
import re
import subprocess
import sys
import time

ROOT = Path(__file__).resolve().parents[1]
REPOSITORY = "parksunsu0113/MyStyle"
BRANCH = "장경준선배"
SCANNER = "2.3.0"
KST = timezone(timedelta(hours=9))
CODE_EXT = {".py", ".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx", ".mts", ".cts", ".java", ".kt", ".go", ".rs", ".c", ".cpp", ".cs", ".vue", ".svelte", ".html", ".css", ".sh", ".ps1"}
URLS = {f"https://github.com/{REPOSITORY}", f"https://github.com/{REPOSITORY}.git", f"git@github.com:{REPOSITORY}.git", f"ssh://git@github.com/{REPOSITORY}.git"}


def now():
    return datetime.now(KST).isoformat(timespec="seconds")


def git(root, *args, timeout=60):
    # Git object reads only; no checkout of inspected branches or code execution.
    result = subprocess.run(["git", "-c", "core.hooksPath=/dev/null", "-C", str(root), *args],
                            capture_output=True, timeout=timeout)
    if result.returncode:
        raise RuntimeError(f"git {args[0]} failed ({result.returncode}): " + result.stderr.decode("utf-8", "replace")[:1000])
    return result.stdout.decode("utf-8", "replace")


def guard(root=ROOT, target=None):
    root = Path(root).resolve()
    actual = Path(git(root, "rev-parse", "--show-toplevel").strip()).resolve()
    if root != actual:
        raise RuntimeError("작업 루트 불일치")
    if git(root, "branch", "--show-current").strip() != BRANCH:
        raise RuntimeError(f"허용 브랜치는 {BRANCH}뿐입니다")
    remotes = git(root, "remote").splitlines()
    if remotes != ["origin"]:
        raise RuntimeError("origin 외 원격 저장소 또는 누락된 origin")
    urls = git(root, "config", "--get-all", "remote.origin.url").splitlines()
    if len(urls) != 1 or urls[0] not in URLS:
        raise RuntimeError("원격 저장소 주소 불일치")
    pushurls = git(root, "remote", "get-url", "--push", "--all", "origin").splitlines()
    if any(u not in URLS | {"DISABLED_BY_MYSTYLE"} for u in pushurls):
        raise RuntimeError("예상하지 않은 push URL")
    # url.*.insteadOf redirection is reflected in the effective URL.
    if git(root, "remote", "get-url", "origin").strip() not in URLS:
        raise RuntimeError("실효 원격 URL 불일치")
    if target is not None and target != BRANCH:
        raise RuntimeError("다른 브랜치에 대한 쓰기 대상 차단")
    return {"repository": REPOSITORY, "branch": BRANCH, "head": git(root, "rev-parse", "HEAD").strip(),
            "remote": urls[0], "protection": "로컬 검사·push 차단 / 서버 보호 설정 미검증"}


def atomic(path, value):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_name(path.name + ".tmp")
    temp.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.replace(temp, path)


def read_json(path, fallback=None):
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else fallback


def initial_state():
    return {"schema": 1, "branches": {}, "findings": [], "runs": [], "events": [], "tests": None,
            "rendered_at": None, "remote_audits": []}


def load(root):
    return read_json(root / "docs/evidence/state.json", initial_state())


def save(root, state):
    path = root / "docs/evidence/state.json"
    if path.exists():
        # Preserve only valid previous data; a corrupt primary never overwrites recovery data.
        previous = read_json(path)
        atomic(root / ".control/state.backup.json", previous)
    atomic(path, state)
    from persistence import snapshot
    snapshot(root, state)


@contextmanager
def lock(root):
    path = root / ".control/run.lock"
    path.parent.mkdir(parents=True, exist_ok=True)
    try:
        fd = os.open(path, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
    except FileExistsError:
        record = read_json(path)
        if not record or pid_alive(record["pid"]):
            raise RuntimeError("중복 실행 차단: .control/run.lock 확인 후 recover --unlock 사용")
        from persistence import journal
        journal(root, "locks", {"status": "stale-recovered", "pid": record["pid"], "lock": "run"})
        path.unlink()
        try:
            fd = os.open(path, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
        except FileExistsError:
            raise RuntimeError("동시 시작 잠금 차단")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump({"pid": os.getpid(), "started_at": now()}, f)
        yield
    finally:
        path.unlink(missing_ok=True)


def configuration(root):
    config = read_json(root / "scripts/config.json")
    if not config or config.get("repository") != REPOSITORY or config.get("branch") != BRANCH:
        raise RuntimeError("설정의 저장소/브랜치 범위 불일치")
    hours = config.get("schedule_hours_kst")
    if not isinstance(hours, list) or not hours or any(type(h) is not int or not 0 <= h <= 23 for h in hours):
        raise RuntimeError("예약 시각은 KST 정수 시각 0~23")
    for key in ("timeout_seconds", "max_files", "max_blob_bytes", "max_total_bytes"):
        if type(config.get(key)) is not int or config[key] <= 0:
            raise RuntimeError(f"잘못된 제한값: {key}")
    ranges = {"retry_attempts": (1, 5), "retry_delay_seconds": (0, 30), "catchup_days": (1, 30),
              "max_catchup_slots": (1, 60), "max_slot_attempts": (1, 30), "max_conflict_pairs": (1, 256)}
    for key, (minimum, maximum) in ranges.items():
        if key in config and (type(config[key]) is not int or not minimum <= config[key] <= maximum):
            raise RuntimeError(f"잘못된 V2 제한값: {key}")
    if "remote_publish_enabled" in config and type(config["remote_publish_enabled"]) is not bool:
        raise RuntimeError("remote_publish_enabled는 boolean이어야 함")
    return config


def next_slot(config, stamp=None):
    stamp = stamp or datetime.now(KST)
    choices = [stamp.replace(hour=h, minute=0, second=0, microsecond=0) + timedelta(days=d)
               for d in (0, 1) for h in config["schedule_hours_kst"]]
    return min(x for x in choices if x > stamp).isoformat(timespec="seconds")


def remote_heads(root):
    pairs = {}
    for line in git(root, "ls-remote", "--heads", "origin").splitlines():
        sha, ref = line.split("\t", 1)
        if not re.fullmatch(r"[a-f0-9]{40,64}", sha) or not ref.startswith("refs/heads/"):
            raise RuntimeError("비정상 원격 ref")
        pairs[ref.removeprefix("refs/heads/")] = sha
    if BRANCH not in pairs:
        raise RuntimeError("허용 브랜치가 원격에 없음")
    return pairs


def finding(branch, sha, path, line, kind, message, severity="medium", cause="정적 분석에서 규칙 일치", suggestion="해당 위치를 확인하고 수정 후 재검사", verified=True):
    from persistence import redact
    message, cause, suggestion = map(redact, (message, cause, suggestion))
    # Stable across commit changes; no code snippets or secret values are persisted.
    key = f"{branch}\0{path}\0{line}\0{kind}\0{message}"
    return {"id": hashlib.sha256(key.encode()).hexdigest()[:16], "branch": branch, "sha": sha,
            "path": path, "line": line, "type": kind, "message": message, "severity": severity,
            "cause": cause, "suggestion": suggestion, "verification": "정적 검증" if verified else "검토 필요",
            "evidence": f"git object {sha}:{path}, line {line}; scanner {SCANNER}", "status": "open"}


def resolve_local(path, spec, files, python=False):
    base = PurePosixPath(path).parent
    if python:
        level = len(spec) - len(spec.lstrip("."))
        for _ in range(max(0, level - 1)):
            base = base.parent
        spec = spec[level:].replace(".", "/")
    candidate = str(base / spec)
    parts = []
    for part in candidate.split("/"):
        if part == "..":
            if not parts:
                return False
            parts.pop()
        elif part not in ("", "."):
            parts.append(part)
    candidate = "/".join(parts)
    suffixes = (".py", "/__init__.py") if python else ("", ".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".json", ".css", ".svg", ".png", ".vue", ".svelte", "/index.js", "/index.ts", "/index.tsx", "/index.jsx")
    if python and not spec:
        return any(f.startswith(candidate + "/") for f in files)
    return any(candidate + suffix in files for suffix in suffixes)


def analyze(branch, sha, sources, all_files):
    findings = []
    checks = {"python_syntax": 0, "json_syntax": 0, "relative_imports": 0,
              "dependency_manifests": 0, "conflict_markers": 0, "security_patterns": 0, "duplicate_files": 0}
    packages = {}
    for path, source in sources.items():
        if path.endswith(".json"):
            checks["json_syntax"] += 1
            try:
                data = json.loads(source)
                if PurePosixPath(path).name == "package.json" and isinstance(data, dict):
                    checks["dependency_manifests"] += 1
                    packages[str(PurePosixPath(path).parent)] = set().union(*(data.get(k, {}).keys() for k in ("dependencies", "devDependencies", "peerDependencies", "optionalDependencies") if isinstance(data.get(k, {}), dict)))
            except (ValueError, TypeError) as e:
                findings.append(finding(branch, sha, path, getattr(e, "lineno", 1), "json-syntax", "JSON 구문 오류", cause="JSON 파싱 실패", suggestion="JSON 구문을 수정하세요"))
    hashes = {}
    for path, source in sources.items():
        ext = PurePosixPath(path).suffix
        if ext not in CODE_EXT:
            continue
        checks["conflict_markers"] += 1
        checks["security_patterns"] += 1
        for i, line in enumerate(source.splitlines(), 1):
            if re.match(r"^(<<<<<<< |=======\s*$|>>>>>>> )", line):
                findings.append(finding(branch, sha, path, i, "conflict-marker", "충돌 마커 발견", "high", suggestion="충돌 해결 후 마커를 제거하세요"))
            if re.search(r"\b(?:eval|exec)\s*\(", line) or re.search(r"shell\s*=\s*True", line):
                findings.append(finding(branch, sha, path, i, "dynamic-execution", "동적 실행 패턴 검토 필요", "low", suggestion="입력 신뢰 범위와 호출 경로를 검토하세요", verified=False))
            if re.search(r"(?:AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{30,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----)", line):
                findings.append(finding(branch, sha, path, i, "possible-secret", "비밀정보 형태의 문자열 발견 (값은 저장하지 않음)", "high", suggestion="실제 키 여부 확인 후 폐기·교체하세요", verified=False))
        if len(source.splitlines()) >= 12:
            digest = hashlib.sha256(source.encode()).hexdigest()
            if digest in hashes:
                checks["duplicate_files"] += 1
                findings.append(finding(branch, sha, path, 1, "duplicate-file", f"동일 내용 파일: {hashes[digest]}", "low", suggestion="공유 모듈 추출 필요성을 검토하세요", verified=False))
            hashes[digest] = path
        if ext == ".py":
            checks["python_syntax"] += 1
            try:
                tree = ast.parse(source, filename=path)
            except (SyntaxError, ValueError, RecursionError) as e:
                findings.append(finding(branch, sha, path, getattr(e, "lineno", 1) or 1, "python-syntax", "Python 구문 오류", "high", cause="ast.parse 실패", suggestion="Python 구문과 프로젝트 Python 버전을 확인하세요"))
                continue
            for node in ast.walk(tree):
                if isinstance(node, ast.ImportFrom) and node.level:
                    checks["relative_imports"] += 1
                    # `from . import x` may refer to exports; do not assert a missing module.
                    if node.module and not resolve_local(path, "." * node.level + node.module, all_files, python=True):
                        findings.append(finding(branch, sha, path, node.lineno, "missing-relative-import", "상대 import 대상 파일 없음", suggestion="패키지 구조와 모듈 경로를 확인하세요", verified=False))
        if ext in {".js", ".jsx", ".ts", ".tsx", ".vue", ".svelte"}:
            for match in re.finditer(r'''(?:\bfrom\s*|\brequire\s*\(\s*|\bimport\s*(?:\(\s*)?)["']([^"']+)["']''', source):
                spec = match.group(1)
                line = source.count("\n", 0, match.start()) + 1
                if spec.startswith("."):
                    checks["relative_imports"] += 1
                    # Build-generated files and resolver aliases can require human review.
                    if "?" not in spec and not resolve_local(path, spec, all_files):
                        findings.append(finding(branch, sha, path, line, "missing-relative-import", "상대 import 대상 파일 없음", verified=False))
                elif not spec.startswith(("node:", "http:", "https:", "@/", "~/", "/", "#")):
                    name = "/".join(spec.split("/")[:2]) if spec.startswith("@") else spec.split("/")[0]
                    manifests = [p for p in packages if p == "." or path.startswith(p + "/")]
                    builtins = {"fs", "path", "url", "util", "os", "crypto", "http", "https", "stream", "events", "assert", "buffer", "child_process", "module", "process", "zlib", "net", "tls", "querystring", "worker_threads", "test"}
                    if manifests and name not in packages[max(manifests, key=len)] and name not in builtins:
                        findings.append(finding(branch, sha, path, line, "undeclared-dependency", f"package.json 의존성 미선언 후보: {name}", verified=False, suggestion="workspace·별칭·내장 모듈 여부 확인 후 의존성을 선언하세요"))
    return findings, checks


def reconcile(state, branch, sha, findings, complete, stamp):
    existing = {f["id"]: f for f in state["findings"]}
    current = {f["id"] for f in findings}
    for item in findings:
        old = existing.get(item["id"])
        item.update(first_seen=old["first_seen"] if old else stamp, last_seen=stamp,
                    resolved_at=None)
        existing[item["id"]] = item
    if complete:
        for item in existing.values():
            if item["branch"] == branch and item["id"] not in current and item["status"] == "open":
                if item.get('origin') == 'AI-static-review':
                    item['needs_revalidation'] = item['sha'] != sha
                    continue
                item.update(status="resolved", resolved_at=stamp, resolution_sha=sha,
                            resolution="같은 정적 검사 규칙의 새 커밋에서 미검출; 실행 검증 아님")
    state["findings"] = list(existing.values())


def inspect_v1(root, state, config, selected=None, rescan=False):
    started = now()
    deadline = time.monotonic() + config["timeout_seconds"]
    heads = remote_heads(root)
    if selected and selected not in heads:
        raise RuntimeError("요청한 원격 브랜치 없음")
    # All remote tracking refs stay local. Never change HEAD or the worktree branch.
    git(root, "fetch", "--no-tags", "origin", "+refs/heads/*:refs/remotes/origin/*", timeout=config["timeout_seconds"])
    signature = hashlib.sha256(json.dumps({"scanner": SCANNER, "config": config}, sort_keys=True).encode()).hexdigest()
    run = {"started_at": started, "mode": "static-only", "source": "real-remote", "checked": [], "cached": [], "status": "success"}
    for branch, sha in heads.items():
        if selected and branch != selected:
            continue
        if time.monotonic() > deadline:
            raise TimeoutError("전체 검사 제한시간 초과")
        if git(root, "rev-parse", f"refs/remotes/origin/{branch}").strip() != sha:
            raise RuntimeError("조회 도중 원격 ref 변경: 재실행 필요")
        old = state["branches"].get(branch)
        if old and old["sha"] == sha and old.get("signature") == signature and not rescan:
            run["cached"].append(branch)
            continue
        entries = git(root, "ls-tree", "-r", "-l", "-z", sha).split("\0")
        blobs = []
        skipped = []
        for entry in filter(None, entries):
            metadata, path = entry.split("\t", 1)
            mode, kind, oid, size = metadata.split()
            if kind != "blob" or mode == "120000":
                skipped.append(path + " (symlink/submodule)")
            else:
                blobs.append((path, oid, int(size)))
        all_files = {p for p, _, _ in blobs}
        sources = {}
        total = 0
        for path, oid, size in blobs:
            if PurePosixPath(path).suffix not in CODE_EXT | {".json"}:
                continue
            if time.monotonic() > deadline:
                raise TimeoutError("소스 읽기 제한시간 초과")
            if len(sources) >= config["max_files"] or size > config["max_blob_bytes"] or total + size > config["max_total_bytes"]:
                skipped.append(path + " (size limit)")
                continue
            sources[path] = git(root, "show", oid, timeout=min(30, max(1, int(deadline - time.monotonic()))))
            total += size
        found, checks = analyze(branch, sha, sources, all_files)
        reconcile(state, branch, sha, found, not skipped, started)
        code = sum(PurePosixPath(p).suffix in CODE_EXT for p in all_files)
        status = "no-code" if code == 0 and not skipped else "partial" if skipped else "issues" if found else "static-clean"
        changed = git(root, "diff", "--name-only", old["sha"], sha).splitlines() if old and old["sha"] != sha else sorted(all_files) if not old else []
        overlap = []
        if branch not in {"main", BRANCH}:
            base = git(root, "merge-base", sha, heads[BRANCH]).strip()
            theirs = set(git(root, "diff", "--name-only", base, sha).splitlines())
            ours = set(git(root, "diff", "--name-only", base, heads[BRANCH]).splitlines())
            overlap = sorted(theirs & ours)
        state["branches"][branch] = {"sha": sha, "checked_at": started, "signature": signature,
            "status": status, "files": len(all_files), "code_files": code, "checks": checks,
            "skipped": skipped, "changed_files": changed, "previous_sha": old["sha"] if old else None,
            "commit": git(root, "log", "-1", "--format=%s", sha).strip(), "possible_conflicts": overlap,
            "unverified": ["코드 실행", "빌드", "프로젝트 테스트", "외부 패키지 설치/존재", "JS/TS 및 Python 외 언어 문법", "의미 기반 중복 코드", "실제 merge 충돌"]}
        run["checked"].append(branch)
    state["remote_heads"] = heads
    state["inventory_at"] = started
    run["finished_at"] = now()
    # A cache-only run records inventory freshness without inventing new code inspections.
    state["runs"].append(run)
    state["events"].append({"at": run["finished_at"], "actor": "script", "message": f"원격 정적 검사 {len(run['checked'])}개 / 동일 커밋 재사용 {len(run['cached'])}개"})
    return run


def inspect(root, state, config, selected=None, rescan=False):
    from v2_engine import inspect_v2
    return inspect_v2(root, state, config, selected, rescan)


def validate_generated(root, state):
    import xml.etree.ElementTree as ET
    errors = []
    for path in (root / "assets/dashboard").glob("*.svg"):
        try:
            ET.parse(path)
        except ET.ParseError:
            errors.append(f"SVG 파싱 실패: {path.name}")
    for path in [root / "README.md", root / "AGENTS.md", *(root / "docs").rglob("*.md")]:
        source = path.read_text(encoding="utf-8")
        links = re.findall(r"\]\(([^)]+)\)", source)
        links += re.findall(r'''\b(?:src|srcset)=["']([^"']+)["']''', source)
        for link in links:
            if not link.startswith(("http:", "https:", "#", "mailto:")):
                if not (path.parent / link.split("#")[0]).exists():
                    errors.append(f"끊어진 링크: {path.name} -> {link}")
    data = read_json(root / "docs/evidence/dashboard.json")
    from dashboard import metrics
    if data["metrics"] != metrics(state, read_json(root / "docs/evidence/tasks.json")):
        errors.append("통계 원장/대시보드 불일치")
    for path in (root / "README.md", root / "docs/AI_COMPACT.md", root / "docs/WORKING_SUMMARY.md", root / "docs/TODO.md"):
        if data["updated_at"] not in path.read_text(encoding="utf-8"):
            errors.append(f"문서 갱신 시각 불일치: {path.name}")
    return errors


def run_verification(root, state):
    result = subprocess.run([sys.executable, "-m", "unittest", "discover", "-s", "tests", "-v"],
                            cwd=root, capture_output=True, timeout=120, encoding="utf-8", errors="replace",
                            env={**os.environ, "PYTHONIOENCODING": "utf-8"})
    log = result.stdout + result.stderr
    match = re.search(r"Ran (\d+) tests?", log)
    stamp = now()
    evidence = root / "docs/evidence" / ("tests-" + datetime.now(KST).strftime("%Y%m%d-%H%M%S") + ".txt")
    evidence.parent.mkdir(parents=True, exist_ok=True)
    evidence.write_text(log, encoding="utf-8")
    state["tests"] = {"at": stamp, "command": "python -m unittest discover -s tests -v", "returncode": result.returncode,
                      "count": int(match.group(1)) if match else None, "evidence": evidence.relative_to(root).as_posix(),
                      "scope": "격리 fixture·자동화 자체 테스트; 팀원 코드 실행 아님"}
    state["events"].append({"at": stamp, "actor": "script", "message": f"자동화 자체 테스트 종료 코드 {result.returncode}"})
    return result.returncode, log


def recover(root, unlock=False):
    path = root / ".control/run.lock"
    if unlock and path.exists():
        info = read_json(path)
        if not pid_alive(info["pid"]):
            path.unlink()
        else:
            raise RuntimeError("실행 중인 PID: 잠금 해제 거부")
    if not unlock:
        with lock(root):
            backup = read_json(root / ".control/state.backup.json")
            if not backup or backup.get("schema") not in (1, 2):
                raise RuntimeError("복구 가능한 백업 없음")
            current = root / "docs/evidence/state.json"
            if current.exists():
                import shutil
                folder = root / "docs/archive"
                folder.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(current, folder / ("state-before-recovery-" + str(time.time_ns()) + ".json"))
            atomic(current, backup)


def pid_alive(pid):
    if not isinstance(pid, int) or pid <= 0:
        raise RuntimeError("잘못된 lock PID")
    if os.name == "nt":
        # os.kill(pid, 0) is not a portable existence probe on Windows.
        import ctypes
        from ctypes import wintypes
        kernel = ctypes.WinDLL("kernel32", use_last_error=True)
        kernel.OpenProcess.argtypes = [wintypes.DWORD, wintypes.BOOL, wintypes.DWORD]
        kernel.OpenProcess.restype = wintypes.HANDLE
        kernel.GetExitCodeProcess.argtypes = [wintypes.HANDLE, ctypes.POINTER(wintypes.DWORD)]
        kernel.CloseHandle.argtypes = [wintypes.HANDLE]
        handle = kernel.OpenProcess(0x1000, False, pid)
        if not handle:
            error = ctypes.get_last_error()
            if error == 87:
                return False
            raise RuntimeError("PID 확인 불가: 잠금 유지")
        try:
            code = wintypes.DWORD()
            if not kernel.GetExitCodeProcess(handle, ctypes.byref(code)):
                raise RuntimeError("PID 상태 확인 불가")
            return code.value == 259
        finally:
            kernel.CloseHandle(handle)
    try:
        os.kill(pid, 0)
    except ProcessLookupError:
        return False
    except PermissionError:
        raise RuntimeError("PID 활성 여부 확인 불가: 잠금 유지")
    return True


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=["guard", "inspect", "render", "verify", "schedule", "recover", "publish-check", "freshness"])
    parser.add_argument("--branch", help="inspect: 읽기 전용 대상 / publish-check: 승인 검토 대상")
    parser.add_argument("--rescan", action="store_true", help="동일 커밋 수동 재검사")
    parser.add_argument("--unlock", action="store_true")
    parser.add_argument("--attempts", type=int, choices=range(1, 6), help="일시 실패 재시도 횟수 (1~5)")
    args = parser.parse_args(argv)
    # Scope mismatch stops before any state/log mutation.
    safety = guard(ROOT, args.branch if args.command == "publish-check" else None)
    config = configuration(ROOT)
    if args.command == 'freshness':
        from freshness import check
        result=check(ROOT,config)
        print(json.dumps(result,ensure_ascii=False,indent=2))
        return 2 if result['refresh_required'] else 0
    if args.command == "guard":
        print(json.dumps(safety, ensure_ascii=False, indent=2))
        return 0
    if args.command == "publish-check":
        if args.branch != BRANCH:
            raise RuntimeError("정확한 대상 브랜치를 지정해야 합니다")
        print(json.dumps({**safety, "heads": remote_heads(ROOT), "push": "구현·실행하지 않음; 사용자 승인 및 실제 쓰기 권한 재확인 필요"}, ensure_ascii=False, indent=2))
        return 0
    if args.command == "schedule":
        print(json.dumps({"timezone": "Asia/Seoul", "hours": config["schedule_hours_kst"], "next_nominal": next_slot(config), "runner": "미연결; 실제 예약 실행 아님"}, ensure_ascii=False, indent=2))
        return 0
    if args.command == "recover":
        recover(ROOT, args.unlock)
        return 0
    with lock(ROOT):
        from persistence import recover_pending, retry, transaction
        import copy
        recover_pending(ROOT)
        state = load(ROOT)
        with transaction(ROOT, state):
            if args.command == "inspect":
                def attempt():
                    candidate = copy.deepcopy(state)
                    run = inspect(ROOT, candidate, config, args.branch, args.rescan)
                    return candidate, run
                candidate, run = retry(attempt, root=ROOT, label="remote-inspect", attempts=args.attempts or config.get("retry_attempts", 3), delay=config.get("retry_delay_seconds", 1))
                state.clear()
                state.update(candidate)
                save(ROOT, state)
                print(json.dumps(run, ensure_ascii=False, indent=2))
            result_code = 0
            if args.command == "verify":
                result_code, log = run_verification(ROOT, state)
                save(ROOT, state)
                print(log)
            from dashboard import render
            render(ROOT, state, config)
            errors = validate_generated(ROOT, state)
            if errors:
                raise RuntimeError("; ".join(errors))
        print("문서·SVG·통계·링크 검증 통과")
        return result_code


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    try:
        raise SystemExit(main())
    except Exception as error:
        # Scope failures never write into an unexpected checkout.
        try:
            guard(ROOT)
            folder = ROOT / ".control/failures"
            folder.mkdir(parents=True, exist_ok=True)
            atomic(folder / f"{time.time_ns()}.json", {"at": now(), "error": type(error).__name__, "message": str(error)[:1500]})
            from persistence import journal
            journal(ROOT, "failures", {"operation": "control", "error": type(error).__name__, "message": str(error)})
        except Exception:
            pass
        print(f"중단: {error}", file=sys.stderr)
        raise SystemExit(1)
