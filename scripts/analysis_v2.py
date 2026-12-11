"""Static analyzers. Only this trusted parser executes; target code is always data."""
import ast
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import subprocess

JS_EXT = {".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx", ".mts", ".cts"}
PRIORITY = {"critical": "P0", "high": "P1", "medium": "P2", "low": "P3", "info": "P4"}
PARSER_ROOT = Path(__file__).resolve().parent


def syntax_js(sources, timeout=20):
    chosen = [{"path": p, "source": s} for p, s in sources.items() if PurePosixPath(p).suffix in JS_EXT]
    if not chosen:
        return {"available": True, "version": None, "files": {}}
    env = {k: v for k, v in os.environ.items() if k.upper() in {"PATH", "SYSTEMROOT", "WINDIR", "TEMP", "TMP", "LANG"}}
    try:
        result = subprocess.run(["node", "--max-old-space-size=256", str(PARSER_ROOT / "js_syntax.cjs")],
                                input=json.dumps(chosen), capture_output=True, timeout=timeout,
                                encoding="utf-8", env=env, cwd=PARSER_ROOT)
        if result.returncode:
            return {"available": False, "reason": "Trusted TypeScript parser unavailable or failed", "files": {}}
        data = json.loads(result.stdout)
        if data.get("version") != "5.9.3":
            raise ValueError("Unexpected parser version")
        return {"available": True, **data}
    except (OSError, ValueError, subprocess.TimeoutExpired):
        return {"available": False, "reason": "Trusted parser unavailable/timeout", "files": {}}


def jsonc_data(source):
    env={k:v for k,v in os.environ.items() if k.upper() in {"PATH","SYSTEMROOT","WINDIR","TEMP","TMP","LANG"}}
    result=subprocess.run(["node","--max-old-space-size=256",str(PARSER_ROOT / "js_syntax.cjs"),"--jsonc"],
                          input=json.dumps({"source":source}),capture_output=True,encoding="utf-8",timeout=20,env=env,cwd=PARSER_ROOT)
    if result.returncode:
        raise RuntimeError("Trusted JSONC parser failed")
    try:
        parsed=json.loads(result.stdout)
    except ValueError as error:
        raise RuntimeError('Trusted JSONC parser output is incomplete or invalid') from error
    if parsed.get("error"):
        raise ValueError("Invalid JSONC")
    return parsed["data"]


def anchor(item, source):
    lines = source.splitlines()
    pos = max(0, min(item.get("line", 1) - 1, len(lines) - 1))
    line = re.sub(r"\s+", " ", lines[pos].strip()) if lines else ""
    symbol = ""
    for prior in reversed(lines[:pos + 1]):
        match = re.match(r"\s*(?:async\s+)?(?:def|class|function)\s+([\w$]+)", prior)
        if match:
            symbol = match.group(1)
            break
    item["anchor"] = hashlib.sha256((item["type"] + "\0" + symbol + "\0" + line).encode()).hexdigest()[:24]
    item["priority"] = PRIORITY.get(item["severity"], "P2")
    item["confidence"] = "confirmed-static" if item["verification"] == "정적 검증" else "review"
    return item


def reference_candidates(path, spec):
    if not spec.startswith("."):
        return []
    parts = list(PurePosixPath(path).parent.parts)
    for part in spec.split("/"):
        if part == "..":
            if parts:
                parts.pop()
        elif part not in {"", "."}:
            parts.append(part)
    stem = "/".join(parts)
    candidates = [stem + ext for ext in ("", ".js", ".jsx", ".ts", ".tsx", ".d.ts", ".d.mts", ".d.cts", ".mjs", ".cjs", ".mts", ".cts", ".json", ".css", "/index.js", "/index.ts", "/index.tsx", "/index.jsx", "/index.d.ts")]
    substitutions = {".js": (".ts", ".tsx"), ".jsx": (".tsx",), ".mjs": (".mts",), ".cjs": (".cts",)}
    for extension, targets in substitutions.items():
        if stem.endswith(extension):
            candidates.extend(stem[:-len(extension)] + target for target in targets)
    return candidates


