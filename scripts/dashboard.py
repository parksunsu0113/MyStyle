"""Render managed Markdown sections and repository-local, theme-aware SVGs."""
from collections import Counter
from datetime import datetime, timedelta
from html import escape
import json
from pathlib import Path

from control import BRANCH, KST, REPOSITORY, atomic, git, next_slot, now, read_json

START = "<!-- CONTROL:CENTER:START -->"
END = "<!-- CONTROL:CENTER:END -->"
LABELS = {"no-code": "검사 대상 코드 없음", "partial": "부분 검사", "issues": "검토 항목 발견", "static-clean": "정적 규칙 통과"}


def cell(value):
    return escape(str(value)).replace("|", "&#124;").replace("\n", " ").replace("\r", " ")


def metrics(state, tasks):
    counts = Counter(t["status"] for t in tasks)
    heads = state.get("remote_heads", {})
    team = {b for b in heads if b not in {"main", BRANCH}}
    checked = {b: v for b, v in state["branches"].items() if b in team and v["sha"] == heads[b]}
    findings = [f for f in state["findings"] if f.get('status') != 'dismissed']
    return {"total": len(tasks), "done": counts["done"], "active": counts["active"], "waiting": counts["waiting"],
            "failed": counts["failed"], "progress": round(100 * counts["done"] / len(tasks)) if tasks else 0,
            "team_branches": len(team), "checked": len(checked), "normal": sum(v["status"] == "static-clean" for v in checked.values()),
            "no_code": sum(v["status"] == "no-code" for v in checked.values()),
            "errors": len(findings), "resolved": sum(f["status"] == "resolved" for f in findings),
            "unresolved": sum(f["status"] == "open" for f in findings),
            "today_runs": sum(r["started_at"][:10] == datetime.now(KST).date().isoformat() for r in state["runs"]),
            "test_count": (state.get("tests") or {}).get("count")}


def managed(path, title, content):
    path.parent.mkdir(parents=True, exist_ok=True)
    block = START + "\n" + content.rstrip() + "\n" + END
    if path.exists():
        text = path.read_text(encoding="utf-8")
        if START not in text or END not in text:
            raise RuntimeError(f"소유하지 않은 기존 문서 덮어쓰기 차단: {path}")
        before, rest = text.split(START, 1)
        _, after = rest.split(END, 1)
        text = before + block + after
    else:
        text = f"# {title}\n\n{block}\n"
    if not path.exists() or path.read_text(encoding="utf-8") != text:
        temp = path.with_name(path.name + ".tmp")
        temp.write_text(text, encoding="utf-8")
        temp.replace(path)


def svg(body, width, height, dark, label):
    bg, panel, ink, muted, border = ("#0b1120", "#111c30", "#edf5ff", "#91a5be", "#263751") if dark else ("#f5f8fd", "#ffffff", "#12243b", "#516781", "#d7e2ef")
    style = f".bg{{fill:{bg}}}.panel{{fill:{panel};stroke:{border}}}.ink{{fill:{ink}}}.muted{{fill:{muted}}}.accent{{fill:#31b8a2}}text{{font-family:Segoe UI,Arial,sans-serif}}"
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" role="img" aria-label="{escape(label, quote=True)}"><title>{escape(label)}</title><style>{style}</style>{body}</svg>\n'


def controller_label(state):
    delivery=state.get('controller_delivery',{})
    if delivery.get('scheduled_run_verified') and delivery.get('automatic_publish_verified'):
        return 'ONLINE','Schedule and publication verified','5분 Controller / 예약·자동 게시 검증 완료','SCHEDULE ONLINE'
    if delivery.get('scheduled_run_verified'):
        return '5MIN READ','Clock verified · publish pending','5분 Controller 예약 확인 / 원본 자동 게시 미검증','CONTROLLER READ ONLY'
    if delivery.get('repository_created'):
        return 'VERIFYING','Controller created · awaiting schedule','별도 Controller 생성 / 실제 예약 검증 중','SCHEDULE VERIFYING'
    return None


