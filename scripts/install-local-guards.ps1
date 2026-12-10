$ErrorActionPreference = 'Stop'
$repoPath = Split-Path -Parent $PSScriptRoot
Push-Location -LiteralPath $repoPath
try {
    python scripts/control.py guard
    if ($LASTEXITCODE -ne 0) { throw 'Repository or branch scope mismatch' }
    git config --local remote.origin.pushurl DISABLED_BY_MYSTYLE
    if ($LASTEXITCODE -ne 0) { throw 'Failed to disable push URL' }
    git config --local core.hooksPath .control-hooks
    if ($LASTEXITCODE -ne 0) { throw 'Failed to configure local hook' }
    Write-Output 'Local checkout push URL and pre-push hook disabled'
} finally {
    Pop-Location
}
