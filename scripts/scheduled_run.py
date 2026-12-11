"""External scheduler entry point. Poll every five minutes; never installs a schedule."""
from datetime import datetime
import os
import subprocess
import sys
import time
from control import ROOT, KST, atomic, configuration, guard, read_json, now


def due_slot(config, stamp=None):
    stamp = stamp or datetime.now(KST)
    if stamp.hour in config["schedule_hours_kst"] and stamp.minute < 10:
        return stamp.strftime("%Y-%m-%dT%H")
    return None


def main():
    guard(ROOT)
    config = configuration(ROOT)
    slot = due_slot(config)
    if slot is None:
        print("예약 시각 아님 (KST)")
        return 0
    folder = ROOT / ".control"
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / "scheduler.lock"
    try:
        fd = os.open(path, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
    except FileExistsError:
        print("예약 실행 중복 차단; 비정상 종료 시 PID 확인 후 scheduler.lock 수동 해제", file=sys.stderr)
        return 1
    try:
        with os.fdopen(fd, "w") as f:
            f.write(str(os.getpid()))
        history = read_json(folder / "schedule.json", {})
        if history.get("last_success_slot") == slot:
            print("동일 예약 구간 이미 완료")
            return 0
        log = folder / "scheduled" / f"{slot.replace(':', '')}-{time.time_ns()}.log"
        log.parent.mkdir(parents=True, exist_ok=True)
        with log.open("w", encoding="utf-8") as stream:
            result = subprocess.run([sys.executable, str(ROOT / "scripts/control.py"), "inspect"], cwd=ROOT,
                                    stdout=stream, stderr=subprocess.STDOUT, timeout=config["timeout_seconds"] + 90,
                                    env={**os.environ, "PYTHONIOENCODING": "utf-8"})
        if result.returncode == 0:
            atomic(folder / "schedule.json", {"last_success_slot": slot, "log": log.relative_to(ROOT).as_posix()})
        return result.returncode
    finally:
        path.unlink(missing_ok=True)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    try:
        # Keep main()/due_slot() as the V1 Python API for existing callers/tests.
        # The supported executable entry point uses durable V2 catch-up semantics.
        from schedule_v2 import run_due
        guard(ROOT)
        result = run_due(ROOT, configuration(ROOT))
        print(__import__('json').dumps(result, ensure_ascii=False, indent=2))
        raise SystemExit(0)
    except Exception as error:
        try:
            guard(ROOT)
            atomic(ROOT / ".control/failures" / f"scheduler-{time.time_ns()}.json",
                   {"at": now(), "error": type(error).__name__, "message": str(error)[:1500]})
        except Exception:
            pass
        print(f"예약 실행 실패: {error}", file=sys.stderr)
        raise SystemExit(1)
