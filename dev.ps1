$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$nodeRoot = Join-Path $root ".tools\node"
$projectRoot = Join-Path $root "Project Akasha"

if (-not (Test-Path (Join-Path $nodeRoot "npm.cmd"))) {
  throw "Portable npm was not found at $nodeRoot. Expected C:\Work\Akasha\.tools\node\npm.cmd"
}

$env:Path = "$nodeRoot;$env:Path"
Set-Location $projectRoot

Write-Host "Using Node: $(node --version)"
Write-Host "Using npm:  $(npm --version)"
Write-Host "Starting Project Akasha dev server..."
npm run dev