def assets(root, state, m):
    folder = root / "assets/dashboard"
    folder.mkdir(parents=True, exist_ok=True)
    deployment = state.get("deployment", {})
    blocked = deployment.get("schedule", {}).get("status") == "blocked-default-branch"
    controller=controller_label(state)
    progress_caption = "APPROVED BRANCH PUBLISHED · SCHEDULE BLOCKED BY DEFAULT BRANCH" if deployment.get("publication") == "published" else "LOCAL IMPLEMENTATION · REMOTE PUBLISH AND SCHEDULER PENDING"
    if state.get("v2", {}).get("remote_push_approved") is False:
        progress_caption = "V2 LOCAL VALIDATION · REMOTE PUBLISH DISABLED"
    if controller:progress_caption=controller[1].upper()
    cards = [("tasks", "TASKS COMPLETED", f"{m['done']} / {m['total']}", f"{m['active']} active · {m['waiting']} waiting · {m['failed']} failed"),
             ("branches", "TEAM BRANCHES INSPECTED", f"{m['checked']} / {m['team_branches']}", f"{m['no_code']} no code · {m['normal']} static clean"),
             ("findings", "OPEN FINDINGS", str(m["unresolved"]), f"{m['errors']} detected · {m['resolved']} resolved"),
             ("tests", "AUTOMATION TEST CASES", str(m["test_count"]) if m["test_count"] is not None else "—", "PASSED" if state.get("tests") and state["tests"]["returncode"] == 0 else "NOT VERIFIED / FAILED"),
             ("runs", "INSPECTION RUNS TODAY", str(m["today_runs"]), "KST · recorded remote inspections"),
             ("runner", "SCHEDULED RUNNER", controller[0] if controller else "BLOCKED" if blocked else "OFFLINE", controller[1] if controller else "Default branch policy · main unchanged" if blocked else "09:00 / 18:00 KST · not connected")]
    for dark in (False, True):
        theme = "dark" if dark else "light"
        for name, label, value, subtitle in cards:
            body = f'<rect x="1" y="1" width="278" height="122" rx="14" class="panel"/><rect x="18" y="20" width="4" height="15" rx="2" class="accent"/><text x="31" y="32" font-size="11" letter-spacing="1" class="muted">{label}</text><text x="19" y="77" font-size="34" font-weight="700" class="ink">{escape(value)}</text><text x="19" y="105" font-size="11" class="muted">{escape(subtitle)}</text>'
            (folder / f"{name}-{theme}.svg").write_text(svg(body, 280, 124, dark, label + ": " + value), encoding="utf-8")
        body = f'<rect x="1" y="1" width="858" height="116" rx="16" class="panel"/><text x="24" y="33" font-size="14" class="muted">IMPLEMENTATION PROGRESS</text><text x="836" y="35" text-anchor="end" font-size="22" font-weight="700" class="ink">{m["progress"]}%</text><rect x="24" y="55" width="812" height="12" rx="6" class="bg"/><rect x="24" y="55" width="{812*m["progress"]/100}" height="12" rx="6" class="accent"/><text x="24" y="96" font-size="12" class="muted">{progress_caption}</text>'
        (folder / f"progress-{theme}.svg").write_text(svg(body, 860, 118, dark, "구현 진행률 " + str(m["progress"]) + "%"), encoding="utf-8")
        dates = [(datetime.now(KST).date() - timedelta(days=i)).isoformat() for i in reversed(range(7))]
        counts = Counter(r["started_at"][:10] for r in state["runs"])
        peak = max(1, *(counts[d] for d in dates))
        body = '<rect x="1" y="1" width="858" height="216" rx="16" class="panel"/><text x="24" y="32" font-size="14" class="ink">REMOTE INSPECTIONS / LAST 7 DAYS</text><text x="24" y="52" font-size="11" class="muted">KST · each bar = recorded runs · fixture tests excluded</text>'
        for i, date in enumerate(dates):
            x, height = 70 + i * 116, counts[date] / peak * 96
            body += f'<rect x="{x}" y="{166-height}" width="36" height="{max(2,height)}" rx="4" class="accent"/><text x="{x+18}" y="{151-height}" text-anchor="middle" font-size="13" class="ink">{counts[date]}</text><text x="{x+18}" y="194" text-anchor="middle" font-size="12" class="muted">{date[5:]}</text>'
        (folder / f"history-{theme}.svg").write_text(svg(body, 860, 218, dark, "최근 7일 실제 원격 검사 실행 횟수"), encoding="utf-8")


def picture(name, alt, width=280):
    return f'<picture><source media="(prefers-color-scheme: dark)" srcset="assets/dashboard/{name}-dark.svg"><source media="(prefers-color-scheme: light)" srcset="assets/dashboard/{name}-light.svg"><img alt="{alt}" src="assets/dashboard/{name}-light.svg" width="{width}"></picture>'


def table(headers, rows):
    return "| " + " | ".join(headers) + " |\n| " + " | ".join("---" for _ in headers) + " |\n" + "\n".join("| " + " | ".join(cell(x) for x in row) + " |" for row in rows) + "\n"


FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI','Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',Arial,sans-serif"
PALETTE = {
    False: {"panel": "#ffffff", "border": "#d0d7de", "ink": "#1f2328", "muted": "#59636e", "track": "#eef1f4",
            "green": "#1a7f37", "amber": "#bf8700", "red": "#cf222e", "blue": "#0969da", "gray": "#8c959f", "purple": "#8250df"},
    True: {"panel": "#0d1117", "border": "#30363d", "ink": "#e6edf3", "muted": "#9198a1", "track": "#21262d",
           "green": "#3fb950", "amber": "#d29922", "red": "#f85149", "blue": "#4493f8", "gray": "#6e7681", "purple": "#ab7df8"},
}
SEVERITY = {"critical": ("🔴", "매우 높음", 0), "high": ("🔴", "높음", 1), "medium": ("🟡", "보통", 2),
            "low": ("🔵", "낮음", 3), "info": ("⚪", "참고", 4)}


def nowrap(text):
    """표의 짧은 칸이 한글 글자 사이에서 줄바꿈되지 않도록 공백은 NBSP, 글자 사이는 WORD JOINER(U+2060)로 잇는다."""
    return "\u2060".join(str(text).replace(" ", "\u00a0"))


def short_time(value):
    """'2026-12-11T22:02:44+09:00' -> '12/11 22:02' (KST 기록 그대로)."""
    if not value or len(value) < 16 or value[4] != "-":
        return value or "—"
    return f"{value[5:7]}/{value[8:10]} {value[11:16]}"


def ui_svg(body, width, height, dark, label):
    c = PALETTE[dark]
    style = (f"text{{font-family:{FONT}}}.panel{{fill:{c['panel']};stroke:{c['border']}}}.ink{{fill:{c['ink']}}}"
             f".muted{{fill:{c['muted']}}}.track{{fill:{c['track']}}}")
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" '
            f'role="img" aria-label="{escape(label, quote=True)}"><title>{escape(label)}</title><style>{style}</style>{body}</svg>\n')


def team_view(state):
    """팀원 브랜치(main·작업 브랜치 제외)를 사람이 읽기 쉬운 상태로 정리한다."""
    heads = state.get("remote_heads", {})
    open_by_branch = Counter(f["branch"] for f in state["findings"] if f.get("status") == "open")
    high_by_branch = Counter(f["branch"] for f in state["findings"]
                             if f.get("status") == "open" and f.get("severity") in ("critical", "high"))
    rows = []
    for name, sha in heads.items():
        if name in {"main", BRANCH}:
            continue
        b = state["branches"].get(name, {})
        current = b.get("sha") == sha
        count = open_by_branch[name] if current else 0
        if not current:
            kind, icon, text = "pending", "🔵", "새 커밋 · 다음 검사 대기"
        elif b.get("status") == "no-code":
            kind, icon, text = "empty", "⚪", "아직 코드 없음"
        elif count and high_by_branch[name]:
            kind, icon, text = "issue", "🔴", "중요한 문제 있음"
        elif count or b.get("status") in ("issues", "partial"):
            kind, icon, text = "issue", "🟡", "확인할 문제 있음" if count else "일부만 검사됨"
        else:
            kind, icon, text = "clean", "🟢", "문제 없음"
        rows.append({"name": name, "kind": kind, "icon": icon, "text": text, "count": count,
                     "files": b.get("code_files", "—"), "checked_at": b.get("checked_at"),
                     "commit": b.get("commit", ""), "sha": sha})
    order = {"issue": 0, "pending": 1, "clean": 2, "empty": 3}
    rows.sort(key=lambda r: (order[r["kind"]], -r["count"], r["name"]))
    return rows


