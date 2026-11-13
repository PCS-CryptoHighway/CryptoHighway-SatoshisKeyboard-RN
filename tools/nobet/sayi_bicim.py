#!/usr/bin/env python3
"""SAYI BİÇİMİ nöbeti (KARAR 52 i · KARAR 62 · R-K6b, 2026-10-08).

Oyuncu sayısı TEK biçimleyiciden geçer: `src/sk/sayi/sayi.ts` (sanal $ tutarı
`src/sk/para/sanalDolar.ts`), `dil` zorunlu. Bu nöbet `src/sk/**` kaynağında
(testler hariç, yorumlar atlanır) o kuralı delen beş deseni sayar:

  en_us        — `toLocaleString('en-US'…)` / `NumberFormat('en-US'…)`: dilsiz en-US sayı
  el_gruplama  — elle binlik regex'i `\\B(?=(\\d{3})+(?!\\d))` (tek yer: sanalDolar.grupla)
  onde_carpi   — önde `×` + sayı/şablon (`×${n}`, `×2`, `' ×' + n`): KARAR 62 c sonda `x` der
  u2212        — U+2212 eksi (KARAR 52 d: ASCII `-`)
  toFixed      — `toFixed(` (ikili değer üstünde; ekrana çıkıyorsa ayraç kaybolur)

İZİN listesi dosya başına SAYIDIR, gerekçesiyle; yalnız azalır. Sayı izinden
fazlaysa 🔴, azsa 🟢 + "izni düşür" notu. Dedektör her koşuda kendi
mutasyonlarıyla sınanır (kör sayaç "0" derse yeşil ile "bakamadım" aynı şekle
bürünürdü — RN/CLAUDE.md). `--liste` isabetleri basar (değer değil, yer).
"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, bitir, izlenen_dosyalar  # noqa: E402

TEK_KAYNAK = {"src/sk/sayi/sayi.ts", "src/sk/para/sanalDolar.ts"}

DESENLER = {
    "en_us": re.compile(r"""\b(?:toLocaleString|NumberFormat)\(\s*['"]en-US['"]"""),
    "el_gruplama": re.compile(r"\\B\(\?=\(\\d\{3\}\)\+\(\?!\\d\)\)"),
    "onde_carpi": re.compile(r"""×\$\{|×\d|['"`]\s?×['"`]\s*\+"""),
    "u2212": re.compile("\u2212|\\\\u2212"),
    "toFixed": re.compile(r"\.toFixed\("),
}

# (yol, desen) → (izin sayısı, gerekçe). Ekrana sayı basmayan ya da başka bir
# dilime bağlı yerler; her satır ölçüldü (R-K6b).
IZIN = {
    ("src/sk/ekranlar/sefer/cekirdek.ts", "el_gruplama"): (1, "mesafeMetni yalnız doğrulayıcı (Int64 kapısı); ekranda p1xMetni basar"),
    ("src/sk/ekranlar/ilerleme/kurallar.ts", "el_gruplama"): (1, "tamTutar: çağıranı 0 (ölü, silinmez — eksiltme yasak)"),
    # Arcade katı izni KAPANDI (RN-abonelik-dil 10-08): `kat` = carpanMetni, dize `%@` (dil-ustune).
    ("src/sk/terminal/bicim.ts", "toFixed"): (3, "sabitOndalik + kisaSayi: oyuncu metni çağıranı 0 (R-K6 ölçümü)"),
    ("src/sk/terminal/makine.ts", "toFixed"): (1, "oranTeminati: girdi alanı, ayraç dilden (replace)"),
    ("src/sk/terminal/kural/kanon.ts", "toFixed"): (2, "imza kanonu toFixed(8) — Server ile bayt eşit, ekranda değil"),
    ("src/sk/ekranlar/magaza/renkler.ts", "toFixed"): (2, "rgba alfa"),
    ("src/sk/ekranlar/salon/bilesenler/temel.tsx", "toFixed"): (1, "rgba alfa"),
    ("src/sk/ekranlar/ilerleme/ortak.tsx", "toFixed"): (1, "SVG cx yüzdesi"),
    ("src/sk/ekranlar/defterler/sicil/Glif.tsx", "toFixed"): (4, "SVG yol koordinatı"),
    ("src/sk/piyasa/BaglanmaEgrisi.tsx", "toFixed"): (2, "SVG yol koordinatı"),
    ("src/sk/ekranlar/ayarlar/GrafikAyarlari.tsx", "toFixed"): (1, "cihaz ölçeği @2.625x: teknik etiket (iOS @3x gibi)"),
    ("src/sk/ekranlar/defterler/ortak/metin.ts", "toFixed"): (1, "iosBicim %f yolu: defterler tablolarında %f yok (ölçüldü)"),
    ("src/sk/ekranlar/ayarlar/GrafikAyarlari.tsx", "u2212"): (1, "şiddet azaltma TUŞU glifi (sayı değil)"),
    ("src/sk/ekranlar/train/parcalar/SkKaydirici.tsx", "u2212"): (1, "R-F adım TUŞU glifi (sayı değil; iOS SF `minus`, katSatiri)"),
}


