#!/usr/bin/env bash
# deploy.sh — сборка, проверка и установка «Растворимость» (Linux/macOS).
#
#   ./deploy.sh                  собрать app + standalone HTML, тесты, все 5 Electron-целей
#   ./deploy.sh --install        собрать ТОЛЬКО текущую систему, проверить зависимости и установить
#   ./deploy.sh --dev            дополнительно поднять dev-сервер (оставить работать)
#   ./deploy.sh --no-compile     без Electron-сборок
#   ./deploy.sh --no-tests       без тестов
#   ./deploy.sh --target=linux_64 | --pm=npm|pnpm
#
# Артефакты: dist/standalone/*.html и dist/desktop/<target>/
set -euo pipefail

ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

WITH_DEV=0; DO_COMPILE=1; DO_TESTS=1; DO_INSTALL=0; PM=""; TARGET=""

usage() { sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'; }
step() { printf '\n\033[36m==> %s\033[0m\n' "$*"; }
ok()   { printf '  \033[32m✔\033[0m %s\n' "$*"; }
warn() { printf '  \033[33m⚠\033[0m %s\n' "$*"; }
die()  { printf '\033[31m✘ ОШИБКА:\033[0m %s\n' "$*" >&2; exit 1; }

for arg in "$@"; do
  case "$arg" in
    --dev)         WITH_DEV=1 ;;
    --no-compile)  DO_COMPILE=0 ;;
    --no-tests)    DO_TESTS=0 ;;
    --install)     DO_INSTALL=1 ;;
    --target=*)    TARGET="${arg#*=}" ;;
    --pm=*)        PM="${arg#*=}" ;;
    -h|--help)     usage; exit 0 ;;
    *) die "Неизвестный аргумент: $arg (см. --help)" ;;
  esac
done

if [[ -z "$PM" ]]; then
  if [[ -f pnpm-lock.yaml ]] && command -v pnpm >/dev/null 2>&1; then PM=pnpm
  elif command -v npm >/dev/null 2>&1; then PM=npm
  elif command -v pnpm >/dev/null 2>&1; then PM=pnpm
  else die "Не найден ни npm, ни pnpm"; fi
fi

# ---- определение текущей системы / целевой сборки -------------------------
os_name()  { uname -s; }
arch_name(){ uname -m; }
distro_id() {
  if [[ -r /etc/os-release ]]; then . /etc/os-release; echo "${ID:-} ${ID_LIKE:-}"; else echo "unknown"; fi
}
detect_target() {
  local os arch; os="$(os_name)"; arch="$(arch_name)"
  case "$os" in
    Darwin) echo "mac" ;;
    Linux)
      case "$arch" in
        x86_64|amd64) echo "linux_64" ;;
        aarch64|arm64) echo "arm_64" ;;
        *) die "Неподдерживаемая архитектура Linux: $arch" ;;
      esac ;;
    MINGW*|MSYS*|CYGWIN*) [[ "$arch" == *64* ]] && echo "win_64" || echo "win_32" ;;
    *) die "Неподдерживаемая ОС: $os" ;;
  esac
}
fuse_pkg_hint() {
  local d; d="$(distro_id)"
  case "$d" in
    *gentoo*) echo "sudo emerge --oneshot --ask=n sys-fs/fuse:0" ;;
    *debian*|*ubuntu*|*apt*) echo "sudo apt install -y libfuse2" ;;
    *arch*|*cachyos*) echo "sudo pacman -S --needed fuse2" ;;
    *fedora*) echo "sudo dnf install -y fuse-libs" ;;
    *) echo "установите пакет с libfuse.so.2 (FUSE 2)" ;;
  esac
}