def python_references(path, source):
    refs = []
    try:
        tree = ast.parse(source)
    except (SyntaxError, ValueError, RecursionError):
        return refs
    for node in ast.walk(tree):
        if isinstance(node, ast.ImportFrom) and node.level and node.module:
            parts = list(PurePosixPath(path).parent.parts)
            for _ in range(node.level - 1):
                if parts:
                    parts.pop()
            stem = "/".join([*parts, *node.module.split(".")])
            refs.extend([stem + ".py", stem + "/__init__.py"])
    return refs


def extra_security(branch, sha, path, source):
    from control import finding
    found = []
    if PurePosixPath(path).name == ".env":
        found.append(finding(branch, sha, path, 1, "tracked-env", "환경 파일이 Git에 추적됨", "high", verified=False, suggestion="비밀 값 포함 여부를 확인하고 키를 교체한 뒤 추적 해제"))
    if path.endswith(".py"):
        try:
            tree = ast.parse(source)
        except (SyntaxError, ValueError, RecursionError):
            return found
        for node in ast.walk(tree):
            if isinstance(node, (ast.Assign, ast.AnnAssign)):
                value = node.value
                targets = node.targets if isinstance(node, ast.Assign) else [node.target]
                for target in targets:
                    if isinstance(target, ast.Name) and re.search(r"(?i)(?:password|api_key|access_token|secret)$", target.id) and isinstance(value, ast.Constant) and isinstance(value.value, str) and len(value.value) >= 8 and not re.search(r"(?i)example|placeholder|dummy|redacted", value.value):
                        found.append(finding(branch, sha, path, node.lineno, "hardcoded-credential", "하드코딩된 자격 증명 후보 (값은 기록하지 않음)", "high", verified=False, suggestion="실제 비밀인지 확인 후 환경 주입 방식으로 전환하고 키를 교체"))
            if isinstance(node, ast.Call):
                name=node.func.id if isinstance(node.func,ast.Name) else node.func.attr if isinstance(node.func,ast.Attribute) else ''
                shell=any(k.arg=='shell' and isinstance(k.value,ast.Constant) and k.value.value is True for k in node.keywords)
                if name in {'eval','exec'} or shell:
                    found.append(finding(branch,sha,path,node.lineno,'dynamic-execution','Python AST 동적 실행 또는 shell=True 호출 검토 필요','medium',verified=False))
                if name in {'system','popen','run','Popen','call','check_call','check_output'} and (shell or name in {'system','popen'}):
                    for argument in node.args:
                        if isinstance(argument,ast.Constant) and isinstance(argument.value,str) and re.search(r'(?i)(?:curl|wget)\b[^\n]*\|\s*(?:bash|sh)\b',argument.value):
                            found.append(finding(branch,sha,path,node.lineno,'remote-shell-pipe','셸 호출에 원격 다운로드 직접 실행 명령 존재','high',verified=False))
                for keyword in node.keywords:
                    if keyword.arg in {"verify", "check_hostname"} and isinstance(keyword.value, ast.Constant) and keyword.value.value is False:
                        found.append(finding(branch, sha, path, node.lineno, "tls-verification-disabled", "TLS 인증서 검증 비활성화 후보", "high", verified=False, suggestion="검증을 활성화하고 신뢰할 CA를 설정"))
    for index, line in enumerate(source.splitlines(), 1):
        if re.search(r"(?i)https?://[^\s/@:'\"]+:[^\s/@'\"]+@", line):
            found.append(finding(branch, sha, path, index, "credential-in-url", "URL 내 자격 증명 후보 (값은 기록하지 않음)", "high", verified=False))
        if path.endswith(('.sh','.ps1')) and re.search(r"(?i)(?:curl|wget)\b[^\n]*\|\s*(?:bash|sh)\b", line):
            found.append(finding(branch, sha, path, index, "remote-shell-pipe", "원격 다운로드의 셸 직접 실행 패턴", "high", verified=False, suggestion="다운로드 서명·해시 검증과 실행 단계를 분리"))
    return found


