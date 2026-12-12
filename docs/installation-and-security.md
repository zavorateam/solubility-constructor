# Установка Linux и границы безопасности

Документ описывает локальную установку Electron-сборки из этого репозитория. OTA-обновление приложения здесь не рассматривается.

## Сборка и установка

Поддерживаемый сценарий на Linux x86_64 и arm64; `--install` принимает только цель,
совпадающую с архитектурой текущего Linux-хоста:

```bash
./deploy.sh --install
```

Скрипт собирает Angular production bundle и автономный HTML, выполняет тесты, компилирует Electron-цель текущей платформы, проверяет runtime-библиотеки и запускает Electron в коротком offline smoke-check на standalone HTML. После этого вызывается `scripts/install-local-safe.mjs`.

По умолчанию дерево приложения устанавливается в:

```text
$HOME/.local/share/solubility-constructor
```

При заданном `XDG_DATA_HOME` используется `$XDG_DATA_HOME/solubility-constructor`. Стабильный launcher находится в `$HOME/.local/bin/solubility-constructor`; desktop entry и значок размещаются внутри XDG data home.

### Как обновляет установщик

1. Источник `dist/desktop/<target>/linux-unpacked` копируется в новый staging-каталог рядом с целевым app directory, то есть на той же файловой системе.
2. До замены проверяются исполняемый Electron binary и `resources/app.asar`.
3. Предыдущий каталог переименовывается в уникальный `solubility-constructor.backup-*`.
4. Проверенный staging-каталог переименовывается в стабильный app directory.
5. Launcher, desktop entry и icon обновляются атомарными заменами.

При ошибке замены установщик пытается вернуть предыдущий каталог на исходное место. Старые app-directory backups автоматически не удаляются. Установщик не требует root и не записывает в Electron `userData`.

## Пользовательские данные и резервное копирование

В браузере состояние хранится в `localStorage` сайта. Electron использует Chromium/Electron `userData`; для Linux без `XDG_CONFIG_HOME` это:

```text
$HOME/.config/ai-studio-angular-app
```

При заданном `XDG_CONFIG_HOME` профиль располагается в `$XDG_CONFIG_HOME/ai-studio-angular-app`. Стабильность `package.json` name важна для сохранения пути профиля: не переименовывайте package name только ради косметического названия приложения.

Перед крупным обновлением профиля или миграцией Electron можно закрыть приложение и сделать отдельную резервную копию:

```bash
cp -a "$HOME/.config/ai-studio-angular-app" \
  "$HOME/.config/ai-studio-angular-app.backup-$(date +%Y%m%d-%H%M%S)"
```

Если используется `XDG_CONFIG_HOME`, копируйте соответствующий каталог оттуда. Резервная копия каталога приложения не включает пользовательский профиль.

## Локальная проверка после установки

```bash
test -x "$HOME/.local/bin/solubility-constructor"
test -s "$HOME/.local/share/solubility-constructor/resources/app.asar"
desktop-file-validate "$HOME/.local/share/applications/solubility-constructor.desktop"
ldd "$HOME/.local/share/solubility-constructor/ai-studio-angular-app" | grep 'not found'
```

Последняя команда должна не вывести строк `not found`; при `pipefail` проверяйте код отдельно. Если задан `XDG_DATA_HOME`, замените `$HOME/.local/share` фактическим путём.

Дополнительные проверки из исходного дерева:

```bash
npm run test -- --watch=false
node --test scripts/*.test.mjs
npm run lint
npm run build
npm audit --omit=dev
```

`npm audit --omit=dev` проверяет только production dependency tree. Он не означает, что весь dev/build toolchain не содержит advisories; полный `npm audit` следует читать отдельно.

## Откат приложения

1. Закройте приложение.
2. Выберите точную резервную копию `solubility-constructor.backup-*`, созданную установщиком.
3. Переименуйте текущий app directory в отдельное имя для диагностики, затем переименуйте выбранную backup-копию в `solubility-constructor`.
4. Стабильный launcher указывает на это имя и обычно не требует изменения.
5. Не восстанавливайте старый профиль автоматически поверх текущего: `userData` отделён от бинарной установки. Сначала сохраните текущий профиль, затем при необходимости восстановите его отдельной операцией.

Пример для стандартного XDG пути (подставьте фактическое имя backup-каталога):

```bash
mv "$HOME/.local/share/solubility-constructor" \
  "$HOME/.local/share/solubility-constructor.failed-$(date +%Y%m%d-%H%M%S)"
mv "$HOME/.local/share/solubility-constructor.backup-YYYY-MM-DDTHH-MM-SS.sssZ-UUID" \
  "$HOME/.local/share/solubility-constructor"
```

Не запускайте пример с буквальным placeholder: сначала выберите реальное имя каталога.

## Electron security boundary

- Окна Electron должны использовать `sandbox: true`, `contextIsolation: true` и `nodeIntegration: false`.
- Preload должен оставаться узким: только явно необходимые методы, переданные через `contextBridge`; renderer не получает `ipcRenderer`.
- Новые окна и переходы основного окна должны ограничиваться политикой доверенных локальных URL; внешние web-ссылки должны открываться через безопасную системную делегацию, а не заменять renderer приложения.
- IPC handlers проверяют отправителя, main frame и входные аргументы до работы с native API.
- Electron Builder использует явный allowlist файлов приложения и исключает project `node_modules`.
- Standalone HTML запрещает внешние CSS/JS/assets, необходимые для запуска приложения. Это не запрещает пользователю открыть ссылку на источник вручную.

Это границы реализации, которые проверяются исходниками и regression tests; они не являются независимой сертификацией безопасности Electron или химических данных.
