#!/usr/bin/env bash
# sk_sefer — A-22 dilimi (SEFER + HUNT) nöbeti.
#   1. dil tablosu iOS `origin/sk` Sefer/Hunt.strings ile birebir (`dil/cikar.mjs --dogrula`)
#   2. sözleşme kaynakları OKUNABİLİR mi (Server + iOS `origin/sk`); okunamıyorsa
#      jest'in sözleşme bloğu ATLANIR — bu nöbet onu ⚪ yazar, yeşil saymaz
#   3. doktrin taraması (kaynak, testler hariç):
#      · geri sayım yok — setInterval / setTimeout / requestAnimationFrame yok
#      · altın yalnız mühürde — `brandGold` yalnız bilesen.tsx (Muhur*) içinde, 2 yer
#      · tema yalnız useTema() — hex / rgb literali yok
#      · satış yolu yok — /purchases · /store-offers · /subscriptions · iap çağrısı yok
# Çıkış (tools/nobet/ortak.py ile aynı): 0 🟢 · 1 🔴 · 2 ⚪.
# Orkestra kaydı (sahiplik dışı): tools/nobetler.sh NOBETLER += "src/sk/ekranlar/sefer/nobet.sh"
cd "$(git rev-parse --show-toplevel)" || exit 1
D=src/sk/ekranlar/sefer
# Kök + ref filo env'inden — tek kural `tools/jest/kardesRef.js` (Blok 162).
K=tools/jest/kardesRef.js
SERVER=$(node "$K" Server kok); SERVER_REF=$(node "$K" Server ref)
IOS=$(node "$K" IOS kok);       IOS_REF=$(node "$K" IOS ref)
kirmizi=0; olculemedi=0

node "$D/dil/cikar.mjs" --ios-repo "$IOS" --ref "$IOS_REF" --dogrula
case $? in 0) ;; 2) olculemedi=1 ;; *) kirmizi=1 ;; esac

git -C "$SERVER" rev-parse --verify -q "$SERVER_REF" >/dev/null 2>&1 \
  || { echo "⚪ Server $SERVER @ $SERVER_REF okunamadı — sözleşme ölçülemedi"; olculemedi=1; }
git -C "$IOS" rev-parse --verify -q "$IOS_REF" >/dev/null 2>&1 \
  || { echo "⚪ iOS $IOS @ $IOS_REF okunamadı — sözleşme ölçülemedi"; olculemedi=1; }

KAYNAK=$(git ls-files -co --exclude-standard -- "$D/*.ts" "$D/*.tsx" | grep -v -e '/__tests__/' -e '/__ornek__/')

say() { [ -z "$KAYNAK" ] && { echo 0; return; }; grep -nE "$1" $KAYNAK | grep -vE '^\S+:[0-9]+:\s*(\*|//)' ; }

if out=$(say 'setInterval|setTimeout|requestAnimationFrame') && [ -n "$out" ]; then
  echo "🔴 geri sayım yasağı: zamanlayıcı bulundu"; echo "$out" | cut -d: -f1,2; kirmizi=1
fi
altin=$(say 'brandGold' | cut -d: -f1 | sort | uniq -c | awk '{print $2":"$1}')
if [ "$altin" != "$D/bilesen.tsx:2" ]; then
  echo "🔴 altın yasası: brandGold yalnız bilesen.tsx Muhur* (2 yer) olmalı — bulunan: ${altin:-yok}"; kirmizi=1
fi
if out=$(say "#[0-9a-fA-F]{3,8}\\b|rgba?\\(") && [ -n "$out" ]; then
  echo "🔴 tema literali: renk useTema()'den gelmeli"; echo "$out" | cut -d: -f1,2; kirmizi=1
fi
if out=$(say "/purchases|/store-offers|/subscriptions|iap" ) && [ -n "$out" ]; then
  echo "🔴 satış yolu: Sefer/Hunt'ta ödeme ucu olamaz"; echo "$out" | cut -d: -f1,2; kirmizi=1
fi

if [ $kirmizi -ne 0 ]; then echo "🔴 sk_sefer"; exit 1; fi
if [ $olculemedi -ne 0 ]; then echo "⚪ sk_sefer: kaynak eksik — ölçülemedi (yeşil değil)"; exit 2; fi
echo "🟢 sk_sefer: dil iOS'la birebir · Server/iOS okunur · zamanlayıcı 0 · altın yalnız mühürde · literal renk 0 · satış ucu 0"
exit 0
