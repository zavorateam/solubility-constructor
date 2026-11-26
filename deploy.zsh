#!/usr/bin/env zsh
# Совместимость: вся логика в deploy.sh
exec "$(cd -- "$(dirname -- "${0:A}")" && pwd)/deploy.sh" "$@"
