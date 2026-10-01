#!/usr/bin/env bash
# sk_sezon_sozlesme — A-19 dilimi: dil tablosu iOS `origin/sk` Localizable.strings
# ile birebir mi; RN tipleri ↔ Server/iOS alan kümeleri + yollar + rota kaydı
# jest'te (`__tests__/sozlesme.test.ts`). Bu nöbet kaynaktan kaymayı ölçer.
# Çıkış (tools/nobet/ortak.py ile aynı): 0 🟢 · 1 🔴 · 2 ⚪ (IOS klasörü yok).
# Kayıt: `tools/nobetler.sh` listesine birleşimde eklenir (A-7 deseni).
cd "$(git rev-parse --show-toplevel)" || exit 1
node src/sk/ekranlar/sezon/dil/cikar.mjs --dogrula
kod=$?
case "$kod" in
  0) echo "🟢 sk_sezon_sozlesme: dil tablosu iOS ↔ JSON birebir" ;;
  2) echo "⚪ sk_sezon_sozlesme: iOS kaynağı yok — ölçülemedi (yeşil değil)" ;;
  *) echo "🔴 sk_sezon_sozlesme: ayrıştı — cikar.mjs'i koş, farkı oku"; kod=1 ;;
esac
exit "$kod"