check_runtime_deps() {
  local target="$1"
  local for_install="${2:-0}"
  step "Проверка системных зависимостей ($(os_name) $(arch_name), $(distro_id))"

  # FUSE is needed to mount/run an AppImage. --install copies linux-unpacked
  # and never executes the AppImage, so FUSE must not gate this path.
  if [[ "$(os_name)" == "Linux" && "$for_install" != "1" ]]; then
    if ldconfig -p 2>/dev/null | grep -q 'libfuse\.so\.2'; then
      ok "libfuse.so.2 (FUSE 2) найден — AppImage будет запускаться"
    else
      warn "libfuse.so.2 отсутствует — AppImage не запустится. Установите: $(fuse_pkg_hint)"
    fi
    if [[ -e /dev/fuse ]]; then ok "/dev/fuse доступен"; else warn "/dev/fuse отсутствует (нужен для FUSE)"; fi
  fi

  local bin=""
  case "$target" in
    linux_64|arm_64) bin="dist/desktop/$target/linux-unpacked/ai-studio-angular-app" ;;
    *) return 0 ;;
  esac
  if [[ -f "$bin" ]] && command -v ldd >/dev/null 2>&1 && [[ "$(os_name)" == "Linux" ]]; then
    local missing; missing="$(ldd "$bin" 2>/dev/null | grep -i 'not found' || true)"
    [[ -z "$missing" ]] && ok "все разделяемые библиотеки Electron найдены (ldd)" \
                       || die "не хватает библиотек для Electron:\n$missing"
  fi
}

# ---- сборка и проверки ----------------------------------------------------
install_deps() { if [[ ! -d node_modules ]]; then step "Установка зависимостей ($PM)"; $PM install; else ok "node_modules на месте"; fi; }

build_app() {
  step "Сборка Angular + standalone HTML"
  $PM run build
  [[ -s dist/standalone/index.html ]]            || die "нет dist/standalone/index.html"
  [[ -s dist/standalone/solubility-table.html ]] || die "нет dist/standalone/solubility-table.html"
  if grep -qE '(src|href)="https?://|url\(https?://' dist/standalone/index.html; then
    die "standalone HTML содержит внешние URL"
  fi
  ok "standalone HTML самодостаточен (без backend)"
}

