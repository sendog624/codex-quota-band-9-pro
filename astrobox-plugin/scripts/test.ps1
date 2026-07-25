$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$workspaceRoot = Split-Path -Parent $projectRoot
if (-not $env:CARGO_TARGET_DIR) {
    $env:CARGO_TARGET_DIR = Join-Path $workspaceRoot ".build\codex-quota-rust-target"
}
$cargoHome = if ($env:CARGO_HOME) { $env:CARGO_HOME } else { Join-Path $env:USERPROFILE ".cargo" }
$cargo = Join-Path $cargoHome "bin\cargo.exe"

Push-Location -LiteralPath $projectRoot
try {
    & $cargo +stable-x86_64-pc-windows-gnu fmt -- --check
    if ($LASTEXITCODE -ne 0) { throw "cargo fmt failed" }

    & $cargo +stable-x86_64-pc-windows-gnu test
    if ($LASTEXITCODE -ne 0) { throw "cargo test failed" }
}
finally {
    Pop-Location
}
