#!/usr/bin/env zsh
# deploy.zsh — единая автоматизация сборки, проверки и деплоя «Растворимость».
#
#   ./deploy.zsh                 сборка + тесты + все 5 Electron-целей
#   ./deploy.zsh --dev           дополнительно поднять dev-сервер (оставить работать)
#   ./deploy.zsh --no-compile    без Electron-сборок
#   ./deploy.zsh --no-tests      без тестов
#   ./deploy.zsh --pm=npm|pnpm   принудительный пакетный менеджер
#
# Артефакты: dist/standalone/*.html и dist/desktop/<target>/.

set -euo pipefail

SELF=${0:A}
ROOT=${SELF:h}
cd "$ROOT"

WITH_DEV=0
DO_COMPILE=1
DO_TESTS=1
PM=""
TARGETS=(win_32 win_64 arm_64 linux_multilib linux_64)

usage() { sed -n '2,11p' "$SELF" | sed 's/^# \{0,1\}//' }

while (( $# )); do
  case "$1" in
    --dev)        WITH_DEV=1 ;;
    --no-compile) DO_COMPILE=0 ;;
    --no-tests)   DO_TESTS=0 ;;
    --pm=*)       PM="${1#*=}" ;;
    -h|--help)    usage; exit 0 ;;
    *) print -u2 "Неизвестный аргумент: $1"; usage; exit 1 ;;
  esac
  shift
done

if [[ -z "$PM" ]]; then
  if [[ -f pnpm-lock.yaml ]] && command -v pnpm >/dev/null 2>&1; then PM=pnpm
  elif command -v npm >/dev/null 2>&1; then PM=npm
  elif command -v pnpm >/dev/null 2>&1; then PM=pnpm
  else print -u2 "Не найден ни npm, ни pnpm"; exit 1; fi
fi

step() { print -P "\n%F{cyan}==> %f$*" }
ok()   { print -P "  %F{green}✔%f $*" }
die()  { print -u2 -P "%F{red}✘ ОШИБКА:%f $*"; exit 1 }

# target -> ожидаемые артефакты (через пробел)
artifacts_for() {
  case "$1" in
    win_32)         print -r -- "SolubilityConstructor-win-ia32.exe" ;;
    win_64)         print -r -- "SolubilityConstructor-win-x64.exe" ;;
    arm_64)         print -r -- "SolubilityConstructor-linux-arm64.AppImage SolubilityConstructor-linux-arm64.tar.gz SolubilityConstructor-win-arm64.exe" ;;
    linux_multilib) print -r -- "SolubilityConstructor-linux-x86_64.AppImage SolubilityConstructor-linux-x64.tar.gz" ;;
    linux_64)       print -r -- "SolubilityConstructor-linux-x86_64.AppImage SolubilityConstructor-linux-x64.tar.gz" ;;
  esac
}

step "Зависимости"
if [[ ! -d node_modules ]]; then $PM install; else ok "node_modules на месте"; fi

step "Сборка Angular + standalone HTML"
$PM run build
[[ -s dist/standalone/index.html ]]            || die "нет dist/standalone/index.html"
[[ -s dist/standalone/solubility-table.html ]] || die "нет dist/standalone/solubility-table.html"
if grep -qE '(src|href)="https?://|url\(https?://' dist/standalone/index.html; then
  die "standalone HTML содержит внешние URL"
fi
ok "standalone HTML самодостаточен (без backend)"

if (( DO_TESTS )); then
  step "Тесты"
  node --test scripts/build-scripts.test.mjs
  $PM run test -- --watch=false
  ok "все тесты пройдены"
else
  print "  (тесты пропущены)"
fi

if (( DO_COMPILE )); then
  step "Сборка всех пяти Electron-целей"
  $PM run compile -- all

  step "Проверка артефактов Electron"
  for t in $TARGETS; do
    for f in ${(z)${:-$(artifacts_for "$t")}}; do
      p="dist/desktop/$t/$f"
      [[ -s "$p" ]] || die "нет артефакта $p"
      ok "$t → $f"
    done
  done

  step "Проверка запуска Electron (offline)"
  ELECTRON_BIN="$ROOT/node_modules/.bin/electron"
  [[ -x "$ELECTRON_BIN" ]] || die "нет electron: $ELECTRON_BIN"
  HARNESS=$(mktemp "${TMPDIR:-/tmp}/electron-verify.XXXXXX.cjs")
  trap 'rm -f "$HARNESS"' EXIT
  cat > "$HARNESS" <<'JS'
const { app, BrowserWindow } = require('electron');
app.commandLine.appendSwitch('no-sandbox');
app.commandLine.appendSwitch('disable-gpu');
const html = process.argv[process.argv.length - 1];
let done = false;
const finish = (code, p) => { if (done) return; done = true;
  console.log('VERIFY ' + JSON.stringify(p)); setTimeout(() => app.exit(code), 50); };
const timer = setTimeout(() => finish(2, { ok: false, error: 'timeout' }), 25000);
app.whenReady().then(() => {
  const w = new BrowserWindow({ show: false, webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false } });
  w.webContents.on('did-fail-load', (_e, c, d) => { clearTimeout(timer); finish(1, { ok: false, error: d, code: c }); });
  w.webContents.on('did-finish-load', async () => {
    try { const info = await w.webContents.executeJavaScript(
      `({title:document.title,hasSheet:!!document.querySelector('.sheet-title')})`);
      clearTimeout(timer); finish(0, { ok: true, ...info });
    } catch (e) { clearTimeout(timer); finish(1, { ok: false, error: String(e) }); }
  });
  w.loadFile(html);
});
JS
  OUT=$("$ELECTRON_BIN" "$HARNESS" "$ROOT/dist/standalone/index.html" 2>&1 || true)
  print -r -- "$OUT" | grep -q '"ok":true' || { print -r -- "$OUT" | tail -5; die "Electron не загрузил standalone HTML"; }
  ok "Electron загружает standalone HTML"
else
  print "  (Electron-сборки пропущены)"
fi

if (( WITH_DEV )); then
  step "Dev-сервер"
  URL="http://127.0.0.1:3000"
  if curl -s -o /dev/null --max-time 2 "$URL/"; then
    ok "уже работает: $URL"
  else
    LOG="${TMPDIR:-/tmp}/solubility-dev.log"
    setsid nohup $PM run dev > "$LOG" 2>&1 < /dev/null &
    for _ in {1..60}; do curl -s -o /dev/null --max-time 2 "$URL/" && break; sleep 2; done
    curl -s -o /dev/null --max-time 2 "$URL/" || { tail -20 "$LOG"; die "dev-сервер не поднялся"; }
    ok "запущен: $URL (лог: $LOG)"
  fi
else
  print "  (dev-сервер не запускался: --dev)"
fi

step "Готово"
