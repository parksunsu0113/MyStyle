"""Public stop switch; this is an additional gate, never an owner-policy bypass."""
import json
import os
from urllib.request import Request, urlopen
import base64

from control import BRANCH, REPOSITORY

# 2026-12-11 인계: 이전 jgj1020/MyStyle-Controller 대신 소유자 계정의 시계 저장소가 중지 스위치를 가진다.
CONTROLLER='parksunsu0113/MyStyle-Clock'
POLICY_REF='main'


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
    url=f'https://api.github.com/repos/{CONTROLLER}/contents/control.json?ref={POLICY_REF}'
    headers={'Accept':'application/vnd.github+json','User-Agent':'MyStyle-Guard','Cache-Control':'no-cache'}
    token=os.environ.get('GH_TOKEN')
    if token:
        # 공유 runner IP의 익명 API 한도(시간당 60회)로 인한 오탐 중지를 피한다. 값은 헤더에만 쓰고 출력하지 않는다.
        headers['Authorization']='Bearer '+token
    request=Request(url,headers=headers)
    try:
        with urlopen(request,timeout=15) as response:
            data=response.read(64*1024)
        payload=json.loads(data)
        policy=json.loads(base64.b64decode(payload['content']))
    except Exception as error:
        raise PermissionError('Controller stop switch unavailable; publication fails closed') from error
    if not permitted(policy):
        raise PermissionError('Controller paused or owner approval absent; no original push')
