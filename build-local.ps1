param(
  [switch]$Compile,
  [string]$Target = "all"
)

$ErrorActionPreference = "Stop"

if (Get-Command pnpm -ErrorAction SilentlyContinue) {
  $pm = "pnpm"
} elseif (Get-Command npm -ErrorAction SilentlyContinue) {
  $pm = "npm"
} else {
  throw "Neither pnpm nor npm was found in PATH."
}

Write-Host "Using package manager: $pm"
& $pm install
& $pm run build

if ($Compile) {
  & $pm run compile -- $Target
}