def clock_record(state):
    """2026-12-12 인계 후 시계는 parksunsu0113/MyStyle-Clock(릴레이). 기록이 없으면 이전 Controller 기록을 쓴다."""
    return state.get("clock") or state.get("controller_delivery", {})


def automation_view(state, config):
    """자동화 상태를 '작동 중/확인 중/꺼짐'처럼 쉬운 말로 바꾼다. 실제 검증 기록만 '작동 중'으로 표시한다."""
    clock = clock_record(state)
    tests = state.get("tests") or {}
    running = clock.get("relay_verified") is True or clock.get("scheduled_run_verified") is True
    publish_on = config.get("remote_publish_enabled") is True
    publish_ok = clock.get("automatic_publish_verified") is True
    return {
        "clock": ("작동 중", "green", "5분마다 자동 확인") if running else
                 ("확인 중", "amber", "시계 연결 · 예약 실행 관찰 중") if clock.get("repository") else
                 ("꺼짐", "gray", "자동 실행 연결 안 됨"),
        "publish": ("작동 중" if publish_ok else "켜짐 · 검증 대기" if publish_on else "꺼짐"),
        "tests_ok": tests.get("returncode") == 0,
        "clock_repo": clock.get("repository"),
        "running": running,
        "publish_ok": publish_ok,
    }

def simple_assets(root, state, m, team, auto, today):
    folder = root / "assets/dashboard"
    folder.mkdir(parents=True, exist_ok=True)
    kinds = Counter(r["kind"] for r in team)
    open_findings = [f for f in state["findings"] if f.get("status") == "open"]
    high = sum(f.get("severity") in ("critical", "high") for f in open_findings)
    latest_run = state["runs"][-1] if state["runs"] else {}
    latest = latest_run.get("finished_at")
    uploads = sum(int(r["files"]) > 0 for r in team if str(r["files"]).isdigit())
    pending = sum(r["kind"] == "pending" for r in team)
    tests = state.get("tests") or {}
    for dark in (False, True):
        c = PALETTE[dark]
        theme = "dark" if dark else "light"
        # 1) 읽기 전용 안내. 카드·진행 막대 없이 핵심 기준만 표시한다.
        body = ('<text x="0" y="34" font-size="24" font-weight="600" class="ink">읽기 전용 코드 검사</text>'
                '<text x="0" y="66" font-size="20" class="muted">팀원 코드는 실행하거나 수정하지 않습니다</text>')
        (folder / f"progress-{theme}.svg").write_text(ui_svg(body, 430, 78, dark, "읽기 전용 코드 검사. 팀원 코드는 실행하거나 수정하지 않습니다."), encoding="utf-8")
        # 2) 핵심 요약 4개. 파일명은 기존 링크 호환성을 위해 유지한다.
        latest_status = ("실패" if latest_run.get("status") != "success" else
                         "검토 필요" if m["unresolved"] else "통과") if latest_run else "미실행"
        latest_mode = "전체 검사" if len(latest_run.get("checked", [])) >= len(team) + 2 else "증분 검사"
        publish_status = "자동 반영 확인" if auto["publish_ok"] else "자동 반영 미검증"
        clock_subtitle = f"5분 자동 확인 · {publish_status}" if auto["running"] else f"예약 실행 미검증 · {publish_status}"
        cards = [
            ("findings", "확인할 문제", str(m["unresolved"]), f"높은 우선순위 {high}건 · 해결 {m['resolved']}건",
             "red" if high else "amber" if m["unresolved"] else "green"),
            ("branches", "코드 업로드 팀원", f"{uploads} / {len(team)}명",
             f"코드 없음 {kinds['empty']}명 · 검사 대기 {pending}명", "blue"),
            ("runs", "최근 검사 결과", latest_status,
             f"{len(latest_run.get('checked', []))}개 브랜치 · {latest_mode}",
             "green" if latest_status == "통과" else "red" if latest_status == "실패" else "amber"),
            ("runner", "자동화 상태", auto["clock"][0], clock_subtitle, auto["clock"][1]),
            ("tests", "자동화 자체 테스트", f"{m['test_count']}개" if m["test_count"] is not None else "—",
             ("모두 통과" if auto["tests_ok"] else "실패 · 확인 필요") + (f" · {short_time(tests.get('at'))}" if tests.get("at") else ""),
             "green" if auto["tests_ok"] else "red"),
            ("tasks", "작업 진행률", f"{m['progress']}%", f"완료 {m['done']} / 전체 {m['total']} · 대기 {m['waiting']}", "purple"),
        ]
        for name, label, value, subtitle, color in cards:
            body = (f'<rect x="0.5" y="0.5" width="279" height="123" rx="12" class="panel"/>'
                    f'<circle cx="25" cy="29" r="6" fill="{c[color]}"/>'
                    f'<text x="38" y="35" font-size="16" class="muted">{escape(label)}</text>'
                    f'<text x="20" y="82" font-size="38" font-weight="600" class="ink">{escape(value)}</text>'
                    f'<text x="20" y="110" font-size="14.5" class="muted">{escape(subtitle)}</text>')
            (folder / f"{name}-{theme}.svg").write_text(ui_svg(body, 280, 124, dark, f"{label}: {value}"), encoding="utf-8")
        # 3) 최근 7일 검사 그래프
        days = [today - timedelta(days=i) for i in reversed(range(7))]
        counts = Counter(r["started_at"][:10] for r in state["runs"])
        peak = max(1, *(counts[d.isoformat()] for d in days))
        body = ('<rect x="0.5" y="0.5" width="599" height="285" rx="14" class="panel"/>'
                '<text x="24" y="40" font-size="30" font-weight="600" class="ink">최근 7일 검사 횟수</text>'
                '<text x="24" y="80" font-size="23" class="muted">KST · 실제 원격 검사</text>')
        for i, day in enumerate(days):
            n = counts[day.isoformat()]
            height = max(4, n / peak * 94) if n else 0
            x = 32 + i * 83
            fill = c["blue"] if day == today else c["gray"]
            body += f'<rect x="{x}" y="134" width="38" height="100" rx="6" class="track"/>'
            if n:
                body += f'<rect x="{x}" y="{234 - height:.1f}" width="38" height="{height:.1f}" rx="6" fill="{fill}"/>'
            label_y = 234 - height - 8
            body += (f'<text x="{x + 19}" y="{label_y:.1f}" text-anchor="middle" font-size="26" font-weight="600" '
                     f'class="{"ink" if n else "muted"}">{n}</text>')
            body += (f'<text x="{x + 19}" y="272" text-anchor="middle" font-size="23" class="muted">'
                     f'{day.month}/{day.day}</text>')
        (folder / f"history-{theme}.svg").write_text(ui_svg(body, 600, 286, dark, "최근 7일 실제 원격 검사 실행 횟수"), encoding="utf-8")


