$ErrorActionPreference = 'Stop'
$repoPath = Split-Path -Parent $PSScriptRoot
Push-Location -LiteralPath $repoPath
try {
    python scripts/control.py guard
    if ($LASTEXITCODE -ne 0) { throw 'Scope check failed' }
    python scripts/control.py inspect --rescan
    if ($LASTEXITCODE -ne 0) { throw 'Full inspection failed; previous valid documents retained' }
    python scripts/control.py verify
    if ($LASTEXITCODE -ne 0) { throw 'Regression verification failed' }
    Write-Output 'Local refresh complete. Remote publication requires explicit approval.'
} finally {
    Pop-Location
}
