#!/usr/bin/env bash
# sk_sosyal_sozlesme — iOS `origin/sk` (Localizable + renk + kod tablosu) ve
# Server `origin/sk` (features/chat + wssOnline) ↔ RN `src/sk/ekranlar/sosyal/`
# `dil/*.json` + `sozlesme/*.json` (A-14). Ekranların bu JSON'larla eşliğini
# jest ölçer (`__tests__/sk-sosyal`); bu nöbet JSON'un KAYNAĞINDAN kaymadığını.
# Çıkış (tools/nobet/ortak.py ile aynı): 0 🟢 · 1 🔴 · 2 ⚪ (IOS/Server deposu yok).
cd "$(git rev-parse --show-toplevel)" || exit 1
node src/sk/ekranlar/sosyal/sozlesme/uret.js --dogrula
kod=$?
case "$kod" in
  0) echo "🟢 sk_sosyal_sozlesme: iOS + Server ↔ JSON birebir" ;;
  2) echo "⚪ sk_sosyal_sozlesme: kaynak deposu yok — ölçülemedi (yeşil değil)" ;;
  *) echo "🔴 sk_sosyal_sozlesme: ayrıştı — uret.js'i koş, farkı oku, ekranı/haritayı kaynağa eşitle"; kod=1 ;;
esac
exit "$kod"
