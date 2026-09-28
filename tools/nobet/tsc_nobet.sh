#!/usr/bin/env bash
# TypeScript: `tsc --noEmit` 0 hata. Ortak çıkış kodları: tools/nobet/ortak.py
cd "$(git rev-parse --show-toplevel)" || exit 2
[ -x node_modules/.bin/tsc ] || { echo "⚪ tsc: node_modules/.bin/tsc yok (yarn install)"; exit 2; }
CIKTI="$(node_modules/.bin/tsc --noEmit 2>&1)"; KOD=$?
SAYI="$(printf '%s\n' "$CIKTI" | grep -c 'error TS')"
if [ "$KOD" -eq 0 ]; then echo "🟢 tsc: 0 hata"; exit 0; fi
printf '%s\n' "$CIKTI" | grep 'error TS' | head -20 | sed 's/^/   /'
echo "🔴 tsc: $SAYI hata"; exit 1
