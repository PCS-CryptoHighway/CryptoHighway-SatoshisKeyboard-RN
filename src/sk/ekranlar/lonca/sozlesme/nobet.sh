#!/usr/bin/env bash
# sk_lonca_sozlesme — iOS Localizable/KimlikRenkleri/Color/asset + Server clash/orders
# ↔ RN `src/sk/ekranlar/lonca/{dil,sozlesme}/*.json` (A-20). Alan listelerinin RN
# tipleriyle eşliğini jest ölçer (`__tests__/sozlesme.test.ts`); bu nöbet JSON'un
# KAYNAĞINDAN kaymadığını ölçer.
# Kaynak: iOS `--ios` → `SK_IOS_KOK` → yoksa ⚪ (RN 357); Server varsayılanı ../Server (hangi dalda oldukları
# önemli: üretim `origin/sk`ten yapıldı — `--ios/--server` ile arşiv verilebilir).
# Çıkış (tools/nobet/ortak.py ile aynı): 0 🟢 · 1 🔴 · 2 ⚪ (IOS/Server klasörü yok).
cd "$(git rev-parse --show-toplevel)" || exit 1
node src/sk/ekranlar/lonca/sozlesme/cikar.mjs --dogrula "$@"
kod=$?
case "$kod" in
  0) echo "🟢 sk_lonca_sozlesme: iOS + Server ↔ JSON birebir" ;;
  2) echo "⚪ sk_lonca_sozlesme: kaynak klasörü yok — ölçülemedi (yeşil değil)" ;;
  *) echo "🔴 sk_lonca_sozlesme: ayrıştı — cikar.mjs'i koş, farkı oku, tipleri/metni eşitle"; kod=1 ;;
esac
exit "$kod"
