# Растворимость — конструктор таблицы растворимости

[![CI](https://github.com/zavorateam/solubility-constructor/actions/workflows/ci.yml/badge.svg)](https://github.com/zavorateam/solubility-constructor/actions/workflows/ci.yml)
[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](LICENSE)

Интерактивный конструктор таблицы растворимости кислот, солей и оснований с автоматической
генерацией химических формул, редактированием статусов, справочником ФИПИ и экспортом
(DOCX / CSV / PDF). Работает полностью в браузере и в виде десктопного приложения на Electron.

> **Статус: чистый вайбкод.** Проект целиком создан AI-ассистентом («pure vibecode»), без
> ручной ревизии уровня production. Код протестирован базовыми юнит-тестами и проверен на
> запуск, но перед использованием в ответственных задачах проведите собственную проверку и
> аудит безопасности.

## Возможности

- Таблица растворимости (катионы × анионы) с генерацией формул соединений.
- Настраиваемые пороги и цвета статусов, редактор отдельных ячеек.
- Справочник тривиальных названий и ряд напряжений металлов.
- Пресеты ФИПИ и окислительно-восстановительные наборы.
- Экспорт в DOCX, CSV и PDF; печать; шеринг через share-код в URL/хэше.
- Полностью клиентская архитектура: нет backend, нет телеметрии, нет внешних запросов в
  готовой offline-сборке.

## Стек

- Angular 21 (standalone-компоненты, Angular Material/CDK, Tailwind CSS 4)
- TypeScript 5.9, RxJS
- Electron (десктопные сборки), electron-builder
- Vitest (юнит-тесты)

## Требования

- Node.js 20+ (проверено на Node.js 24)
- npm (или pnpm)
- Для сборки Electron-целей под Windows/Linux на Linux-хосте: `wine`, `docker` (по необходимости)

## Быстрый старт

```bash
npm install
npm run dev        # http://127.0.0.1:3000
```

## Сборка

```bash
# Angular production build + self-contained standalone HTML
npm run build
# → dist/standalone/index.html и dist/standalone/solubility-table.html
#   (один файл, всё inline: JS, CSS, шрифты, favicon; работает по file:// без backend)
```

Десктопные сборки (5 целей):

```bash
npm run compile -- all        # все пять целей
npm run compile -- linux_64   # отдельная цель
```

| Цель | Платформа / артефакты |
|---|---|
| `win_32` | Windows 32-bit (ia32): portable + dir |
| `win_64` | Windows 64-bit (x64): portable + dir |
| `arm_64` | Linux arm64 (AppImage + tar.gz) + Windows arm64 (portable + dir) |
| `linux_multilib` | Linux x86_64 (AppImage + tar.gz) |
| `linux_64` | Linux x86_64 (AppImage + tar.gz) |

Артефакты складываются в `dist/desktop/<target>/`.

> **Linux / AppImage и FUSE.** Для запуска AppImage нужен FUSE 2 (`libfuse.so.2`). Если его нет:
> - **без установки пакетов** — запуск с авто-распаковкой:
>   `APPIMAGE_EXTRACT_AND_RUN=1 ./dist/desktop/linux_64/SolubilityConstructor-linux-x86_64.AppImage`
> - **или** поставьте `libfuse2` (Debian/Ubuntu: `sudo apt install libfuse2`; Arch/CachyOS: `sudo pacman -S fuse2`),
>   затем: `./dist/desktop/linux_64/SolubilityConstructor-linux-x86_64.AppImage`
> - **или** используйте архив без FUSE:
>   `tar xzf dist/desktop/linux_64/SolubilityConstructor-linux-x64.tar.gz && ./SolubilityConstructor-linux-x64/ai-studio-angular-app`


## Скрипт деплоя

```bash
./deploy.zsh --dev            # сборка + тесты + все 5 Electron + запуск dev-сервера
./deploy.zsh                  # без dev-сервера
./deploy.zsh --no-compile     # без Electron-сборок
```

Скрипт проверяет самодостаточность standalone HTML, прогоняет тесты, собирает и верифицирует
все пять Electron-целей и при флаге `--dev` поднимает dev-сервер на `http://127.0.0.1:3000`.

## Тесты

```bash
npm run test -- --watch=false                 # Angular unit-тесты (Vitest)
node --test scripts/build-scripts.test.mjs    # тесты скриптов сборки
```

## Безопасность данных

- **Секреты не коммитятся.** В репозитории нет реальных API-ключей. `.env*` исключён в
  `.gitignore`, оставлен только `.env.example` с плейсхолдерами.
- **Нет backend и телеметрии.** Приложение исполняется целиком на клиенте; offline-сборка
  (`dist/standalone/*.html`) не содержит внешних `http(s)`-зависимостей.
- **Не добавляйте ключи в код.** Если форкаете/развиваете проект — храните ключи только в
  локальном `.env.local` (он игнорируется git) или в секретах CI.
- Данные пользователя (настройки таблиц) сохраняются только в `localStorage` браузера.

## Структура проекта

```
src/app/            Angular-приложение, логика химии, экспорт, share-коды
electron/           main.cjs / preload.cjs для Electron
scripts/            build-single-html.mjs, electron-cli.mjs, build-local.mjs, тесты
deploy.zsh          автоматизация деплоя
public/assets/      исходные материалы AI Studio
dist/               результат сборки (не коммитится)
```

## CI/CD (GitHub Actions)

- **CI** (`.github/workflows/ci.yml`) — на каждый push в `main`/`master` и pull request:
  `npm ci`, сборка приложения и standalone HTML, тесты скриптов сборки и юнит-тесты,
  выгрузка `dist/standalone/` как артефакта.
- **Release** (`.github/workflows/release.yml`) — на push тега `v*` (или вручную через
  `workflow_dispatch`): установка Wine, сборка всех пяти Electron-целей, тесты и публикация
  GitHub Release с готовыми `*.exe` / `*.AppImage` / `*.tar.gz` и standalone HTML.

## Лицензия

Распространяется под **GNU General Public License v3.0**. Полный текст — в файле
[LICENSE](LICENSE).
