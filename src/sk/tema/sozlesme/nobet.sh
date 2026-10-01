#!/usr/bin/env bash
# sk_tema_sozlesme — iOS SKTema/TemaYonetici/RDL*/Color + Server site.shell.ts ↔ RN
# `src/sk/tema/sozlesme/*.json` (A-7). Değerlerin RN token'larıyla eşliğini jest
# ölçer (`src/sk/tema/__tests__`); bu nöbet JSON'un KAYNAĞINDAN kaymadığını ölçer.
# Çıkış (tools/nobet/ortak.py ile aynı): 0 🟢 · 1 🔴 · 2 ⚪ (IOS/Server klasörü yok).
cd "$(git rev-parse --show-toplevel)" || exit 1
node src/sk/tema/sozlesme/uret.mjs --dogrula
kod=$?
case "$kod" in
  0) echo "🟢 sk_tema_sozlesme: iOS ↔ JSON birebir" ;;
  2) echo "⚪ sk_tema_sozlesme: kaynak klasörü yok — ölçülemedi (yeşil değil)" ;;
  *) echo "🔴 sk_tema_sozlesme: ayrıştı — uret.mjs'i koş, farkı oku, tokens.ts'i iOS'a eşitle"; kod=1 ;;
esac
exit "$kod"
