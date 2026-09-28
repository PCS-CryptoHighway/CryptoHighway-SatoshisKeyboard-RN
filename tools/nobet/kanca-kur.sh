#!/usr/bin/env bash
# pre-push kancasını kurar: <git-common-dir>/hooks/pre-push → tools/nobet/pre-push
# ⚠ Kancalar TÜM worktree'lerde ortaktır (RN-rest, RN-ws, … hepsi). Bu yüzden
# yalnız A-0 `sk`ye birleştikten ve açık worktree'ler `sk`yi aldıktan sonra
# kurulur; yoksa nöbet betiği olmayan dallar VAKUM'a düşer. Karar: orkestra.
set -euo pipefail
KOK="$(git rev-parse --show-toplevel)"
ORTAK="$(git rev-parse --git-common-dir)"
mkdir -p "$ORTAK/hooks"
ln -sf "$KOK/tools/nobet/pre-push" "$ORTAK/hooks/pre-push"
echo "kuruldu: $ORTAK/hooks/pre-push → $KOK/tools/nobet/pre-push"
