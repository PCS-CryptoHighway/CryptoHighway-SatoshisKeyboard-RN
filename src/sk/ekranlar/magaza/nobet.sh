#!/usr/bin/env bash
# Mağaza nöbeti (A-16): dil tablosu ↔ iOS · Server aynası ↔ Server.
# Ortak çıkış kodları (tools/nobet/ortak.py): 0 🟢 · 1 🔴 · 2 ⚪ ölçülemedi.
# Kaynaklar SALT OKUNUR. Varsayılan kardeş klasörler `../IOS` ve `../Server`
# (ağaçları hangi SHA'daysa ona karşı); paralel dal için:
#   SK_IOS_KOK=<iOS kökü> SK_SUNUCU_KOK=<Server kökü> src/sk/ekranlar/magaza/nobet.sh
cd "$(git rev-parse --show-toplevel)" || exit 2
IOS="${SK_IOS_KOK:-../IOS}"
SUNUCU="${SK_SUNUCU_KOK:-../Server}"
KOD=0
node src/sk/ekranlar/magaza/dil/cikar.mjs --ios "$IOS" --dogrula; D=$?
node src/sk/ekranlar/magaza/sunucu-aynasi/uret.mjs --server "$SUNUCU" --dogrula; S=$?
for k in $D $S; do
  if [ "$k" -eq 1 ]; then KOD=1; elif [ "$k" -eq 2 ] && [ "$KOD" -eq 0 ]; then KOD=2; fi
done
case $KOD in
  0) echo "🟢 sk_magaza_sozlesme: dil ↔ iOS · ayna ↔ Server birebir" ;;
  1) echo "🔴 sk_magaza_sozlesme: fark var (yukarıda)" ;;
  2) echo "⚪ sk_magaza_sozlesme: kaynak yok — ölçülemedi" ;;
esac
exit $KOD
