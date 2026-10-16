#!/usr/bin/env bash
# sk_ayarlar — A-15 ayarlar + istatistik dilimi.
#   1. dil: `dil/{en,tr}.json` iOS `Localizable.strings`ten kaymadı (`uret.mjs --dogrula`).
#   2. sözleşme + davranış: dilimin jest'i (REST yolları ↔ Server rota tablosu ve
#      canlı Server kaynağı, Server şemaları, iOS ön ayar/konu/başlık eşliği, ekranlar).
# Çıkış (tools/nobet/ortak.py ile aynı): 0 🟢 · 1 🔴 · 2 ⚪ (IOS/Server klasörü yok).
# iOS kökü (RN 357, `tools/iosKok.mjs` ile aynı ad): `SK_IOS_KOK`; `SK_IOS_DIR` yalnız geriye uyum takma adı.
# İkisi de yoksa ⚪ (sessiz kardeş klasör varsayılanı yok).
# Canlı Server/iOS adımı jest'te kaynak yoksa ATLANIR; o hâlde bu nöbet ⚪ verir, yeşil değil.
cd "$(git rev-parse --show-toplevel)" || exit 1
KOK="$(pwd)"
IOS="${SK_IOS_KOK:-${SK_IOS_DIR:-}}"
if [ -z "$IOS" ]; then
  echo "⚪ sk_ayarlar: iOS kökü verilmedi — SK_IOS_KOK ver (ölçülemedi, yeşil değil)"
  exit 2
fi
SERVER="${SK_SERVER_DIR:-$KOK/../Server}"

node src/sk/ekranlar/ayarlar/dil/uret.mjs --dogrula --ios "$IOS"
dil=$?
cikti="$(npx jest src/sk/ekranlar/ayarlar --silent 2>&1)"
jest=$?
printf '%s\n' "$cikti" | tail -5

if [ "$dil" -eq 1 ] || [ "$jest" -ne 0 ]; then
  echo "🔴 sk_ayarlar: dil=$dil jest=$jest — farkı oku; iOS/Server değiştiyse üreticiyi koş, sözleşmeyi güncelle"
  exit 1
fi
if [ "$dil" -eq 2 ] || [ ! -f "$SERVER/src/app.ts" ] || [ ! -d "$IOS/CryptoHighway" ]; then
  echo "⚪ sk_ayarlar: iOS ya da Server kaynağı yok — canlı sözleşme ölçülemedi (yeşil değil)"
  exit 2
fi
echo "🟢 sk_ayarlar: dil iOS ile birebir · REST yolları canlı Server'da · davranış testleri yeşil"
exit 0
