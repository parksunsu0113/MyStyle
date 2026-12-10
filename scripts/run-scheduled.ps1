$ErrorActionPreference = 'Stop'
$repoPath = Split-Path -Parent $PSScriptRoot
Push-Location -LiteralPath $repoPath
try {
    python scripts/scheduled_run.py
    if ($LASTEXITCODE -ne 0) { throw 'Inspection failed: check .control logs' }
} finally {
    Pop-Location
}