run_tests() {
  step "Тесты"
  node --test scripts/*.test.mjs
  $PM run test -- --watch=false
  ok "все тесты пройдены"
}

verify_artifact() {
  local t="$1" f
  local files
  case "$t" in
    win_32) files="SolubilityConstructor-win-ia32.exe" ;;
    win_64) files="SolubilityConstructor-win-x64.exe" ;;
    arm_64) files="SolubilityConstructor-linux-arm64.AppImage SolubilityConstructor-linux-arm64.tar.gz SolubilityConstructor-win-arm64.exe" ;;
    linux_multilib|linux_64) files="SolubilityConstructor-linux-x86_64.AppImage SolubilityConstructor-linux-x64.tar.gz" ;;
    *) return 0 ;;
  esac
  for f in $files; do
    [[ -s "dist/desktop/$t/$f" ]] || die "нет артефакта dist/desktop/$t/$f"
    ok "$t → $f"
  done
  [[ -d "dist/desktop/$t/linux-unpacked" || -d "dist/desktop/$t/win-unpacked" || -d "dist/desktop/$t/win-ia32-unpacked" ]] \
    || warn "нет распакованного каталога для $t"
}

verify_electron() {
  step "Проверка запуска Electron (offline)"
  local bin="$ROOT/node_modules/.bin/electron"; [[ -x "$bin" ]] || die "нет electron: $bin"
  local h; h="$(mktemp "${TMPDIR:-/tmp}/electron-verify.XXXXXX.cjs")"
  cat > "$h" <<'JS'
const { app, BrowserWindow } = require('electron');
app.commandLine.appendSwitch('disable-gpu');
const html = process.argv[process.argv.length - 1]; let done = false;
const finish = (c, p) => { if (done) return; done = true; console.log('VERIFY ' + JSON.stringify(p)); setTimeout(() => app.exit(c), 50); };
const timer = setTimeout(() => finish(2, { ok: false, error: 'timeout' }), 25000);
app.whenReady().then(() => {
  const w = new BrowserWindow({ show: false, webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false } });
  w.webContents.on('did-fail-load', (_e, c, d) => { clearTimeout(timer); finish(1, { ok: false, error: d, code: c }); });
  w.webContents.on('did-finish-load', async () => {
    try { const i = await w.webContents.executeJavaScript('({title:document.title,hasSheet:!!document.querySelector(".sheet-title")})'); clearTimeout(timer); finish(0, { ok: true, ...i }); }
    catch (e) { clearTimeout(timer); finish(1, { ok: false, error: String(e) }); }
  });
  w.loadFile(html);
});
JS
  local out; out="$("$bin" "$h" "$ROOT/dist/standalone/index.html" 2>&1 || true)"
  rm -f "$h"
  echo "$out" | grep -q '"ok":true' || { echo "$out" | tail -5; die "Electron не загрузил standalone HTML"; }
  ok "Electron загружает standalone HTML"
}

# ---- установка ------------------------------------------------------------
install_local() {
  local t="$1"
  step "Установка ($t) в пользовательский профиль"
  case "$t" in
    linux_64|arm_64)
      local src="dist/desktop/$t/linux-unpacked"
      [[ -d "$src" ]] || die "нет $src (соберите цель)"
      local data="${XDG_DATA_HOME:-$HOME/.local/share}"
      local apps_dir="$data/applications"
      node "$ROOT/scripts/install-local-safe.mjs" "$src"
      command -v update-desktop-database >/dev/null 2>&1 && update-desktop-database "$apps_dir" >/dev/null 2>&1 || true
      command -v gtk-update-icon-cache >/dev/null 2>&1 && gtk-update-icon-cache -f -t "$data/icons/hicolor" >/dev/null 2>&1 || true
      ok "бинарник: $HOME/.local/bin/solubility-constructor"
      ok "desktop-файл: $apps_dir/solubility-constructor.desktop"
      ;;
    win_64|win_32)
      die "Для Windows используйте deploy.ps1 --Install"
      ;;
    *) die "install не поддерживается для $t" ;;
  esac
}

validate_install_target() {
  local target="$1" os arch expected
  os="$(os_name)"; arch="$(arch_name)"
  [[ "$os" == "Linux" ]] || die "--install поддерживается только на Linux (текущая ОС: $os)"
  case "$arch" in
    x86_64|amd64) expected="linux_64" ;;
    aarch64|arm64) expected="arm_64" ;;
    *) die "--install не поддерживается для архитектуры Linux: $arch" ;;
  esac
  [[ "$target" == "$expected" ]] || die "--install для $os/$arch поддерживает только --target=$expected (получено: $target)"
}

# ---- основной сценарий ----------------------------------------------------
EFFECTIVE_TARGET=""
if (( DO_INSTALL )); then
  (( DO_COMPILE )) || die "--install требует сборку; уберите --no-compile"
  [[ -z "$TARGET" ]] && TARGET="$(detect_target)"
  EFFECTIVE_TARGET="$TARGET"
  validate_install_target "$EFFECTIVE_TARGET"
fi

install_deps
build_app
(( DO_TESTS )) && run_tests

if (( DO_COMPILE )); then
  if (( DO_INSTALL )); then
    step "Сборка только текущей системы: $EFFECTIVE_TARGET"
    $PM run compile -- "$EFFECTIVE_TARGET"
    verify_artifact "$EFFECTIVE_TARGET"
    check_runtime_deps "$EFFECTIVE_TARGET" 1
    verify_electron
    install_local "$EFFECTIVE_TARGET"
  else
    step "Сборка всех пяти Electron-целей"
    $PM run compile -- all
    for t in win_32 win_64 arm_64 linux_multilib linux_64; do verify_artifact "$t"; done
    verify_electron
  fi
else
  step "Проверка зависимостей"
  check_runtime_deps "${TARGET:-$(detect_target)}"
fi

if (( WITH_DEV )); then
  step "Dev-сервер"
  URL="http://127.0.0.1:3000"
  if curl -s -o /dev/null --max-time 2 "$URL/"; then ok "уже работает: $URL"; else
    LOG="${TMPDIR:-/tmp}/solubility-dev.log"
    setsid nohup $PM run dev >"$LOG" 2>&1 </dev/null &
    for _ in $(seq 1 60); do curl -s -o /dev/null --max-time 2 "$URL/" && break; sleep 2; done
    curl -s -o /dev/null --max-time 2 "$URL/" || { tail -20 "$LOG"; die "dev-сервер не поднялся"; }
    ok "запущен: $URL (лог: $LOG)"
  fi
fi

step "Готово"
