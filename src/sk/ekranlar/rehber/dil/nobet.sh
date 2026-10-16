#!/usr/bin/env bash
# sk_rehber_dil — iOS ekran dosyaları + Localizable ↔ RN `src/sk/ekranlar/rehber/dil/*.json` (A-23).
# İçerik tablosunun bu JSON'la birebirliğini jest ölçer (`__tests__/sk-rehber/icerik.test.ts`);
# bu nöbet JSON'un KAYNAĞINDAN (iOS) kaymadığını ölçer. Kök `--ios <kök>` → `SK_IOS_KOK` → yoksa ⚪ (RN 357, `tools/iosKok.mjs`).
# Çıkış (tools/nobet/ortak.py ile aynı): 0 🟢 · 1 🔴 · 2 ⚪ (IOS klasörü yok).
cd "$(git rev-parse --show-toplevel)" || exit 1
node src/sk/ekranlar/rehber/dil/uret.mjs --dogrula "$@"
kod=$?
case "$kod" in
  0) echo "🟢 sk_rehber_dil: iOS ↔ JSON birebir" ;;
  2) echo "⚪ sk_rehber_dil: iOS klasörü yok — ölçülemedi (yeşil değil)" ;;
  *) echo "🔴 sk_rehber_dil: ayrıştı — uret.mjs'i koş, farkı oku, icerik.ts'i iOS'a eşitle"; kod=1 ;;
esac
exit "$kod"
