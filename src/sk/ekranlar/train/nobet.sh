#!/usr/bin/env bash
# sk_train — Blok 519 (SK TRAIN kökü + liste + oynatıcı + P02) nöbeti.
#   1. dil tablosu iOS `origin/sk` Localizable ile birebir (`dil/cikar.mjs --dogrula`)
#      sayımlar Server ile birebir (`sozlesme/uret.mjs --dogrula`, RN X66)
#      grafik birleştirme + son görülen iOS 578 tablosu ve kaynağıyla birebir (`grafik/ios578.mjs`, X152)
#   2. doktrin taraması (kaynak, testler hariç):
#      · hesap yok — kalıp/karne dosyalarında `* 100` · `/ 100` · `Math.round(` para işlemi yok
#        (birim çevirisi yalnız `para/sanalDolar`; karne puanı yuvarlaması kökte, sayaçta)
#      · tema yalnız rdl()/rol — hex / rgb literali yok
#      · satış yolu yok — /purchases · /store-offers · /subscriptions · iap çağrısı yok
#      · sunucu message'ı ekrana girmez — `.message` okunmaz
#      · `/sk/train` dizesinin TEK evi servis.ts (iOS `sk_train_guard` T6)
# Çıkış (tools/nobet/ortak.py ile aynı): 0 🟢 · 1 🔴 · 2 ⚪.
cd "$(git rev-parse --show-toplevel)" || exit 1
D=src/sk/ekranlar/train
K=tools/jest/kardesRef.js
IOS=$(node "$K" IOS kok); IOS_REF=$(node "$K" IOS ref)
kirmizi=0; olculemedi=0

node "$D/dil/cikar.mjs" --ios-repo "$IOS" --ref "$IOS_REF" --dogrula
case $? in 0) ;; 2) olculemedi=1 ;; *) kirmizi=1 ;; esac

# RN X66: kalıp + ders/oyuncu/tur/sefer sayımları Server'dan üretilir, elle yazılmaz.
node "$D/sozlesme/uret.mjs" --dogrula
case $? in 0) ;; 2) olculemedi=1 ;; *) kirmizi=1 ;; esac

# X152: Train grafiği `gecmisBirlestir` + `sonGorulen` iOS 578'e çivili (iOS tabloları RN'de koşulur + iOS kaynağı).
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON "$D/grafik/ios578.mjs" --ios-repo "$IOS" --ref "$IOS_REF"
case $? in 0) ;; 2) olculemedi=1 ;; *) kirmizi=1 ;; esac

KAYNAK=$(git ls-files -co --exclude-standard -- "$D/*.ts" "$D/*.tsx" | grep -v -e '/__tests__/')
say() { [ -z "$KAYNAK" ] && return; grep -nE "$1" $KAYNAK | grep -vE '^\S+:[0-9]+:\s*(\*|//)' ; }

if out=$(say "#[0-9a-fA-F]{3,8}\\b|rgba?\\(") && [ -n "$out" ]; then
  echo "🔴 tema literali: renk rdl()'den gelmeli"; echo "$out" | cut -d: -f1,2; kirmizi=1
fi
if out=$(say "/purchases|/store-offers|/subscriptions|iap") && [ -n "$out" ]; then
  echo "🔴 satış yolu: Train'de ödeme ucu olamaz"; echo "$out" | cut -d: -f1,2; kirmizi=1
fi
if out=$(say "\\.message\\b") && [ -n "$out" ]; then
  echo "🔴 sunucu message'ı ekrana girmez (K-3): metin yalnız katalogdan"; echo "$out" | cut -d: -f1,2; kirmizi=1
fi
if out=$(say "/sk/train" | grep -v "^$D/servis.ts:") && [ -n "$out" ]; then
  echo "🔴 '/sk/train' yalnız servis.ts'te yaşar"; echo "$out" | cut -d: -f1,2; kirmizi=1
fi
# X199 (iOS `temizle`): Train grafiğine yalnız TABAN sembol — `kisaAd(…)` / `kisaSembol(…)` · `k.taban` · dosyada tanımı bunlardan
# geçen ad (`const X = …kisaAd(…)…` ya da gövdesi `kisaAd` uygulayan aynı dosyadaki işlevin çağrısı).
# Ham «BTCUSDT» Server `/market/klines` enum'unda (ILAN_EDILEN_COINLER) 400 verir.
if out=$(perl -0777 -ne '
  my $f = $_;
  my $taban = sub { my $x = shift; return $x =~ /(?:kisaAd|kisaSembol)\(/ };
  while ($f =~ /<TrainGrafigi\b(.*?)\/>/sg) {
    my ($i) = $1 =~ /\bsembol=\{([^}]*)\}/; $i //= ""; $i =~ s/^\s+|\s+$//g;
    next if $i =~ /^(?:\w+\.)?(?:kisaAd|kisaSembol)\(/ || $i eq "k.taban";
    if ($i =~ /^\w+$/ && $f =~ /const \Q$i\E = ([^\n]*)/) {
      my $rhs = $1;
      next if $taban->($rhs);
      if ($rhs =~ /^(\w+)\(/) { my $fn = $1; next if $f =~ /const \Q$fn\E = ([\s\S]*?)\n\};/ && $taban->($1); }
    }
    print "$ARGV: sembol={$i}\n";
  }' $KAYNAK) && [ -n "$out" ]; then
  echo "🔴 X199 grafik ham sembol alıyor (taban olmalı: kisaAd)"; echo "$out"; kirmizi=1
fi
# R-C/R-D/R-F: defter · karne · parçalar da taranır; tek adlı istisna `oranYuzdesi` (fonlama ORANI → yüzde birimi, para değil).
HESAP=$(git ls-files -co --exclude-standard -- "$D/kalip/*.tsx" "$D/bilesen.tsx" "$D/DersOynatici.tsx" "$D/defter/*.ts" "$D/defter/*.tsx" "$D/karne/*.ts" "$D/karne/*.tsx" "$D/parcalar/*.ts" "$D/parcalar/*.tsx")
if [ -n "$HESAP" ] && out=$(grep -nE '\* ?100\b|/ ?100\b|P1x ?[-+*/] ?[a-zA-Z0-9]' $HESAP | grep -vE '^\S+:[0-9]+:\s*(\*|//)' | grep -v 'const oranYuzdesi = (oran: number): number => oran \* 100;') && [ -n "$out" ]; then
  echo "🔴 hesap yok: para işlemi istemcide"; echo "$out" | cut -d: -f1,2; kirmizi=1
fi

if [ $kirmizi -ne 0 ]; then echo "🔴 sk_train"; exit 1; fi
if [ $olculemedi -ne 0 ]; then echo "⚪ sk_train: iOS okunamadı — ölçülemedi (yeşil değil)"; exit 2; fi
echo "🟢 sk_train: dil iOS'la birebir · sayımlar Server'la birebir · literal renk 0 · satış ucu 0 · message 0 · /sk/train tek evde · grafik taban sembol · istemci para hesabı 0"
exit 0
