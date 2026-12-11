"""Record a CI failure without copying environment secrets or teammate code."""
import os
from control import ROOT, guard
from persistence import journal

if __name__ == "__main__":
    guard(ROOT)
    journal(ROOT, "failures", {"operation": "ci", "error": "workflow-step-failed", "run_id": os.environ.get("GITHUB_RUN_ID"),
                              "run_attempt": os.environ.get("GITHUB_RUN_ATTEMPT"), "message": "See this run's step logs and preserved test/attempt evidence; generated files retain the last valid state."})