def yorumsuz(metin):
    """// ve /* */ yorumlarını boşlukla değiştirir (satır numaraları korunur)."""
    cikti, i, n = [], 0, len(metin)
    tirnak = None
    while i < n:
        c = metin[i]
        if tirnak:
            cikti.append(c)
            if c == "\\" and i + 1 < n:
                cikti.append(metin[i + 1])
                i += 2
                continue
            if c == tirnak:
                tirnak = None
            i += 1
            continue
        if c in "'\"`":
            tirnak = c
            cikti.append(c)
            i += 1
            continue
        if metin.startswith("//", i):
            j = metin.find("\n", i)
            j = n if j < 0 else j
            cikti.append(" " * (j - i))
            i = j
            continue
        if metin.startswith("/*", i):
            j = metin.find("*/", i + 2)
            j = n if j < 0 else j + 2
            cikti.append("".join("\n" if ch == "\n" else " " for ch in metin[i:j]))
            i = j
            continue
        cikti.append(c)
        i += 1
    return "".join(cikti)


def say(yol, metin=None):
    if metin is None:
        with open(os.path.join(KOK, yol), encoding="utf-8") as f:
            metin = f.read()
    isabet = []
    for no, satir in enumerate(yorumsuz(metin).splitlines(), 1):
        for ad, d in DESENLER.items():
            for _ in d.finditer(satir):
                isabet.append((yol, no, ad))
    return isabet


MUTASYONLAR = [
    ("const s = n.toLocaleString('en-US', { maximumFractionDigits: 2 });", {"en_us"}),
    ('new Intl.NumberFormat("en-US").format(n)', {"en_us"}),
    ("d.toLocaleDateString(dil === 'tr' ? 'tr-TR' : 'en-US')", set()),
    ("s.toLocaleUpperCase('en-US')", set()),
    ("x.replace(/\\B(?=(\\d{3})+(?!\\d))/g, ',')", {"el_gruplama"}),
    ("const t = `ZANSHIN ×${kombo}`;", {"onde_carpi"}),
    ("return '×' + kat(x);", {"onde_carpi"}),
    ("a + ' ×' + kat(x)", {"onde_carpi"}),
    ("const e = `×2`;", {"onde_carpi"}),
    ("<Yazi>×</Yazi>", set()),
    ("// eski: ×1.70 ve n.toLocaleString('en-US')", set()),
    ("const eksi = '\u2212';", {"u2212"}),
    ("const eksi = '\\u2212';", {"u2212"}),
    ("return v.toFixed(2) + '%';", {"toFixed"}),
    ("const ok = `${n}x`;", set()),
]


def mutasyon():
    kor = []
    for ornek, beklenen in MUTASYONLAR:
        bulunan = {ad for _y, _no, ad in say("<mutasyon>", ornek)}
        if bulunan != beklenen:
            kor.append(f"{ornek!r}: beklenen {sorted(beklenen)} · bulunan {sorted(bulunan)}")
    return kor


def kapsam():
    for yol in izlenen_dosyalar("src/sk"):
        if not yol.endswith((".ts", ".tsx")) or "/__tests__/" in yol or ".test." in yol:
            continue
        if yol in TEK_KAYNAK:
            continue
        yield yol


def main():
    kor = mutasyon()
    if kor:
        for k in kor:
            print(f"   {k}")
        bitir(1, f"sayi_bicim: dedektör kör — {len(kor)}/{len(MUTASYONLAR)} mutasyon yakalanmadı")
    dosyalar = list(kapsam())
    if len(dosyalar) < 300:
        bitir(2, f"sayi_bicim: yalnız {len(dosyalar)} dosya okundu (< 300) — kör tarama, ölçülemedi")
    sayac, yerler = {}, {}
    for yol in dosyalar:
        for y, no, ad in say(yol):
            sayac[(y, ad)] = sayac.get((y, ad), 0) + 1
            yerler.setdefault((y, ad), []).append(no)
    if "--liste" in sys.argv:
        for (y, ad), nolar in sorted(yerler.items()):
            print(f"   {y}:{','.join(map(str, nolar))} {ad}")
    asan, dusur = [], []
    for anahtar, n in sorted(sayac.items()):
        izin = IZIN.get(anahtar, (0, ""))[0]
        if n > izin:
            y, ad = anahtar
            asan.append(f"{y}:{','.join(map(str, yerler[anahtar]))} {ad} ({n} > izin {izin})")
    for anahtar, (izin, _g) in IZIN.items():
        if sayac.get(anahtar, 0) < izin:
            dusur.append(f"{anahtar[0]} {anahtar[1]}: {sayac.get(anahtar, 0)} < izin {izin}")
    toplam = sum(sayac.values())
    ozet = f"{len(dosyalar)} dosya · izinli {toplam} · mutasyon {len(MUTASYONLAR)}/{len(MUTASYONLAR)}"
    if asan:
        for a in asan:
            print(f"   🔴 {a}")
        bitir(1, f"sayi_bicim: {len(asan)} yer tek biçimleyiciyi deliyor · {ozet}")
    for d in dusur:
        print(f"   ↓ izni düşür: {d}")
    bitir(0, f"sayi_bicim: en-US / elle gruplama / önde × / U+2212 / ekranda toFixed izin dışı 0 · {ozet}")


if __name__ == "__main__":
    main()
