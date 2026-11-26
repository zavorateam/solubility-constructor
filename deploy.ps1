#Requires -Version 5.1
<#
.SYNOPSIS
  Сборка, проверка и установка «Растворимость» на Windows.
.DESCRIPTION
  deploy.ps1 [-Install] [-Dev] [-NoCompile] [-NoTests] [-Target <id>] [-Pm npm|pnpm]
  -Install     собрать ТОЛЬКО текущую систему, проверить зависимости и установить
               (копия в %LOCALAPPDATA%\Programs + ярлык в меню «Пуск»)
  -Dev         поднять dev-сервер (http://127.0.0.1:3000)
  -NoCompile   без Electron-сборок
  -NoTests     без тестов
#>
param(
  [switch]$Install,
  [switch]$Dev,
  [switch]$NoCompile,
  [switch]$NoTests,
  [string]$Target = "",
  [ValidateSet("npm", "pnpm")]
  [string]$Pm = ""
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Root

function Step([string]$m) { Write-Host "`n==> $m" -ForegroundColor Cyan }
function Ok([string]$m)   { Write-Host "  OK $m" -ForegroundColor Green }
function Warn([string]$m) { Write-Host "  WARN $m" -ForegroundColor Yellow }
function Die([string]$m)  { Write-Host "ERROR: $m" -ForegroundColor Red; exit 1 }

# ---- пакетный менеджер ----------------------------------------------------
$pm = $Pm
if (-not $pm) {
  if ((Test-Path "pnpm-lock.yaml") -and (Get-Command pnpm -ErrorAction SilentlyContinue)) { $pm = "pnpm" }
  elseif (Get-Command npm -ErrorAction SilentlyContinue) { $pm = "npm" }
  else { Die "Не найден ни npm, ни pnpm" }
}

function Detect-Target {
  switch ($env:PROCESSOR_ARCHITECTURE) {
    "ARM64" { return "arm_64" }
    "x86"   { return "win_32" }
    default { return "win_64" }
  }
}

function Install-Deps {
  if (-not (Test-Path "node_modules")) {
    Step "Установка зависимостей ($pm)"; & $pm install
    if ($LASTEXITCODE -ne 0) { Die "npm install завершился с ошибкой" }
  } else { Ok "node_modules на месте" }
}

function Build-App {
  Step "Сборка Angular + standalone HTML"
  & $pm run build
  if ($LASTEXITCODE -ne 0) { Die "сборка завершилась с ошибкой" }
  if (-not (Test-Path "dist/standalone/index.html")) { Die "нет dist/standalone/index.html" }
  if (-not (Test-Path "dist/standalone/solubility-table.html")) { Die "нет dist/standalone/solubility-table.html" }
  Ok "standalone HTML собран"
}

function Run-Tests {
  Step "Тесты"
  node --test scripts/build-scripts.test.mjs
  if ($LASTEXITCODE -ne 0) { Die "тесты скриптов не прошли" }
  & $pm run test -- --watch=false
  if ($LASTEXITCODE -ne 0) { Die "юнит-тесты не прошли" }
  Ok "все тесты пройдены"
}

function Verify-Artifact([string]$t) {
  $map = @{
    "win_32"        = @("SolubilityConstructor-win-ia32.exe")
    "win_64"        = @("SolubilityConstructor-win-x64.exe")
    "arm_64"        = @("SolubilityConstructor-linux-arm64.AppImage", "SolubilityConstructor-linux-arm64.tar.gz", "SolubilityConstructor-win-arm64.exe")
    "linux_64"      = @("SolubilityConstructor-linux-x86_64.AppImage", "SolubilityConstructor-linux-x64.tar.gz")
    "linux_multilib"= @("SolubilityConstructor-linux-x86_64.AppImage", "SolubilityConstructor-linux-x64.tar.gz")
  }
  if (-not $map.ContainsKey($t)) { return }
  foreach ($f in $map[$t]) {
    $p = "dist/desktop/$t/$f"
    if (-not (Test-Path $p) -or (Get-Item $p).Length -eq 0) { Die "нет артефакта $p" }
    Ok "$t -> $f"
  }
}

function Check-RuntimeDeps([string]$t) {
  Step "Проверка зависимостей"
  if ($t -like "win*") {
    Ok "Windows: доп. зависимости не нужны (FUSE не требуется)"
    $exe = switch ($t) {
      "win_64" { "dist/desktop/win_64/win-unpacked/SolubilityConstructor.exe" }
      "win_32" { "dist/desktop/win_32/win-ia32-unpacked/SolubilityConstructor.exe" }
      default  { "dist/desktop/$t/win-arm64-unpacked/SolubilityConstructor.exe" }
    }
    if (Test-Path $exe) { Ok "бинарник на месте: $exe" } else { Warn "нет $exe" }
  } else {
    Warn "Цель $t не Windows — используйте deploy.sh на Linux/macOS"
  }
}

function Install-Local([string]$t) {
  Step "Установка ($t)"
  if ($t -notlike "win*") { Die "Для Linux/macOS используйте deploy.sh --install" }
  $src = switch ($t) {
    "win_64" { "dist/desktop/win_64/win-unpacked" }
    "win_32" { "dist/desktop/win_32/win-ia32-unpacked" }
    default  { "dist/desktop/$t/win-arm64-unpacked" }
  }
  if (-not (Test-Path $src)) { Die "нет $src (соберите цель)" }
  $dest = Join-Path $env:LOCALAPPDATA "Programs\SolubilityConstructor"
  if (Test-Path $dest) { Remove-Item $dest -Recurse -Force }
  New-Item -ItemType Directory -Path $dest -Force | Out-Null
  Copy-Item (Join-Path $src "*") $dest -Recurse -Force
  $exe = Join-Path $dest "SolubilityConstructor.exe"
  $startMenu = Join-Path $env:APPDATA "Microsoft\Windows\Start Menu\Programs"
  $lnk = Join-Path $startMenu "Solubility Constructor.lnk"
  $ws = New-Object -ComObject WScript.Shell
  $shortcut = $ws.CreateShortcut($lnk)
  $shortcut.TargetPath = $exe
  $shortcut.WorkingDirectory = $dest
  $shortcut.IconLocation = $exe
  $shortcut.Description = "Интерактивный конструктор таблицы растворимости"
  $shortcut.Save()
  Ok "установлено: $dest"
  Ok "ярлык в меню «Пуск»: $lnk"
}

# ---- основной сценарий ----------------------------------------------------
$effective = ""
if ($Install) {
  if (-not $Target) { $Target = Detect-Target }
  $effective = $Target
  if ($effective -eq "mac") { Die "macOS не поддерживается этим скриптом" }
}

Install-Deps
Build-App
if (-not $NoTests) { Run-Tests }

if (-not $NoCompile) {
  if ($Install) {
    Step "Сборка только текущей системы: $effective"
    & $pm run compile -- $effective
    if ($LASTEXITCODE -ne 0) { Die "сборка Electron завершилась с ошибкой" }
    Verify-Artifact $effective
    Check-RuntimeDeps $effective
    Install-Local $effective
  } else {
    Step "Сборка всех пяти Electron-целей"
    & $pm run compile -- all
    if ($LASTEXITCODE -ne 0) { Die "сборка Electron завершилась с ошибкой" }
    foreach ($t in @("win_32", "win_64", "arm_64", "linux_multilib", "linux_64")) { Verify-Artifact $t }
  }
} else {
  Check-RuntimeDeps ($(if ($Target) { $Target } else { Detect-Target }))
}

if ($Dev) {
  Step "Dev-сервер"
  Start-Process -FilePath $pm -ArgumentList "run", "dev" -WorkingDirectory $Root
  Ok "dev-сервер запускается: http://127.0.0.1:3000"
}

Step "Готово"