def simple_readme(state, config, m, team, auto, badge, stamp, latest, links):
    """첫 화면에 프로젝트 상태와 필요한 조치만 보여준다."""
    open_findings = sorted((f for f in state["findings"] if f.get("status") == "open"),
                           key=lambda f: (SEVERITY.get(f.get("severity"), ("", "", 9))[2], f["branch"], f["path"], f["line"]))
    latest_run = state["runs"][-1] if state["runs"] else {}
    conflicted = [(v, k) for k, v in state.get("conflicts", {}).items() if v.get("status") == "conflict"]
    out = f"""<!-- dashboard-updated-at: {stamp} -->
저장소 `{REPOSITORY}`<br>
브랜치 `{BRANCH}`

**결과 갱신:** {short_time(stamp)} KST — 결과가 바뀌거나 정시(09·18시) 검사를 마칠 때만 갱신됩니다.{live_status(auto)}

{picture('progress', '읽기 전용 코드 검사. 팀원 코드는 실행하거나 수정하지 않습니다.', 430)}

{picture('findings', '확인할 문제 수와 우선순위', '49%')} {picture('branches', '코드를 올린 팀원 수', '49%')}<br>
{picture('runs', '최근 검사 결과', '49%')} {picture('runner', '자동화 운영 상태', '49%')}

## 팀원 현황

"""
    if team:
        status = {"issue": "검토 필요", "pending": "검사 대기", "clean": "통과", "empty": "코드 없음"}
        out += table([nowrap("팀원"), nowrap("코드 업로드"), nowrap("검사 상태"), nowrap("문제")],
                     [[nowrap(r["name"]), nowrap(f"있음 · {r['files']}개" if str(r["files"]).isdigit() and int(r["files"]) else "없음"),
                       nowrap(status[r["kind"]]), nowrap(f"{r['count']}건" if r["kind"] != "pending" and r["count"] else "대기" if r["kind"] == "pending" else "0건" if r["kind"] != "empty" else "—")]
                      for r in team])
    else:
        out += "아직 검사한 팀원 브랜치가 없습니다.\n"
    out += "\n## 우선 확인할 문제\n\n"
    high = [f for f in open_findings if f.get("severity") in ("critical", "high")]
    visible = high or open_findings[:1]
    if visible:
        for finding in visible:
            severity = SEVERITY.get(finding.get("severity"), ("", finding.get("severity", "검토"), 9))[1]
            location = cell(f"{finding['path']}:{finding['line']}")
            out += f"- **{cell(severity)} · {cell(finding['branch'])}** · `{location}` — {cell(finding['message'])}\n"
        out += "\n"
        for finding in visible:
            location = cell(f"{finding['path']}:{finding['line']}")
            out += f"<details><summary>{cell(finding['branch'])} · {location} 상세</summary>\n\n"
            out += f"원인: {cell(finding.get('cause', '별도 설명 없음'))}\n\n권장 확인: {cell(finding.get('suggestion', '담당자가 검토 후 재검사'))}\n\n</details>\n\n"
        remaining = [f for f in open_findings if f not in visible]
        if remaining:
            out += f"<details><summary>일반 확인 항목 {len(remaining)}건 보기</summary>\n\n"
            out += "\n".join("- **{}** · `{}` — {}".format(
                cell(f["branch"]), cell(f"{f['path']}:{f['line']}"), cell(f["message"])) for f in remaining)
            out += "\n\n</details>\n\n"
    else:
        out += "현재 열려 있는 확인 항목이 없습니다.\n\n"
    out += conflict_section(conflicted)
    out += f"<details>\n<summary><b>브랜치 SHA · 상세 테스트 · 기술 문서</b></summary>\n\n{badge}\n\n"
    out += f"{picture('history', '최근 7일 실제 원격 검사 실행 횟수', '100%')}\n\n"
    out += f"### 자동화·테스트 상세\n\n{picture('tests', '자동화 자체 테스트 수', 400)} {picture('tasks', '작업 진행률', 400)}\n\n"
    out += table(["항목", "현재 값"], [
        ["최근 검사", f"{latest_run.get('status', '미실행')} · {len(latest_run.get('checked', []))}개 브랜치 · {latest}"],
        ["오늘 검사", m["today_runs"]],
        ["자동화 예약", f"{auto['clock'][0]} · {auto['clock'][2]}"],
        ["정시 전체 검사 (09·18시)", slot_label(auto.get("last_full_slot"))],
        ["결과 게시", auto["publish"]],
        ["테스트", f"{m['test_count']}개" if m["test_count"] is not None else "미실행"],
        ["작업 진행", f"{m['done']}/{m['total']} · 대기 {m['waiting']} · 실패 {m['failed']}"],
        ["작업 브랜치", f"`{BRANCH}`"],
    ]) + "\n"
    out += f"### 브랜치 SHA와 검사 상태\n\n{_branch_details(state)}\n\n"
    out += f"### 주요 문서\n\n{links}\n\n[프로젝트 개요](docs/PROJECT_SUMMARY.md) · [변경 이력](docs/CHANGELOG.md) · [지식](docs/KNOWLEDGE.md) · [결정](docs/DECISIONS.md) · [AI 규칙](AGENTS.md) · [원장](docs/evidence/state.json) · [대시보드 데이터](docs/evidence/dashboard.json)\n\n"
    out += "```powershell\npython scripts/control.py guard\npython scripts/control.py inspect\npython scripts/control.py verify\n```\n\n</details>\n"
    return out


