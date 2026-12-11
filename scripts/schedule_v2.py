"""Durable KST slots and bounded catch-up; provisioning a runner is intentionally separate."""
from contextlib import contextmanager
from datetime import datetime, timedelta
import json
import os
import subprocess
import sys
import time

from control import KST, atomic, now, pid_alive, read_json
from persistence import journal, retry


def slot_time(value):
    return datetime.strptime(value, "%Y-%m-%dT%H").replace(tzinfo=KST)


def pending_slots(config, history, stamp=None):
    stamp = stamp or datetime.now(KST)
    if stamp.tzinfo is None:
        raise ValueError("예약 시각에는 timezone 필요")
    stamp = stamp.astimezone(KST)
    hours = config["schedule_hours_kst"]
    lower = stamp - timedelta(days=config.get("catchup_days", 7))
    if history.get("initialized_at"):
        start = max(lower, datetime.fromisoformat(history["initialized_at"]).astimezone(KST))
    elif history.get("last_success_slot"):
        start = max(lower, slot_time(history["last_success_slot"]))
    else:
        # No prior observation exists: bootstrap from the latest due slot only.
        choices = [stamp.replace(hour=h, minute=0, second=0, microsecond=0) - timedelta(days=d) for d in (0, 1, 2) for h in hours]
        start = max(t for t in choices if t <= stamp)
    result = []
    date = start.date()
    while date <= stamp.date():
        for hour in sorted(hours):
            due = datetime(date.year, date.month, date.day, hour, tzinfo=KST)
            key = due.strftime("%Y-%m-%dT%H")
            entry = history.get("slots", {}).get(key, {})
            if start <= due <= stamp and entry.get("status") not in {"done", "exhausted"} and key != history.get("last_success_slot"):
                result.append(key)
        date += timedelta(days=1)
    return result[:config.get("max_catchup_slots", 14)]


@contextmanager
def scheduler_lock(root):
    path = root / ".control/scheduler-v2.lock"
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists():
        record = read_json(path)
        if not record or pid_alive(record["pid"]):
            raise RuntimeError("예약 실행 중복 차단")
        journal(root, "locks", {"status": "stale-recovered", "pid": record["pid"], "lock": "scheduler-v2"})
        path.unlink()
    try:
        fd = os.open(path, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
    except FileExistsError:
        raise RuntimeError("예약 실행 동시 시작 차단")
    try:
        with os.fdopen(fd, "w") as f:
            json.dump({"pid": os.getpid()}, f)
        yield
    finally:
        path.unlink(missing_ok=True)


def run_due(root, config, stamp=None, executor=None, sleep=time.sleep):
    stamp = stamp or datetime.now(KST)
    path = root / "docs/evidence/schedule.json"
    with scheduler_lock(root):
        history = read_json(path, {"schema": 2, "slots": {}})
        slots = pending_slots(config, history, stamp)
        if not slots:
            return {"status": "no-due-slots", "slots": []}
        history.setdefault("initialized_at", slot_time(slots[0]).isoformat())
        history.setdefault("slots", {})
        horizon = stamp - timedelta(days=config.get("catchup_days", 7))
        if datetime.fromisoformat(history["initialized_at"]) < horizon:
            history["unverified_before"] = horizon.isoformat()
        attempted = 0
        def operation():
            nonlocal attempted
            attempted += 1
            if executor:
                return executor()
            log = root / "docs/evidence/history/scheduler-output" / f"{time.time_ns()}.log"
            log.parent.mkdir(parents=True, exist_ok=True)
            with log.open("w", encoding="utf-8") as stream:
                result = subprocess.run([sys.executable, str(root / "scripts/control.py"), "inspect", "--rescan", "--attempts", "1"],
                                        cwd=root, stdout=stream, stderr=subprocess.STDOUT, timeout=config["timeout_seconds"] + 120,
                                        env={**os.environ, "PYTHONIOENCODING": "utf-8"})
            if result.returncode:
                raise RuntimeError(f"inspect exit {result.returncode}; log {log.relative_to(root).as_posix()}")
            return {"log": log.relative_to(root).as_posix()}
        try:
            result = retry(operation, root=root, label="scheduled-inspect", attempts=config.get("retry_attempts", 3),
                           delay=config.get("retry_delay_seconds", 1), sleep=sleep)
        except (RuntimeError, TimeoutError, OSError, subprocess.TimeoutExpired) as error:
            for slot in slots:
                old = history["slots"].get(slot, {})
                count = old.get("attempts", 0) + attempted
                history["slots"][slot] = {"status": "exhausted" if count >= config.get("max_slot_attempts", 6) else "failed", "attempts": count, "last_attempt_at": now(), "error_type": type(error).__name__}
            atomic(path, history)
            journal(root, "failures", {"operation": "scheduled-inspect", "slots": slots, "error": type(error).__name__, "message": str(error)})
            raise
        # One actual scan covers the missing observations; it cannot reconstruct past code.
        observed_at = now()
        for slot in slots:
            old = history["slots"].get(slot, {})
            history["slots"][slot] = {"status": "done", "attempts": old.get("attempts", 0) + attempted,
                                      "observed_at": observed_at, "coverage": "current remote heads, not historical execution", "result": result}
        history["last_success_slot"] = slots[-1]
        atomic(path, history)
        journal(root, "schedules", {"status": "done", "slots": slots, "observed_at": observed_at, "attempts": attempted})
        return {"status": "done", "slots": slots, "observed_at": observed_at, "attempts": attempted}
