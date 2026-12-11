"""Artifact-free original publication. Native token stays in the original repository."""
import argparse
import json
from pathlib import Path
import subprocess
import sys

import control as c
import operations as ops
import publisher
from controller_policy import enforce


def publish_expected(root, expected_sha):
    c.guard(root)
    config=c.configuration(root)
    if config.get('remote_publish_enabled') is not True or config.get('controller_gate_required') is not True:
        raise PermissionError('Owner-approved controller configuration not active')
    if c.git(root,'rev-parse','HEAD').strip()!=expected_sha:
        raise RuntimeError('Source changed before controller publication; do not overwrite it')
    enforce(config)
    state=c.load(root)
    signature=ops.source_signature(root)
    # Git is a durable cache only when it records this exact trusted source policy.
    if state.get('operations',{}).get('source_signature')==signature:
        ops.write_checkpoint(root,{'source_signature':signature,'state':state,
                                   'schedule':c.read_json(root/'docs/evidence/schedule.json',{'slots':{}})})
    result=ops.tick(root,config)
    if not result['report_changed']:
        return {'status':'no-change','remote_write':False}
    bundle=root/'.control/controller-reports.zip'
    publisher.export_bundle(root,bundle)
    destination=root/'.control/controller-publish-checkout'
    if destination.exists():raise RuntimeError('Preserve existing publication checkout')
    subprocess.run(['git','-c','credential.helper=','clone','--single-branch','--branch',c.BRANCH,
                    f'https://github.com/{c.REPOSITORY}.git',str(destination)],check=True,capture_output=True,timeout=120)
    c.git(destination,'config','remote.origin.pushurl','DISABLED_BY_MYSTYLE')
    if c.git(destination,'rev-parse','HEAD').strip()!=expected_sha:
        raise RuntimeError('Concurrent original work detected; no merge, force or rebase')
    return publisher.publish(destination,bundle,expected_sha)


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--expected-sha',required=True)
    args=parser.parse_args()
    sys.stdout.reconfigure(encoding='utf-8')
    print(json.dumps(publish_expected(c.ROOT,args.expected_sha),ensure_ascii=False,indent=2))