def live_status(auto):
    """README는 결과가 바뀔 때만 다시 만들어지므로, 자동화가 지금 살아 있는지는 GitHub가 매번 새로 그리는 배지로 보여준다."""
    repo = auto.get("clock_repo")
    if not repo:
        return ""
    return (f"<br>\n**지금 자동 검사 상태(실시간):** [![MyStyle Clock](https://github.com/{repo}/actions/workflows/clock.yml/badge.svg)]"
            f"(https://github.com/{repo}/actions) · 문제가 생기면 [알림 이슈](https://github.com/{repo}/issues)가 자동으로 열립니다")


def slot_label(slot):
    """'2026-12-13T09' -> '12/13 09시 완료'. 기록이 없으면 그대로 미확인으로 둔다."""
    if not slot or len(slot) != 13:
        return "기록 없음 (확인 전)"
    return f"{slot[5:7]}/{slot[8:10]} {slot[11:13]}시 완료"


def short_paths(paths, limit=3):
    paths = list(paths)
    shown = ", ".join(f"`{cell(p)}`" for p in paths[:limit])
    return shown + (f" 외 {len(paths) - limit}개" if len(paths) > limit else "") if paths else "경로 미상"


def conflict_section(conflicted):
    """팀원끼리 겹치는 조합을 먼저 짧게 보여주고, 작업 브랜치(자동화 결과 브랜치)와의 조합은 접는다."""
    out = "## 통합 시 충돌 후보\n\n"
    team_pairs = [v for v, _ in conflicted if BRANCH not in v.get("branches", [])]
    work_pairs = [v for v, _ in conflicted if BRANCH in v.get("branches", [])]
    if team_pairs:
        out += f"팀원 브랜치 **{len(team_pairs)}개 조합**에서 같은 파일을 서로 다르게 고쳤습니다. 합치기 전에 담당자끼리 확인하세요.\n\n"
        for v in sorted(team_pairs, key=lambda v: (-len(v.get("paths", [])), v["branches"])):
            out += f"- **{cell(' · '.join(v['branches']))}** — {short_paths(v.get('paths', []))}\n"
        out += "\n"
    else:
        out += "팀원 브랜치끼리 겹치는 파일은 발견되지 않았습니다.\n\n"
    if work_pairs:
        out += f"<details><summary>자동화 브랜치 `{cell(BRANCH)}` 관련 조합 {len(work_pairs)}개 (README·대시보드 파일, 팀원 작업과 무관)</summary>\n\n"
        for v in work_pairs:
            out += f"- **{cell(' · '.join(v['branches']))}** — {short_paths(v.get('paths', []))}\n"
        out += "\n</details>\n\n"
    out += "실제 병합은 하지 않았습니다. 정적 비교 결과라 실제 충돌 여부는 합칠 때 다시 확인해야 합니다.\n\n"
    return out


def _branch_details(state):
    rows = []
    heads = state.get("remote_heads", {})
    for name, sha in heads.items():
        b = state.get("branches", {}).get(name, {})
        current = b.get("sha") == sha
        role = "기준" if name == "main" else "작업" if name == BRANCH else "팀원"
        status = LABELS.get(b.get("status"), "미검사") if current else "새 커밋 미검사"
        rows.append(f"- **{cell(name)}** ({role}) · `{cell(sha[:12])}` · {status}<br>"
                    f"검사 시각 {cell(b.get('checked_at', '미검사'))} · 코드 파일 {cell(b.get('code_files', '—'))}")
    return "\n".join(rows)


