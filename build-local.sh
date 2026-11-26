#!/usr/bin/env bash
set -euo pipefail

if command -v pnpm >/dev/null 2>&1; then
  PM="pnpm"
elif command -v npm >/dev/null 2>&1; then
  PM="npm"
else
  echo "Error: neither pnpm nor npm is installed." >&2
  exit 1
fi

echo "Using package manager: $PM"
$PM install
$PM run build

if [[ "${1:-}" == "--compile" ]]; then
  shift
  TARGET="${1:-all}"
  $PM run compile -- "$TARGET"
fi
