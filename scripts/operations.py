"""One durable polling tick. Provisioning and standing publication stay separate."""
import argparse
import copy
from datetime import datetime
import hashlib
import json
from pathlib import Path
import sys
import time

import control as c
from persistence import journal, recover_pending, redact, retry, transaction
from schedule_v2 import pending_slots
from v2_engine import inspect_v2

CHECKPOINT = '.control/operations-checkpoint.json'
# 2026-12-13: GitHub runner의 .control 체크포인트는 실행마다 사라진다. 정시(09·18 KST) 전체 검사 완료는
# Git에 남는 이 파일에도 기록해야 다음 실행이 같은 슬롯을 다시 전체 검사하지 않는다.
SCHEDULE_FILE = 'docs/evidence/schedule.json'


def durable_schedule(schedule, keep=28):
    slots = dict(sorted(schedule.get('slots', {}).items())[-keep:])
    out = {'slots': slots}
    for key in ('initialized_at', 'last_success_slot'):
        if key in schedule:
            out[key] = schedule[key]
    return out


def persist_schedule(root, schedule):
    c.atomic(root / SCHEDULE_FILE, durable_schedule(schedule))


def digest(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, ensure_ascii=False, separators=(',', ':')).encode()).hexdigest()


def source_signature(root):
    paths = sorted(p for p in (root / 'scripts').glob('*') if p.suffix in {'.py', '.cjs', '.json'})
    return digest({p.relative_to(root).as_posix(): hashlib.sha256(p.read_bytes().replace(b'\r\n',b'\n')).hexdigest() for p in paths})


def inspection_policy(root,config):
    return {'source_signature':source_signature(root),'remote_publish_enabled':config.get('remote_publish_enabled') is True,
            'controller_gate_required':config.get('controller_gate_required') is True}


def result_digest(state):
    """Exclude observation times, work counters and our report commit's own identity."""
    branches = {name: {k: value.get(k) for k in ('status', 'code_files', 'skipped', 'unverified')}
                for name, value in state.get('branches', {}).items()}
    for name, value in branches.items():
        if name != c.BRANCH:
            value['sha'] = state['branches'][name].get('sha')
            value['files'] = state['branches'][name].get('files')
    findings = [{k: f.get(k) for k in ('id', 'branch', 'path', 'line', 'type', 'message', 'severity', 'status',
                                         'verification', 'origin', 'priority', 'needs_revalidation', 'branch_presence')}
                for f in state.get('findings', []) if f.get('status') != 'dismissed']
    conflicts = [{k: v.get(k) for k in ('branches', 'status', 'paths', 'shared_paths', 'different_content_paths', 'reason')}
                 for v in state.get('conflicts', {}).values()]
    return digest({'heads': {b: sha for b, sha in state.get('remote_heads', {}).items() if b != c.BRANCH},
                   'branches': branches, 'findings': sorted(findings, key=lambda f: f['id']),
                   'conflicts': sorted(conflicts, key=lambda v: str(v['branches'])), 'inspection_policy':state.get('inspection_policy')})


def write_checkpoint(root, data):
    path = root / CHECKPOINT
    if path.exists():
        # A valid checkpoint is the only eligible backup; never replace it with corrupt data.
        try:
            read_checkpoint(path)
        except (ValueError, OSError, KeyError):
            pass
        else:
            c.atomic(path.with_suffix('.backup.json'), json.loads(path.read_text(encoding='utf-8')))
    body = {'schema': 1, 'repository': c.REPOSITORY, 'branch': c.BRANCH, **data}
    c.atomic(path, {'body': body, 'sha256': digest(body)})


def read_checkpoint(path):
    if path.stat().st_size > 24 * 1024 * 1024 or path.is_symlink():
        raise ValueError('Checkpoint size/path')
    envelope = json.loads(path.read_text(encoding='utf-8'))
    if not isinstance(envelope, dict) or not isinstance(envelope.get('body'), dict):
        raise ValueError('Checkpoint envelope')
    body = envelope['body']
    if envelope['sha256'] != digest(body) or body.get('schema') != 1 or body.get('repository') != c.REPOSITORY or body.get('branch') != c.BRANCH:
        raise ValueError('Checkpoint scope/checksum')
    if not isinstance(body.get('state'), dict) or not isinstance(body.get('schedule'), dict):
        raise ValueError('Checkpoint structure')
    return body


def load_checkpoint(root):
    for path in (root / CHECKPOINT, (root / CHECKPOINT).with_suffix('.backup.json')):
        try:
            return read_checkpoint(path)
        except (ValueError, KeyError, OSError):
            continue
    return {}