def dashboard_readme(root, state, config, m, stamp):
    """Generate just the README and its SVGs; this path does not rewrite state or reports."""
    deployment = state.get("deployment", {})
    published = deployment.get("publication") == "published"
    action = deployment.get("actions", {})
    actions_ok = action.get("status") == "success"
    v2_local = state.get("v2", {}).get("remote_push_approved") is False
    if v2_local:
        published = False
        actions_ok = False
    schedule_blocked = deployment.get("schedule", {}).get("status") == "blocked-default-branch"
    controller = controller_label(state)
    runner_status = "예약 차단: 기본 branch main에 workflow 없음 / main 수정 금지" if schedule_blocked else "미연결"
    if controller:
        runner_status = controller[2]
    runner_badge = controller[3] if controller else "SCHEDULE BLOCKED" if schedule_blocked else "LOCAL PUSH GUARD"
    team = team_view(state)
    auto = automation_view(state, config)
    auto["last_full_slot"] = read_json(root / "docs/evidence/schedule.json", {}).get("last_success_slot")
    day = datetime.fromisoformat(stamp).date()
    simple_assets(root, state, m, team, auto, day)
    latest = state["runs"][-1]["finished_at"] if state["runs"] else "미검사"
    tasks = read_json(root / "docs/evidence/tasks.json", [])
    active = [t["title"] for t in tasks if t["status"] == "active"]
    waiting = [t for t in tasks if t["status"] == "waiting"]
    task_next = waiting[0]["title"] if waiting else "실제 신규 작업 없음"
    links = " · ".join(f"[{label}](docs/{file}.md)" for label, file in [("현재 상태", "WORKING_SUMMARY"), ("작업 목록", "TODO"), ("브랜치", "BRANCH_REPORT"), ("오류", "ERROR_LOG"), ("테스트", "TEST_REPORT"), ("자동화 실행", "AUTOMATION"), ("다음 AI 인계", "AI_COMPACT")])
    test = state.get("tests") or {}
    test_text = f"{test['count']}개 / 종료 코드 {test['returncode']} / {test['at']} (자동화 fixture 테스트)" if test else "미실행"
    badge = f"<p><strong>● {'PUBLISHED' if published else 'LOCAL READY'}</strong> · <code>READ ONLY SCAN</code> · <code>{'ACTIONS VERIFIED' if actions_ok else 'ACTIONS PENDING' if deployment else 'SCHEDULE OFFLINE'}</code> · <code>{runner_badge}</code></p>"
    readme = f"""> 이 기록은 운영·검사 상세 정보입니다. 마지막 원격 검사: {latest}. 정시 예약 상태: {runner_status}.

### 상세 운영 기록

""" + table(["항목", "실제 기록"], [["AI 자동화", ("GitHub Actions push 검사 성공" if actions_ok else "GitHub Actions 실행 검증 대기") + " / 지속 AI 세션 미연결"], ["현재 작업", "; ".join(active) or "진행 중인 로컬 작업 없음"], ["작업 수", f"전체 {m['total']} · 완료 {m['done']} · 진행 {m['active']} · 대기 {m['waiting']} · 실패 {m['failed']}"], ["팀원 브랜치", f"전체 {m['team_branches']} · 검사 {m['checked']} · 정적 정상 {m['normal']} · 코드 없음 {m['no_code']}"], ["오류·검토 항목", f"발견 {m['errors']} · 해결 {m['resolved']} · 미해결 {m['unresolved']}"], ["실제 테스트", test_text], ["오늘 검사", m["today_runs"]], ["다음 검사", "실제 예약 없음 / 설정상 후보 " + next_slot(config, datetime.fromisoformat(stamp))], ["브랜치 보호", "로컬 안전장치 설치 / GitHub 서버 보호 설정 미검증·변경 없음"], ["다음 작업", task_next]]) + f"""
작업 원장 기준 전체 진행률: **{m['progress']}%**. 대기·진행 항목은 [작업 목록](docs/TODO.md)을 따릅니다.

### 최근 7일 검사 수

{ ' · '.join((day - timedelta(days=i)).strftime('%m/%d') + ': ' + str(sum(r['started_at'][:10] == (day - timedelta(days=i)).isoformat() for r in state['runs'])) for i in reversed(range(7))) }

### 최근 활동

"""
    readme += "```text\n" + "\n".join(f"{e['at']} [{e['actor']}] {e['message']}".replace("`", "'").replace("\n", " ") for e in state["events"][-6:]) + "\n```\n\n"
    readme += f"최근 기준 커밋: `{git(root, 'rev-parse', 'HEAD').strip()}` — {cell(git(root, 'log', '-1', '--format=%s').strip())}\n\n"
    readme += f"### 주요 문서·명령\n\n{links}\n\n[프로젝트 개요](docs/PROJECT_SUMMARY.md) · [변경 이력](docs/CHANGELOG.md) · [지식](docs/KNOWLEDGE.md) · [결정](docs/DECISIONS.md) · [AI 규칙](AGENTS.md) · [원장](docs/evidence/state.json) · [대시보드 데이터](docs/evidence/dashboard.json)\n\n```powershell\npython scripts/control.py guard\npython scripts/control.py inspect\npython scripts/control.py verify\n```\n\n원격 반영 없이 로컬에서 완성된 상태입니다. GitHub에서 이 화면을 보려면 사용자 승인 후 `{BRANCH}`에 반영해야 합니다.\n"
    if (root / "docs/FINAL_REPORT.md").exists():
        readme += "\n[최종 구축 보고서](docs/FINAL_REPORT.md) · [로컬 화면 미리보기](docs/evidence/README.preview.html)\n"
    if (root / "docs/V2_REPORT.md").exists():
        readme += "\n[V2 개선·검증 보고서](docs/V2_REPORT.md)\n"
    if (root / "docs/TEAM_INSPECTION.md").exists():
        readme += "\n[팀원 최신 전체 검사·기능 분석](docs/TEAM_INSPECTION.md) · [갱신 지연 해결안](docs/REFRESH_PLAN.md)\n"
    if (root / "docs/OPERATIONS_REPORT.md").exists():
        readme += "\n[5분 운영 개선 · 외부 실행 권한·비용](docs/OPERATIONS_REPORT.md) · [Controller 검증](docs/CONTROLLER_REPORT.md)\n"
    configured = config.get("remote_publish_enabled") is True
    if state.get("inspection_policy"):
        readme += "\n보고서 게시 설정: **" + ("ON — 실제 실행 검증은 별도" if configured else "OFF") + "** · 검사 정책: `" + cell(state["inspection_policy"]["source_signature"][:12]) + "`\n"
    if published:
        readme = readme.replace("원격 반영 없이 로컬에서 완성된 상태입니다. GitHub에서 이 화면을 보려면 사용자 승인 후 `" + BRANCH + "`에 반영해야 합니다.",
                                f"원본 저장소 `{REPOSITORY}`의 `{BRANCH}` 게시 상태: 게시 확인 완료. 외부 실행 상태: {runner_status}. 원본 main은 변경하지 않았습니다.")
    elif controller:
        readme = readme.replace("원격 반영 없이 로컬에서 완성된 상태입니다. GitHub에서 이 화면을 보려면 사용자 승인 후 `" + BRANCH + "`에 반영해야 합니다.", f"원본 저장소 `{REPOSITORY}`의 `{BRANCH}` 게시 상태: {'게시 확인 완료' if published else '반영 검증 대기'}. 외부 실행 상태: {runner_status}. 원본 main은 변경하지 않았습니다.")
    run_url = action.get("run_url") or action.get("url")
    if run_url:
        readme += f"\n[실제 GitHub Actions 실행 결과]({run_url}) · 검증 결과: {cell(action['status'])}\n"
    if v2_local:
        readme += "\n**V2는 로컬 변경이며 미게시 상태입니다.** 위 원격 실행 링크는 V1 이력입니다. 사용자 승인 전 Push·Issue·PR·Merge·외부 환경 생성은 금지합니다.\n"
    return simple_readme(state, config, m, team, auto, badge, stamp, latest, links) + (
        "\n<details>\n<summary><b>검사 기록과 기술 문서</b> · 전체 운영 이력 · 최근 7일 검사</summary>\n\n"
        + readme.strip() + "\n\n</details>\n")


