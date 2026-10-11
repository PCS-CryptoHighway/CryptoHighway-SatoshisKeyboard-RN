#!/usr/bin/env python3
"""iOS tablosu okuyan her RN dosyası çoğul tabloyu da okur (RN Blok 164a ← iOS Blok 156).

Ölçüm (Blok 164): iOS 156 sayı + çoğul ad taşıyan 57 şablonu `<tablo>.strings`ten
`<tablo>.stringsdict`e taşıdı. RN'de iOS `Localization/*.lproj/*.strings` okuyan 32 dosya
(üreteç · test · nöbet) yalnız `.strings`i okuyordu: taşınan anahtar "tabloda yok" sayılıyor,
üreteç onu tablodan düşürüyor, nöbet yanlış 🔴 veriyordu. Açılım tek kural, iki dilde:
  JS     `tools/jest/cogulMetin.js` › `cogulMetinleri(metin, { haric })`
  Python `tools/nobet/ortak.py`    › `cogul_metinleri(metin, haric=())`
  (iOS `tools/ortak/cogul_metin.py` ile aynı: jeton `%2$#@c@` → `other`, indissiz `%d` → `%2$d`;
   JS = Python = iOS jest'te `tools/jest/__tests__/cogulMetin.test.ts`)

Yasalar (yorumlar atlanır; `src/` · `tools/` · `__tests__/`, `.js/.mjs/.ts/.tsx/.py/.sh`):
  C1 ÇAĞRI — iOS `.strings` tablosu okuyan her dosya çoğul tabloyu ya AÇAR (`cogulMetinleri(` /
     `cogul_metinleri(`) ya da — yalnız TEST dosyası — açan araca TAŞIR (`writeFileSync(…cogulYolu(…)…)`:
     çoğul tabloyu geçici klasöre YAZAN test); yalnız `import` ya da yol kurmak üretece/nöbete yetmez
  C2 KAYNAK — açan dosya `.stringsdict` yolunu kurar (`cogulYolu(` / `cogul_yolu(` ya da
     `.stringsdict` yazımı): yardımcıya boş metin verip "çağırdım" denemez
  C3 YARDIMCI — iki yardımcı var, ikisi de `other` biçimini ve indis taşıyan jetonu açar; Python
     yardımcısı örnek girişte varsayılan `other`, `kategori="one"` ile `one` açar (RN Blok 179)
  C4 VAKUM — ≥ 30 okuyucu bulunur
  C5 YOL GERÇEK — Python'da `.stringsdict` yolu çift süslü f-string içinde kurulmaz
     (`f"{{IOS_REF}}:{{cogul_yolu(yol)}}"` düz metin üretir; `git show` hiçbir şey okumaz, çoğul
     açılımı sessizce {} döner — RN Blok 164b ölçtü: `gunluk_donus` · `cekmece_kapi`)
"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, bitir  # noqa: E402
from kardes_ref import yorumsuz, dosyalar  # noqa: E402

AD = "cogul_okuyucu"
YARDIMCI_JS = "tools/jest/cogulMetin.js"
YARDIMCI_PY = "tools/nobet/ortak.py"
# Yardımcının kendi testi tablo yolunu örnek olarak yazar (okuyucu değil).
YARDIMCI_TEST = "tools/jest/__tests__/cogulMetin.test.ts"
# iOS tablo yolu: `….lproj/<Tablo>.strings` ya da tablo adı literali (`'SKPaket.strings'`); `.stringsdict` değil.
TABLO = re.compile(r"""\.lproj/[^'"`\n]*\.strings(?!dict)|['"`][A-Za-z]+\.strings['"`]""")
CAGRI = re.compile(r"\bcogulMetinleri\(|\bcogul_metinleri\(")
SOZLUK = re.compile(r"\bcogulYolu\(|\bcogul_yolu\(|\.stringsdict\b")
# "Taşır" = çoğul tabloyu kopyaya YAZAR (yolu kurmak yetmez; mutasyon M8).
TASI = re.compile(r"\b(?:writeFileSync|copyFileSync)\([^\n]*\bcogulYolu\(")
# f-string içinde `{{…cogul_yolu(` = süslü parantez kaçışı; yol hiç hesaplanmaz (C5).
CIFT_SUSLU = re.compile(r"""\bf(?:r)?(["'])[^\n]*?\{\{[^\n]*?\bcogul_yolu\([^\n]*?\1""")


def main():
    k = []
    okuyucu = []
    for yol in sorted(dosyalar()):
        if yol in (YARDIMCI_JS, YARDIMCI_PY, YARDIMCI_TEST) or yol == os.path.relpath(os.path.abspath(__file__), KOK):
            continue
        kod = yorumsuz(open(os.path.join(KOK, yol), encoding="utf-8").read(), yol)
        m = TABLO.search(kod)
        if not m:
            continue
        okuyucu.append(yol)
        satir = kod[:m.start()].count("\n") + 1
        test = "__tests__/" in yol or ".test." in yol
        acar, tasir = CAGRI.search(kod), test and TASI.search(kod)
        if not acar and not tasir:
            k.append(f"C1 {yol}:{satir} iOS `.strings` okuyor ama çoğul tabloyu açmıyor (`cogulMetinleri` / `cogul_metinleri` çağır)")
        elif acar and not SOZLUK.search(kod):
            k.append(f"C2 {yol}:{satir} yardımcıyı çağırıyor ama `.stringsdict` okumuyor (`cogulYolu` / `cogul_yolu`)")
        if yol.endswith(".py"):
            for c in CIFT_SUSLU.finditer(kod):
                k.append(f"C5 {yol}:{kod[:c.start()].count(chr(10)) + 1} `.stringsdict` yolu çift süslü f-string içinde (düz metin; çoğul hiç okunmaz)")
    yollar = {YARDIMCI_JS: "cogulMetinleri", YARDIMCI_PY: "cogul_metinleri"}
    for yol, ad in yollar.items():
        tam = os.path.join(KOK, yol)
        kod = yorumsuz(open(tam, encoding="utf-8").read(), yol) if os.path.exists(tam) else ""
        if not re.search(rf"(?:def|function|const)\s+{ad}\b", kod):
            k.append(f"C3 {yol} `{ad}` tanımı yok")
            continue
        if not re.search(r"""['"]other['"]|\.other\b""", kod):
            k.append(f"C3 {yol} `{ad}` `other` biçimini açmıyor")
        if "#@" not in kod:
            k.append(f"C3 {yol} `{ad}` değişken jetonunu (`%N$#@ad@`) tanımıyor")
    # C3 davranış (RN Blok 179: yardımcı `kategori` alır; metin araması `other`ın varsayılan olduğunu
    # kanıtlamaz): Python yardımcısı örnek girişte varsayılan `other`, istenince `one` açar.
    try:
        from ortak import cogul_metinleri as _cm
        ornek = ('<?xml version="1.0" encoding="UTF-8"?><plist version="1.0"><dict><key>a</key><dict>'
                 '<key>NSStringLocalizedFormatKey</key><string>%1$d of %2$#@c@</string><key>c</key><dict>'
                 '<key>NSStringFormatSpecTypeKey</key><string>NSStringPluralRuleType</string>'
                 '<key>one</key><string>%d chain</string><key>other</key><string>%d chains</string></dict></dict></dict></plist>')
        if _cm(ornek) != {"a": "%1$d of %2$d chains"}:
            k.append(f"C3 {YARDIMCI_PY} `cogul_metinleri` varsayılanı `other` değil ({_cm(ornek)})")
        if _cm(ornek, kategori="one") != {"a": "%1$d of %2$d chain"}:
            k.append(f"C3 {YARDIMCI_PY} `cogul_metinleri(kategori='one')` `one` açmıyor")
    except Exception as e:  # noqa: BLE001
        k.append(f"C3 {YARDIMCI_PY} örnek açılım koşmadı: {e}")
    if len(okuyucu) < 30:
        k.append(f"C4 VAKUM iOS `.strings` okuyucusu {len(okuyucu)} (≥ 30)")
    if k:
        for x in k:
            print(f"  · {x}")
        bitir(KIRMIZI, f"{AD}: {len(k)} ihlal · {len(okuyucu)} okuyucu")
    bitir(YESIL, f"{AD}: {len(okuyucu)} iOS tablo okuyucusunun hepsi `.stringsdict` çoğullarını da açıyor (JS + Python yardımcı)")


if __name__ == "__main__":
    main()
