"""Durable evidence and recoverable transactions for generated document sets."""
from contextlib import contextmanager
import copy
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import time
import uuid


def redact(value):
    value = str(value)
    value = re.sub(r"(?:gh[pousr]_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|(?:https?://)[^\s/@]+:[^\s/@]+@[^\s]+)", "[REDACTED]", value)
    value = re.sub(r"(?i)((?:token|password|secret|authorization)\s*[:=]\s*)[^\s,;]+", r"\1[REDACTED]", value)
    return value[:2000]


def journal(root, category, data):
    from control import atomic, now
    path = Path(root) / "docs/evidence/history" / category / f"{time.time_ns()}-{uuid.uuid4().hex}.json"
    # Never store exception source text, credentials or arbitrary code snippets.
    clean = {k: redact(v) if k in {"error", "message", "reason"} else v for k, v in data.items()}
    atomic(path, {"at": now(), **clean})
    return path.relative_to(root).as_posix()


def snapshot(root, state):
    data = (json.dumps(state, ensure_ascii=False, sort_keys=True, indent=2) + "\n").encode("utf-8")
    digest = hashlib.sha256(data).hexdigest()
    path = Path(root) / "docs/evidence/history/states" / f"{digest}.json"
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
    return digest


def generated_paths(root):
    paths = [root / "README.md", root / "docs/evidence/state.json", root / "docs/evidence/dashboard.json", root / ".control/state.backup.json"]
    paths += [root / "docs" / (name + ".md") for name in ("AI_COMPACT", "WORKING_SUMMARY", "TODO", "BRANCH_REPORT", "ERROR_LOG", "TEST_REPORT")]
    paths += list((root / "assets/dashboard").glob("*.svg"))
    paths += list((root / "docs/daily").glob("*.md"))
    return {p.relative_to(root).as_posix() for p in paths if p.exists()}


def safe_path(root, relative):
    path = root / relative
    if path.is_symlink() or root.resolve() not in path.resolve().parents:
        raise RuntimeError("트랜잭션 경로 범위 불일치")
    return path


def restore(root, record):
    backup = safe_path(root, record["backup"])
    for relative in generated_paths(root) - set(record["files"]):
        safe_path(root, relative).unlink()
    for relative, digest in record["files"].items():
        original = safe_path(backup, relative)
        data = original.read_bytes()
        if hashlib.sha256(data).hexdigest() != digest:
            raise RuntimeError("복구 백업 해시 불일치")
        path = safe_path(root, relative)
        path.parent.mkdir(parents=True, exist_ok=True)
        temp = path.with_name(path.name + ".restore")
        temp.write_bytes(data)
        os.replace(temp, path)


def recover_pending(root):
    from control import read_json, atomic
    marker = root / ".control/document-transaction.json"
    record = read_json(marker)
    if record and record["phase"] == "prepared":
        restore(root, record)
        record["phase"] = "recovered"
        atomic(marker, record)
        journal(root, "transactions", {"status": "recovered", "transaction": record["id"]})


@contextmanager
def transaction(root, state=None):
    from control import atomic, read_json
    root = Path(root).resolve()
    marker = root / ".control/document-transaction.json"
    previous = read_json(marker)
    if previous and previous["phase"] == "prepared" and previous.get("pid") == os.getpid():
        # main owns the outer operation; render participates in that transaction.
        yield
        return
    recover_pending(root)
    identity = str(time.time_ns())
    backup = root / ".control/transactions" / identity
    files = {}
    for relative in generated_paths(root):
        source = safe_path(root, relative)
        data = source.read_bytes()
        dest = backup / relative
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(data)
        files[relative] = hashlib.sha256(data).hexdigest()
    record = {"id": identity, "pid": os.getpid(), "phase": "prepared", "backup": backup.relative_to(root).as_posix(), "files": files}
    atomic(marker, record)
    prior_state = copy.deepcopy(state) if state is not None else None
    try:
        yield
    except BaseException:
        restore(root, record)
        if state is not None:
            state.clear()
            state.update(prior_state)
        record["phase"] = "rolled-back"
        atomic(marker, record)
        journal(root, "transactions", {"transaction": identity, "status": "rolled-back"})
        raise
    else:
        record["phase"] = "committed"
        atomic(marker, record)


def retry(operation, *, root, label, attempts=3, delay=1, sleep=time.sleep):
    if not 1 <= attempts <= 5:
        raise ValueError("재시도 횟수 범위는 1~5")
    for index in range(attempts):
        try:
            result = operation()
            if index:
                journal(root, "attempts", {"operation": label, "attempt": index + 1, "status": "recovered"})
            return result
        except (RuntimeError, TimeoutError, OSError, subprocess.TimeoutExpired) as error:
            journal(root, "attempts", {"operation": label, "attempt": index + 1, "status": "failed", "error": type(error).__name__, "message": str(error)})
            if index + 1 == attempts:
                raise
            sleep(delay * (2 ** index))
