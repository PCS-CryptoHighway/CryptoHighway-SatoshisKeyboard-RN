#!/usr/bin/env python3
"""KARAR 91 (TR/EN onay okuması 4 §H, Blok 214): kesme işareti iki dilde de TEK karakter, düz ' (U+0027).

RN metin tablolarında (`src/**/{en,tr}.json` · `*.icerik.json` · `*.icerik.tr.json`) harf’harf
kıvrık kesme 0. Tırnak “ ” ve tire bu kuralın dışında (yalnız iki harf arasındaki ’ sayılır).

İstisnalar dar ve kendiliğinden kapanır:
  [K] kaynak-aynası — satır iOS tablosunun bayt bayt aynası (o dilimin sözleşme nöbeti ölçer) ve
      kaynakta ’ hâlâ duruyor (Server 216 `gun-defteri.icerik.ts` + `sefer.icerik.ts` düzeltir, iOS
      aynalar). iOS değeri düzelince istisna KIRMIZI olur → RN aynasını yeniden üret, satırı sil.
  [H] hukuki metin — Reader'ın (CLAUDE.md "hukuki metin"); değer bayt bayt kayıtlı, her değişiklik KIRMIZI.
iOS kökü `SK_IOS_KOK|SK_IOS_DIR|../IOS` çalışma ağacı (öteki aynaların okuduğu yer); yoksa ⚪.
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, cogul_metinleri, cogul_yolu, izlenen_dosyalar  # noqa: E402

AD = "kesme_tek"
KIVRIK = re.compile(r"\w’\w")
IOS_KOK = os.environ.get("SK_IOS_KOK") or os.environ.get("SK_IOS_DIR") or os.path.join(os.path.dirname(KOK), "IOS")
IOS_DIL = os.path.join(IOS_KOK, "CryptoHighway", "Localization")

# (RN dosyası, anahtar yolu, tür, [K] iOS tablosu | [H] kayıtlı değer)
ISTISNA = [
    ("src/sk/ekranlar/defterler/dil/en.json", "dayLedger.clock.season", "K", "en.lproj/DayLedger.strings"),
    ("src/sk/ekranlar/defterler/dil/en.json", "dayLedger.day.closed", "K", "en.lproj/DayLedger.strings"),
    ("src/sk/ekranlar/defterler/dil/tr.json", "dayLedger.clock.day", "K", "tr.lproj/DayLedger.strings"),
    ("src/sk/ekranlar/defterler/dil/tr.json", "dayLedger.clock.week", "K", "tr.lproj/DayLedger.strings"),
    ("src/sk/ekranlar/defterler/dil/tr.json", "dayLedger.day.capFull.hxp", "K", "tr.lproj/DayLedger.strings"),
    ("src/sk/ekranlar/sefer/dil/tr.json", "sefer.empty", "K", "tr.lproj/Sefer.strings"),
    # [H] değer BAYT BAYT kayıtlı: hukuki metnin herhangi bir değişikliği (kısmi düzeltme dahil) Reader'a döner
    ("src/localization/locales/tr.json", "registration.final.footer", "H",
     "Başla tuşuna basarak; CryptoHighway’in <bold>Kullanım Koşulları</bold> ve <bold>Gizlilik Sözleşmesi’ni</bold> kabul etmiş sayılırsınız."),
]


def yapraklar(dugum, yol=""):
    if isinstance(dugum, dict):
        for k, v in dugum.items():
            yield from yapraklar(v, f"{yol}.{k}" if yol else k)
    elif isinstance(dugum, list):
        for i, v in enumerate(dugum):
            yield from yapraklar(v, f"{yol}[{i}]")
    elif isinstance(dugum, str):
        yield yol, dugum


def ios_deger(tablo, anahtar):
    yol = os.path.join(IOS_DIL, tablo)
    if not os.path.isfile(yol):
        bitir(OLCULEMEDI, f"{AD}: iOS {tablo} yok ({IOS_KOK}) — istisna kaynağı ölçülemedi")
    with open(yol, encoding="utf-8") as f:
        m = re.search(rf'^"{re.escape(anahtar)}"\s*=\s*"((?:[^"\\]|\\.)*)";', f.read(), re.M)
    if m:
        return m.group(1)
    # iOS 156: anahtar `.stringsdict`e taşınmış olabilir (`other` açılımı) — taşınan anahtar "yok" sayılmaz
    sozluk = cogul_yolu(yol)
    return cogul_metinleri(open(sozluk, "rb").read() if os.path.isfile(sozluk) else b"").get(anahtar)


def tablo_mu(yol):
    ad = os.path.basename(yol)
    return ad in ("en.json", "tr.json") or ad.endswith((".icerik.json", ".icerik.tr.json"))


istisna = {(d, a): (t, k) for d, a, t, k in ISTISNA}
kirmizi, kullanilan, sayi = [], set(), 0
for yol in izlenen_dosyalar("src"):
    if not tablo_mu(yol):
        continue
    with open(os.path.join(KOK, yol), encoding="utf-8") as f:
        veri = json.load(f)
    sayi += 1
    for anahtar, deger in yapraklar(veri):
        if not KIVRIK.search(deger):
            continue
        if (yol, anahtar) in istisna:
            kullanilan.add((yol, anahtar))
            tur, kaynak = istisna[(yol, anahtar)]
            if tur == "H" and deger != kaynak:
                kirmizi.append(f"{yol}: {anahtar} hukuki metin kayıttan farklı — Reader onayı, ISTISNA'yı güncelle ya da sil")
            continue
        kirmizi.append(f"{yol}: {anahtar} kıvrık kesme (KARAR 91 → ')")

for (yol, anahtar), (tur, kaynak) in istisna.items():
    if (yol, anahtar) not in kullanilan:
        kirmizi.append(f"{yol}: {anahtar} istisnası kapandı (değer artık düz ya da yok) — ISTISNA satırını sil")
    elif tur == "K":
        d = ios_deger(kaynak, anahtar)
        if d is None or not KIVRIK.search(d):
            kirmizi.append(f"{yol}: {anahtar} iOS {kaynak} düz ' oldu — RN aynasını yeniden üret, ISTISNA satırını sil")

if kirmizi:
    for k in kirmizi:
        print(f"   {k}")
    bitir(KIRMIZI, f"{AD}: {len(kirmizi)} ihlal")
bitir(YESIL, f"{AD}: {sayi} tabloda kıvrık kesme 0 (KARAR 91) · açık istisna {len(istisna)} "
              f"(kaynak-aynası {sum(1 for t, _ in istisna.values() if t == 'K')} · hukuki {sum(1 for t, _ in istisna.values() if t == 'H')})")
