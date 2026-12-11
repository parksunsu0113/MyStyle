"""Public stop switch; this is an additional gate, never an owner-policy bypass."""
import json
from urllib.request import Request, urlopen
import base64

from control import BRANCH, REPOSITORY

CONTROLLER='jgj1020/MyStyle-Controller'


def permitted(policy):
    return (policy.get('controller_repository')==CONTROLLER
            and policy.get('source_repository')==REPOSITORY
            and policy.get('source_branch')==BRANCH
            and policy.get('enabled') is True
            and policy.get('publish_enabled') is True
            and policy.get('owner_policy_confirmed') is True)


def enforce(config):
    if not config.get('controller_gate_required'):
        return
    url=f'https://api.github.com/repos/{CONTROLLER}/contents/control.json?ref=controller'
    request=Request(url,headers={'Accept':'application/vnd.github+json','User-Agent':'MyStyle-Guard','Cache-Control':'no-cache'})
    try:
        with urlopen(request,timeout=15) as response:
            data=response.read(64*1024)
        payload=json.loads(data)
        policy=json.loads(base64.b64decode(payload['content']))
    except Exception as error:
        raise PermissionError('Controller stop switch unavailable; publication fails closed') from error
    if not permitted(policy):
        raise PermissionError('Controller paused or owner approval absent; no original push')