def dependency_findings(branch, sha, sources, all_files):
    from control import finding
    found = []
    checks = {"dependency_policy": 0, "advisory_versions": 0,"bun_lockfiles":0,'lock_parser_failures':0}
    advisories = json.loads((PARSER_ROOT / "advisories.json").read_text(encoding="utf-8"))
    def add(path, kind, message, severity="medium", verified=False):
        found.append(finding(branch, sha, path, 1, kind, message, severity, verified=verified, suggestion="보고서의 근거를 확인하고 lockfile과 의존성을 함께 갱신"))
    for path, source in sources.items():
        if PurePosixPath(path).name != "package.json":
            continue
        checks["dependency_policy"] += 1
        try:
            package = json.loads(source)
        except ValueError:
            continue
        if not isinstance(package, dict):
            continue
        folder = PurePosixPath(path).parent
        deps = {}
        for field in ("dependencies", "devDependencies", "optionalDependencies"):
            if isinstance(package.get(field), dict):
                deps.update(package[field])
        lockpath = str(folder / "package-lock.json")
        bunpath = str(folder / "bun.lock")
        bun_packages={}
        if bunpath in sources:
            try:
                bun=jsonc_data(sources[bunpath])
                for name,entry in bun.get("packages",{}).items():
                    if isinstance(entry,list) and entry and isinstance(entry[0],str):
                        locked_name,sep,version=entry[0].rpartition('@')
                        if sep:
                            bun_packages['node_modules/'+name]={"version":version}
                checks['bun_lockfiles']+=1
            except (ValueError,AttributeError):
                add(bunpath,"invalid-bun-lock","Bun 텍스트 lockfile 구문/구조 오류",verified=True)
            except (RuntimeError,OSError,subprocess.TimeoutExpired):
                checks['lock_parser_failures']+=1
                add(bunpath,'lock-parser-unavailable','신뢰 JSONC 파서 출력/실행 실패; lockfile 구문 오류로 단정하지 않음','info')
        if deps and not any(str(folder / name) in all_files for name in ("package-lock.json", "yarn.lock", "pnpm-lock.yaml", "npm-shrinkwrap.json","bun.lock","bun.lockb")):
            add(path, "missing-lockfile", "의존성은 있으나 같은 package의 lockfile 없음")
        for name, version in deps.items():
            if not isinstance(version, str):
                add(path, "invalid-dependency-spec", f"의존성 버전 형식 오류: {name}")
                continue
            if version in {"*", "latest", ""}:
                add(path, "unbounded-dependency", f"재현되지 않는 의존성 범위: {name}")
            if version.startswith(("http:", "git:", "git+http:")):
                add(path, "insecure-dependency-url", f"비보호 전송 의존성: {name}", "high")
            if version.startswith("file:") and ".." in PurePosixPath(version[5:]).parts:
                add(path, "external-local-dependency", f"package 외부 경로 의존성: {name}")
        scripts = package.get("scripts", {})
        if isinstance(scripts, dict) and any(key in scripts for key in ("preinstall", "install", "postinstall", "prepare")):
            add(path, "install-lifecycle", "설치 lifecycle 스크립트 존재; 실행하지 않음")
        if lockpath in sources or bun_packages:
            try:
                lock = json.loads(sources[lockpath]) if lockpath in sources else {"packages":bun_packages}
                packages = lock.get("packages", {})
            except (ValueError, AttributeError):
                continue
            if not isinstance(packages, dict):
                continue
            active_lockpath=lockpath if lockpath in sources else bunpath
            if lockpath in sources and bun_packages:
                drift=[name for name in deps if isinstance(packages.get('node_modules/'+name),dict) and name in deps and 'node_modules/'+name in bun_packages and packages['node_modules/'+name].get('version') != bun_packages['node_modules/'+name]['version']]
                if drift:
                    add(bunpath,"lock-manager-drift","npm/Bun 직접 의존성 잠금 버전 불일치: "+', '.join(sorted(drift)))
            for name in deps:
                if "node_modules/" + name not in packages:
                    add(active_lockpath, "lockfile-missing-dependency", f"lockfile에 직접 의존성 없음: {name}")
                elif not isinstance(packages["node_modules/" + name], dict):
                    add(active_lockpath, "invalid-lock-entry", f"lockfile 항목 형식 오류: {name}", verified=True)
                elif isinstance(deps[name], str) and re.fullmatch(r"\d+\.\d+\.\d+", deps[name]) and packages["node_modules/" + name].get("version") != deps[name]:
                    add(active_lockpath, "lockfile-version-drift", f"고정 버전과 lockfile 버전 불일치: {name}", verified=True)
            for location, locked in packages.items():
                if not isinstance(locked, dict):
                    continue
                name = location.rsplit("node_modules/", 1)[-1]
                version = locked.get("version", "")
                if not re.fullmatch(r"\d+\.\d+\.\d+", str(version)):
                    continue
                checks["advisory_versions"] += 1
                for advisory in advisories["entries"]:
                    if advisory["ecosystem"] != "npm" or advisory["package"] != name:
                        continue
                    ver = tuple(map(int, version.split(".")))
                    if tuple(advisory["introduced"]) <= ver < tuple(advisory["fixed"]):
                        add(active_lockpath, "known-vulnerability", f"{name}@{version}: {advisory['id']} / 수정 {'.'.join(map(str,advisory['fixed']))} / {advisory['url']}", advisory["severity"], True)
    # Exact pinned Python versions only; arbitrary requirement expressions are never executed.
    for path, source in sources.items():
        if PurePosixPath(path).name != "requirements.txt":
            continue
        checks["dependency_policy"] += 1
        for index, line in enumerate(source.splitlines(), 1):
            stripped = line.strip()
            if not stripped or stripped.startswith("#"):
                continue
            if "--trusted-host" in stripped or stripped.startswith("--index-url http:"):
                add(path, "insecure-python-index", "신뢰 검증 우회 또는 HTTP Python 인덱스", "high")
            match = re.match(r"([A-Za-z0-9_.-]+)==(\d+\.\d+\.\d+)(?:\s|$|;)", stripped)
            if match:
                checks["advisory_versions"] += 1
                for advisory in advisories["entries"]:
                    if advisory["ecosystem"] == "PyPI" and advisory["package"].lower() == match[1].lower() and tuple(advisory["introduced"]) <= tuple(map(int, match[2].split("."))) < tuple(advisory["fixed"]):
                        add(path, "known-vulnerability", f"{match[1]}@{match[2]}: {advisory['id']} / {advisory['url']}", advisory["severity"], True)
            elif not stripped.startswith(("-", "#")):
                add(path, "unpinned-python-dependency", "고정되지 않았거나 해석하지 않는 Python 의존성 범위")
    return found, checks


