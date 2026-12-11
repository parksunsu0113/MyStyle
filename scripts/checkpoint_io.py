"""Restore only our workflow's checkpoint artifact; no environments are created."""
import json
from pathlib import Path
import shutil
import subprocess
import tempfile

import control as c
from operations import CHECKPOINT, read_checkpoint


def eligible(run, current_id):
    return (str(run.get('id')) != str(current_id) and run.get('status') == 'completed'
            and run.get('head_branch') == c.BRANCH
            and run.get('head_repository', {}).get('full_name') == c.REPOSITORY
            and run.get('path') == '.github/workflows/control-center.yml'
            and run.get('event') in {'push', 'workflow_dispatch', 'schedule'})


def gh(*args):
    process = subprocess.run(['gh', *args], capture_output=True, encoding='utf-8', timeout=60)
    if process.returncode:
        raise RuntimeError('GitHub checkpoint API failed; credentials/output not logged')
    return process.stdout


def restore(root, current_id=''):
    c.guard(root)
    response = json.loads(gh('api', '--method', 'GET', f'repos/{c.REPOSITORY}/actions/workflows/control-center.yml/runs',
                             '-f', 'branch=' + c.BRANCH, '-f', 'per_page=30'))
    # Failure runs can contain the last good cache plus failure attempts. Preserve both.
    for run in response.get('workflow_runs', []):
        if not eligible(run, current_id):
            continue
        artifacts = json.loads(gh('api', f'repos/{c.REPOSITORY}/actions/runs/{run["id"]}/artifacts'))
        name = f'mystyle-operations-{run["id"]}-{run.get("run_attempt", 1)}'
        matches = [a for a in artifacts.get('artifacts', []) if a['name'] == name and not a.get('expired')]
        if len(matches) != 1 or matches[0].get('size_in_bytes', 0) > 24 * 1024 * 1024:
            continue
        staging = root / '.control/checkpoint-downloads'
        staging.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=staging) as directory:
            gh('run', 'download', str(run['id']), '--repo', c.REPOSITORY, '--name', name, '--dir', directory)
            paths = list(Path(directory).rglob('*'))
            files = [p for p in paths if p.is_file()]
            if len(files) != 1 or files[0].name != 'operations-checkpoint.json' or any(p.is_symlink() for p in paths):
                raise ValueError('Unexpected checkpoint artifact paths')
            read_checkpoint(files[0])
            target = root / CHECKPOINT
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(files[0], target)
            return {'status': 'restored', 'run_id': run['id']}
    return {'status': 'bootstrap', 'reason': 'No retained eligible checkpoint; full scan will rebuild cache'}


if __name__ == '__main__':
    import os
    print(json.dumps(restore(c.ROOT, os.environ.get('GITHUB_RUN_ID', ''))))