def _render(root, state, config):
    tasks = read_json(root / "docs/evidence/tasks.json", [])
    m = metrics(state, tasks)
    stamp = now()
    deployment = state.get("deployment", {})
    published = deployment.get("publication") == "published"
    action = deployment.get("actions", {})
    actions_ok = action.get("status") == "success"
    v2_local = state.get("v2", {}).get("remote_push_approved") is False
    if v2_local:
        published = False
        actions_ok = False
    schedule_blocked = deployment.get("schedule", {}).get("status") == "blocked-default-branch"
    controller=controller_label(state)
    runner_status = "예약 차단: 기본 branch main에 workflow 없음 / main 수정 금지" if schedule_blocked else "미연결"
    if controller:runner_status=controller[2]
    actions_text = "GitHub Actions push 검사 성공" if actions_ok else "GitHub Actions 실행 검증 대기" if deployment else "스크립트 수동 실행 가능"
    if v2_local:
        actions_text = "V2 로컬 검증 / 원격 Actions는 V1 실행 기록"
    heads = state.get("remote_heads", {})
    latest = state["runs"][-1]["finished_at"] if state["runs"] else "미검사"
    active = [t["title"] for t in tasks if t["status"] == "active"]
    waiting = [t for t in tasks if t["status"] == "waiting"]
    task_next = waiting[0]["title"] if waiting else "실제 신규 작업 없음"
    branch_rows = []
    for name, sha in heads.items():
        b = state["branches"].get(name, {})
        current = b.get("sha") == sha
        branch_rows.append([name, "기준" if name == "main" else "작업" if name == BRANCH else "팀원", sha[:12], LABELS.get(b.get("status"), "미검사") if current else "새 커밋 미검사", b.get("checked_at", "미검사"), b.get("code_files", "—")])
    tests = state.get("tests")
    configured = config.get("remote_publish_enabled") is True
    readme = dashboard_readme(root, state, config, m, stamp)
    managed(root / "README.md", "MyStyle AI Control Center", readme)
    common = f"갱신: {stamp}\n\n"
    statuses = {"done": "완료", "active": "진행", "waiting": "대기", "failed": "실패"}
    managed(root / "docs/TODO.md", "작업 목록", common + table(["ID", "우선순위", "상태", "작업", "근거·조건"], [[t['id'], t['priority'], statuses[t['status']], t['title'], t['evidence']] for t in tasks]))
    summary = common + f"- 저장소: `{REPOSITORY}` / 브랜치: `{BRANCH}`\n- 현재 작업: {'; '.join(active) or '진행 중인 로컬 작업 없음'}\n- 완료 {m['done']}/{m['total']}; 진행 {m['active']}; 대기 {m['waiting']}; 실패 {m['failed']}\n- 다음 작업: {task_next}\n- 마지막 원격 검사: {latest}\n- 예약 실행 환경: {runner_status}\n- 원격 반영: {'원본 지정 branch 게시 확인' if published else '승인된 반영 진행 중' if deployment else '수행 안 함'}\n- Actions: {actions_text}\n- Issue / PR / Merge: 수행 안 함\n- 검증 범위: [테스트 보고서](TEST_REPORT.md), [브랜치 보고서](BRANCH_REPORT.md)\n"
    if (root / 'docs/OPERATIONS_REPORT.md').exists():
        summary += '\n운영 개선: [권한·비용·검증](OPERATIONS_REPORT.md). 외부 실행 환경 생성·상시 Push 활성화는 승인 대기. `remote_publish_enabled=false` 유지.\n'
    if configured:
        summary=summary.replace('`remote_publish_enabled=false` 유지.','`remote_publish_enabled=true` 설정됨; 실제 자동 게시 검증은 별도.')
    if controller:
        summary += '\n현재 Controller 승인: 별도 공개 환경 생성·무인 운영 요청을 받음. '+runner_status+'. 원본 소유자 정책/Secret/자동 게시 실제 검증은 [구축 보고서](CONTROLLER_REPORT.md)를 따른다.\n'
        summary=summary.replace('외부 실행 환경 생성·상시 Push 활성화는 승인 대기.','외부 환경 생성은 승인됨. 소유자 정책·Secret 연결 확인 전 자동 게시 비활성.')
    if v2_local:
        summary = summary.replace("원격 반영: 승인된 반영 진행 중", "원격 반영: V2 미게시·승인 대기 / V1 게시 이력 보존")
        summary += "\nV2 로컬 구현은 원격 미반영. remote_publish_enabled=false. Push 및 외부 환경 생성 승인 없음. V1 게시 승인을 V2에 재사용하지 않는다.\n\nV2 모듈: v2_engine(증분·추적), analysis_v2/TypeScript(정적 파서), conflicts(격리 merge-tree), persistence(영구 이력·rollback), schedule_v2(누락 복구), publisher(기본 비활성 게시). [V2 보고서](V2_REPORT.md).\n"
    if state.get('inspection_approval') and not controller:
        summary += '\n2026-12-11 사용자 승인: 현재 V2·팀원 전체 검사 결과를 원본 장경준선배에만 일반 push. main·팀원 branch는 읽기 전용. Issue·PR·Merge·강제 push·외부 환경 생성·상시 자동 push는 승인하지 않음. [최신 검사](TEAM_INSPECTION.md), [갱신 지연 해결안](REFRESH_PLAN.md).\n'
    managed(root / "docs/WORKING_SUMMARY.md", "현재 작업 상태", summary)
    managed(root / "docs/AI_COMPACT.md", "다음 AI 세션 인계", summary + "\n먼저 AGENTS.md와 TODO.md를 읽고 guard 실행. 원장 state.json·tasks.json을 근거로 작업. GitHub 기본 브랜치는 main이며 웹 Codex 기준 브랜치 설정은 이 로컬 세션에서 확인 불가. 웹 세션에서는 장경준선배인지 별도 확인. 서버 보호 설정 미검증. 팀원 코드는 실행하지 않음.\n")
    branch_text = common + f"원격 목록 조회: {state.get('inventory_at', '미조회')}. main과 작업 브랜치는 팀원 수에서 제외합니다.\n\n" + table(["브랜치", "구분", "SHA", "상태", "검사 시각", "코드 수"], branch_rows)
    for name, b in state["branches"].items():
        branch_text += f"\n## {cell(name)}\n\n- SHA: `{b['sha']}`\n- 커밋: {cell(b['commit'])}\n- 파일 {b['files']} / 코드 파일 {b['code_files']}\n- 변경 파일: {', '.join(cell(x) for x in b['changed_files']) or '없음'} (이전 검사 기준; 최초 검사는 전체 목록)\n- 실행 규칙: {cell(json.dumps(b['checks'], ensure_ascii=False))}\n- 제한·건너뜀: {cell(', '.join(b['skipped']) or '없음')}\n- 변경 경로 겹침: {cell(', '.join(b['possible_conflicts']) or '없음')} (실제 merge 미실행)\n- 미검증: {cell(' / '.join(b['unverified']))}\n"
        if b.get("coverage"):
            branch_text += "\n증분 검사 범위: " + cell(json.dumps(b["coverage"], ensure_ascii=False)) + "\n"
        review=state.get('team_analysis',{}).get(name)
        if review:
            branch_text += '\n기능·업로드 분석 (' + ('현재 SHA 확인' if review['sha']==b['sha'] else '새 SHA에 대해 재확인 필요') + '): ' + cell(' / '.join(review['features'])) + '\n\n미연동·한계: ' + cell(' / '.join(review['limitations'])) + '\n\n의존성·파일 상세: [최신 전체 검사](TEAM_INSPECTION.md).\n'
    if state.get("conflicts"):
        branch_text += "\n## V2 팀원 간 3-way merge 분석\n\n작업 디렉터리 전환 없이 별도 Git 객체 DB에서 계산합니다. clean-text-merge는 런타임 호환성 보증이 아닙니다. unrelated-history는 공통 조상이 없어 일반 3-way 병합을 판정할 수 없으며, 표시한 경로는 서로 다른 내용이 겹치는 통합 위험입니다.\n\n" + table(["브랜치 쌍", "결과", "충돌·이력 단절 시 겹침 경로", "검사 시각"], [[" / ".join(v["branches"]), v["status"], ", ".join(v["paths"] or v.get('different_content_paths',[])) or "없음", v["checked_at"]] for v in state["conflicts"].values()])
    if state.get("branch_events"):
        branch_text += "\n## 원격 branch 수명 이력\n\nrename-candidate는 고유한 동일 SHA 기반 추정이며 확정된 이름 변경이 아닙니다.\n\n" + table(["시각", "관측"], [[e["at"], json.dumps(e, ensure_ascii=False)] for e in state["branch_events"][-50:]])
    if state.get("schema") == 2:
        branch_text = branch_text.replace("변경 경로 겹침", "격리 3-way 충돌 경로").replace("(실제 merge 미실행)", "(작업 디렉터리 merge 미실행)")
    managed(root / "docs/BRANCH_REPORT.md", "읽기 전용 브랜치 검사", branch_text)
    error_text = common + "실제 원격 코드에서 발견된 항목만 이 문서에 집계합니다. 모의 오류는 테스트 증빙에만 존재합니다. 누락은 전체 검사 성공 시에만 해결로 전환합니다. 정적 미검출은 런타임 해결 검증이 아닙니다.\n"
    if not state["findings"]:
        error_text += "\n등록된 항목 없음. 코드가 없는 브랜치의 무결성을 보증하지 않습니다.\n"
    for f in sorted(state["findings"], key=lambda f:(f.get("priority", "P2"), f["branch"], f["path"], f["line"])):
        error_text += "\n## " + f["id"] + "\n\n" + table(["필드", "기록"], [[k, v] for k, v in f.items()])
    managed(root / "docs/ERROR_LOG.md", "오류·검토 항목", error_text)
    test_text = common + "팀원 코드는 실행하지 않았습니다. 아래 결과는 자동화 자체의 격리 fixture 테스트입니다.\n\n"
    if tests:
        test_text += table(["항목", "결과"], [[k, v] for k, v in tests.items()]) + f"\n[실제 stdout/stderr 증빙]({Path(tests['evidence']).relative_to('docs').as_posix()})\n"
    else:
        test_text += "미실행\n"
    test_text += "\nGitHub 원격 README·SVG: " + ("게시 검수 완료 (evidence/github-publication.json 참조)" if deployment.get("remote_preview_verified") else "미검증") + ". 모바일 실기기·웹 Codex 설정·서버 브랜치 보호: 미검증. 로컬 시각 검수는 evidence/visual-review.json 참조.\n"
    if v2_local:
        test_text += "\n위 GitHub 게시·Actions 증빙은 V1 이력입니다. V2는 원격에 올리지 않았고 원격 V2 실행·정시 실행·자동 Push는 미검증입니다. 실제 새 검증 근거는 [V2 보고서](V2_REPORT.md) 참조.\n"
    managed(root / "docs/TEST_REPORT.md", "실제 테스트 결과", test_text)
    day = datetime.now(KST).date().isoformat()
    day_runs = [r for r in state["runs"] if r["started_at"][:10] == day]
    managed(root / f"docs/daily/{day}.md", f"{day} 실행 기록", common + table(["시작", "종료", "상태", "실제 검사", "캐시"], [[r['started_at'], r['finished_at'], r['status'], len(r['checked']), len(r['cached'])] for r in day_runs]) + "\n전체 이력은 ../evidence/state.json의 runs와 events에 보존됩니다.\n")
    state["rendered_at"] = stamp
    atomic(root / "docs/evidence/dashboard.json", {"updated_at": stamp, "metrics": m, "last_inspection": latest, "runner": "offline", "next_nominal": next_slot(config)})
    from control import save
    save(root, state)


def render(root, state, config):
    from persistence import transaction
    from control import validate_generated
    with transaction(root, state):
        _render(root, state, config)
        errors = validate_generated(root, state)
        if errors:
            raise RuntimeError("; ".join(errors))
