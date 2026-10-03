#!/usr/bin/env bash
# sk_paket_sozlesme — iOS `Localizable.strings` › sk.paket.* + `SKPaket.strings` (KARAR 55) ↔ `src/sk/paket/dil/*.json` (A-24).
# Uçların, gövde alanlarının, bayrak kapısının ve oran yasalarının (iOS
# `sk_paket_oran_guard` O1–O3) ölçümü jest'tedir (`src/sk/paket/__tests__`);
# bu nöbet dil tablosunun KAYNAĞINDAN kaymadığını ölçer.
# Çıkış (tools/nobet/ortak.py ile aynı): 0 🟢 · 1 🔴 · 2 ⚪ (iOS deposu yok).
cd "$(git rev-parse --show-toplevel)" || exit 1
node src/sk/paket/araclar/ayna.mjs --dogrula
kod=$?
case "$kod" in
  0) echo "🟢 sk_paket_sozlesme: iOS ↔ dil tablosu birebir" ;;
  2) echo "⚪ sk_paket_sozlesme: iOS kaynağı yok — ölçülemedi (yeşil değil)" ;;
  *) echo "🔴 sk_paket_sozlesme: ayrıştı — ayna.mjs'i koş, farkı oku"; kod=1 ;;
esac
exit "$kod"