def analyze_selected(branch, sha, selected, contexts, all_files):
    from control import analyze, finding
    found, checks = analyze(branch, sha, {**contexts, **selected}, all_files)
    # V2 duplicates are computed globally from Git blob hashes, not a partial subset.
    found = [f for f in found if f["type"] != "duplicate-file" and not
             (PurePosixPath(f["path"]).suffix in JS_EXT and f["type"] in {"missing-relative-import", "undeclared-dependency", "dynamic-execution"})
             and not (f['path'].endswith('.py') and f['type']=='dynamic-execution')]
    parsed = syntax_js(selected)
    refs = {p: python_references(p, source) for p, source in selected.items()}
    checks["js_ts_syntax"] = 0
    checks["generated_type_imports"] = 0
    checks['declared_node_modules_imports'] = 0
    incomplete = []
    for path, source in selected.items():
        found.extend(extra_security(branch, sha, path, source))
        if PurePosixPath(path).suffix in JS_EXT:
            if not parsed["available"]:
                incomplete.append(path + " (JS/TS parser unavailable)")
                continue
            checks["js_ts_syntax"] += 1
            details = parsed["files"][path]
            refs[path] = [candidate for entry in details["imports"] for candidate in reference_candidates(path, entry["specifier"])]
            packages = []
            for context, text in contexts.items():
                if PurePosixPath(context).name != "package.json":
                    continue
                folder = str(PurePosixPath(context).parent)
                if folder != "." and not path.startswith(folder + "/"):
                    continue
                try:
                    package = json.loads(text)
                    if isinstance(package, dict):
                        packages.append((folder, package))
                except ValueError:
                    pass
            package = max(packages, key=lambda x:len(x[0]))[1] if packages else None
            deps = set()
            if package:
                for field in ("dependencies", "devDependencies", "peerDependencies", "optionalDependencies"):
                    if isinstance(package.get(field), dict):
                        deps.update(package[field])
            builtins = {name.split("/")[0] for name in parsed.get("builtin_modules", []) if not name.startswith("node:")}
            for entry in details["imports"]:
                spec = entry["specifier"]
                if spec.startswith("."):
                    generated=PurePosixPath(path).name == 'next-env.d.ts' and spec.startswith(('./.next/types/','./.next/dev/types/'))
                    declared=False
                    normalized=reference_candidates(path,spec)[0]
                    if '/node_modules/' in normalized:
                        package_root,dep_path=normalized.split('/node_modules/',1)
                        dep_name='/'.join(dep_path.split('/')[:2]) if dep_path.startswith('@') else dep_path.split('/')[0]
                        try:
                            metadata=json.loads(contexts.get(package_root+'/package.json','{}'))
                            declared=any(dep_name in metadata.get(field,{}) for field in ('dependencies','devDependencies','optionalDependencies'))
                        except (ValueError,AttributeError,TypeError):
                            pass
                    if generated:
                        checks['generated_type_imports']+=1
                    elif declared:
                        checks['declared_node_modules_imports']+=1
                    elif "?" not in spec and not any(candidate in all_files for candidate in reference_candidates(path,spec)):
                        found.append(finding(branch,sha,path,entry["line"],"missing-relative-import","상대 import 대상 파일 없음",verified=False))
                elif package is not None and not spec.startswith(("node:","http:","https:","@/","~/","/","#")):
                    name = "/".join(spec.split("/")[:2]) if spec.startswith("@") else spec.split("/")[0]
                    if name not in deps and name not in builtins and name != package.get("name"):
                        found.append(finding(branch,sha,path,entry["line"],"undeclared-dependency",f"package.json 의존성 미선언 후보: {name}",verified=False))
            for entry in details.get("security",[]):
                kind=entry["type"]
                messages={"dynamic-execution":"동적 실행 AST 호출 검토 필요","hardcoded-credential":"하드코딩된 자격 증명 후보 (값은 기록하지 않음)","tls-verification-disabled":"TLS 인증서 검증 비활성화 후보"}
                found.append(finding(branch,sha,path,entry["line"],kind,messages[kind],"medium" if kind == "dynamic-execution" else "high",verified=False))
            for diagnostic in details["diagnostics"]:
                item = finding(branch, sha, path, diagnostic["line"], "js-ts-syntax", diagnostic["message"], "high", suggestion="소스 언어 확장자와 해당 위치의 문법을 수정")
                item.update(column=diagnostic["column"], diagnostic_code=diagnostic["code"])
                found.append(item)
    for item in found:
        anchor(item, selected.get(item["path"], contexts.get(item["path"], "")))
    return found, checks, refs, incomplete