def meaningful_changes(root, recorded, current):
    changed = {b for b in set(recorded) | set(current) if recorded.get(b) != current.get(b)}
    if c.BRANCH in changed and recorded.get(c.BRANCH) and current.get(c.BRANCH):
        try:
            paths = list(filter(None, c.git(root, 'diff', '--name-only', '-z', recorded[c.BRANCH], current[c.BRANCH]).split('\0')))
            if paths and all(p == 'README.md' or p.startswith(('docs/', 'assets/dashboard/')) for p in paths):
                changed.remove(c.BRANCH)
        except RuntimeError:
            pass  # Missing objects conservatively require inspection.
    return sorted(changed)


def tick(root, config, stamp=None, force_full=False, scanner=inspect_v2, heads_reader=None, sleep=time.sleep):
    c.guard(root)
    stamp = stamp or datetime.now(c.KST)
    if stamp.tzinfo is None:
        raise ValueError('Timezone required')
    stamp = stamp.astimezone(c.KST)
    with c.lock(root):
        recover_pending(root)
        published = c.load(root)
        saved = load_checkpoint(root)
        signature = source_signature(root)
        compatible = saved.get('source_signature') == signature
        state = copy.deepcopy(published)
        if compatible:
            cached = saved['state']
            observed = max((cached, published), key=lambda s: s.get('inventory_at') or '')
            # Cache may advance observations, never roll back release/test/human metadata.
            for key in ('schema', 'branches', 'findings', 'remote_heads', 'inventory_at', 'branch_events', 'conflicts', 'operations', 'operations_audit'):
                if key in observed:
                    state[key] = copy.deepcopy(observed[key])
            for key, stamp_key in (('runs', 'started_at'), ('events', 'at')):
                merged = {digest(item): item for item in cached.get(key, []) + published.get(key, [])}
                state[key] = sorted(copy.deepcopy(list(merged.values())), key=lambda item: item.get(stamp_key, ''))
            manual = {f['id']: copy.deepcopy(f) for f in published.get('findings', []) if f.get('origin') == 'AI-static-review'}
            for finding in manual.values():
                if state.get('remote_heads', {}).get(finding['branch']) != finding.get('sha'):
                    finding['needs_revalidation'] = True
                if finding['branch'] not in state.get('remote_heads', {}):
                    finding['branch_presence'] = 'deleted-not-resolved'
            state['findings'] = [f for f in state.get('findings', []) if f['id'] not in manual] + list(manual.values())
        schedule = copy.deepcopy(saved.get('schedule', c.read_json(root / 'docs/evidence/schedule.json', {'slots': {}})))
        audit = copy.deepcopy(saved.get('audit', state.get('operations_audit', [])))
        slots = pending_slots(config, schedule, stamp)
        current = retry(lambda: (heads_reader or c.remote_heads)(root), root=root, label='poll-remote-heads',
                        attempts=config.get('retry_attempts', 3), delay=config.get('retry_delay_seconds', 1), sleep=sleep)
        if c.BRANCH not in current:
            raise RuntimeError('Permitted remote branch missing; no publication')
        changes = meaningful_changes(root, state.get('remote_heads', {}), current)
        latest_slot = pending_slots(config, {}, stamp)[0]
        failure_key = digest({'source': signature, 'heads': current, 'latest_slot': latest_slot})
        failures = saved.get('failure_attempts', 0) if saved.get('failure_key') == failure_key else 0
        if not force_full and failures >= config.get('max_slot_attempts', 6):
            saved['last_poll_at'] = stamp.isoformat()
            write_checkpoint(root, saved)
            return {'status': 'retry-exhausted', 'mode': 'poll-only', 'changed_refs': changes, 'checked': [], 'cached': [],
                    'slots': [], 'report_changed': False, 'remote_write': False, 'reason': 'Retry budget exhausted; new input, next KST slot or manual --full required'}
        partial = any(b in current and v.get('status') == 'partial' for b, v in state.get('branches', {}).items())
        full = force_full or bool(slots) or not compatible
        should_scan = full or bool(changes) or partial
        attempted = 0
        base_state = copy.deepcopy(state)
        def failed(error):
            audit.append({'at': c.now(), 'status': 'failed', 'input_key': failure_key, 'slots': slots,
                          'error_type': type(error).__name__, 'reason': redact(error), 'attempts': attempted})
            for slot in slots:
                count = schedule.setdefault('slots', {}).get(slot, {}).get('attempts', 0) + attempted
                schedule['slots'][slot] = {'status': 'exhausted' if count >= config.get('max_slot_attempts', 6) else 'failed',
                                          'attempts': count, 'error_type': type(error).__name__, 'at': c.now()}
            if slots:
                schedule.setdefault('initialized_at', slots[0] + ':00:00+09:00')
            write_checkpoint(root, {'source_signature': signature if compatible else None, 'state': base_state, 'schedule': schedule,
                                    'last_poll_at': stamp.isoformat(), 'last_error': type(error).__name__,
                                    'failure_key': failure_key, 'failure_attempts': failures + attempted, 'audit': audit})
            journal(root, 'failures', {'operation': 'operations-tick', 'error': type(error).__name__, 'message': str(error), 'slots': slots})
        if should_scan:
            def scan_once():
                nonlocal attempted
                attempted += 1
                candidate = copy.deepcopy(state)
                try:
                    run = scanner(root, candidate, config, rescan=full)
                    if run.get('status') != 'success' or any(b in candidate.get('remote_heads', {}) and v.get('status') == 'partial' for b, v in candidate.get('branches', {}).items()):
                        raise RuntimeError('Incomplete scan; retry before advancing observation slot')
                except Exception as error:
                    audit.append({'at': c.now(), 'status': 'attempt-failed', 'phase': 'scan', 'attempt': attempted,
                                  'error_type': type(error).__name__, 'reason': redact(error)})
                    raise
                return candidate, run
            try:
                remaining = min([config.get('max_slot_attempts', 6) - failures] + [config.get('max_slot_attempts', 6) - schedule.get('slots', {}).get(s, {}).get('attempts', 0) for s in slots])
                state, run = retry(scan_once, root=root, label='operations-scan', attempts=max(1, min(config.get('retry_attempts', 3), remaining)),
                                   delay=config.get('retry_delay_seconds', 1), sleep=sleep)
            except Exception as error:
                failed(error)
                raise
        else:
            run = None
        # A restored checkpoint can contain a successful scan that has not been
        # published yet. Its pending reports still need rendering without a rescan.
        state['inspection_policy']=inspection_policy(root,config)
        baseline=published
        if 'inspection_policy' not in published:
            # Schema migration alone is neutral. Real deployments explicitly record
            # the observed policy during setup; subsequent enable/disable changes count.
            baseline={**published,'inspection_policy':state['inspection_policy']}
        changed = result_digest(state) != result_digest(baseline)
        if should_scan:
            audit.append({'at': c.now(), 'status': 'scanned', 'mode': 'full' if full else 'incremental',
                          'slots': slots, 'attempts': attempted, 'report_changed': bool(changed)})
        # Report-only commits are visible to polling but never trigger another report commit.
        if not should_scan:
            state['remote_heads'] = current
        if changed:
            state['operations_audit'] = audit
            state['operations'] = {'report_policy': 'semantic-v1', 'result_digest': result_digest(state),
                                   'mode': 'full' if full else 'incremental' if should_scan else 'report-only', 'poll_interval_minutes': 5,
                                   'source_signature': signature,
                                   'runner_connected': False, 'standing_publish_enabled': bool(config.get('remote_publish_enabled'))}
            def render_once():
                try:
                    with transaction(root, state):
                        c.save(root, state)
                        from dashboard import render
                        render(root, state, config)
                        errors = c.validate_generated(root, state)
                        if errors:
                            raise RuntimeError('; '.join(errors))
                except Exception as error:
                    audit.append({'at': c.now(), 'status': 'attempt-failed', 'phase': 'documents',
                                  'error_type': type(error).__name__, 'reason': redact(error)})
                    raise
            try:
                retry(render_once, root=root, label='operations-documents', attempts=config.get('retry_attempts', 3),
                      delay=config.get('retry_delay_seconds', 1), sleep=sleep)
            except Exception as error:
                failed(error)
                raise
        for slot in slots:
            old = schedule.setdefault('slots', {}).get(slot, {})
            schedule['slots'][slot] = {'status': 'done', 'attempts': old.get('attempts', 0) + attempted,
                                      'observed_at': c.now(), 'coverage': 'current remote snapshot, not historical execution'}
        if slots:
            schedule.setdefault('initialized_at', slots[0] + ':00:00+09:00')
            schedule['last_success_slot'] = slots[-1]
            persist_schedule(root, schedule)
        write_checkpoint(root, {'source_signature': signature, 'state': state, 'schedule': schedule,
                                'last_poll_at': stamp.isoformat(), 'last_error': None, 'audit': audit})
        return {'status': 'scanned' if should_scan else 'no-change', 'mode': 'full' if full else 'incremental' if should_scan else 'poll-only',
                'changed_refs': changes, 'checked': run['checked'] if run else [], 'cached': run['cached'] if run else [],
                'slots': slots, 'report_changed': bool(changed), 'result_digest': result_digest(state), 'remote_write': False}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--full', action='store_true')
    args = parser.parse_args()
    result = tick(c.ROOT, c.configuration(c.ROOT), force_full=args.full)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    import os
    if os.environ.get('GITHUB_OUTPUT'):
        with open(os.environ['GITHUB_OUTPUT'], 'a', encoding='utf-8') as output:
            output.write('report_changed=' + str(result['report_changed']).lower() + '\n')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
