"""Read-only freshness gate: compare current remote refs with the recorded snapshot."""
from datetime import datetime
from control import BRANCH, KST, git, load, remote_heads

def check(root, config, stamp=None):
    stamp=stamp or datetime.now(KST)
    state=load(root)
    recorded=state.get('remote_heads',{})
    current=remote_heads(root)
    changed=[{'branch':name,'recorded_sha':recorded.get(name),'remote_sha':current.get(name)}
             for name in sorted(set(recorded)|set(current)) if recorded.get(name) != current.get(name)]
    ignored=[]
    for item in list(changed):
        if item['branch'] != BRANCH or not item['recorded_sha'] or not item['remote_sha']:
            continue
        try:
            paths=list(filter(None,git(root,'diff','--name-only','-z',item['recorded_sha'],item['remote_sha']).split('\0')))
        except RuntimeError:
            continue # If local objects are unavailable, conservatively request a refresh.
        if paths and all(path == 'README.md' or path.startswith(('docs/','assets/dashboard/')) for path in paths):
            ignored.append({**item,'reason':'permitted branch report-only change; no team ref or analyzer change'})
            changed.remove(item)
    inspected=state.get('inventory_at')
    age=(stamp-datetime.fromisoformat(inspected)).total_seconds()/3600 if inspected else None
    stale=bool(changed) or age is None or age > config.get('freshness_max_age_hours',16)
    return {'checked_at':stamp.isoformat(timespec='seconds'),'last_inventory_at':inspected,'age_hours':round(age,2) if age is not None else None,
            'changed_refs':changed,'ignored_self_report_changes':ignored,'refresh_required':stale,'scheduled_runner':state.get('deployment',{}).get('schedule',{}).get('status','unconnected'),
            'remote_write':False,'action':'Run inspect --rescan or manually dispatch the permitted workflow; this command does not update documents or provision a runner'}
