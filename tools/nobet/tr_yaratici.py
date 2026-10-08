#!/usr/bin/env python3
"""TR creator = YARATICI (DERSLER KARAR 57 b) — sk-rn-yaratici, 2026-10-08.

Server `tests/sk/tr-kulvar-yatirilan.test.ts` C1'in RN eşi. EN/TR çiftleri:

  · düz dil tabloları: izlenen her `en.json`un yanındaki `tr.json`
    (`src/sk/piyasa/dil`, `src/localization/locales`, ekran `dil/` klasörleri);
  · ⓘ aynası: `src/sk/bilgi/icerik/X.icerik.json` ↔ `icerik-tr/X.icerik.tr.json`
    (aynı şekil; anahtar/sıra ile eşlenir).

  C1 — EN "creator" geçen her çiftin TR'si "yaratıcı" der, "kurucu" demez.
  C2 — TR'de "kurucu" yalnız founder rolünde: TR "kurucu" geçen her çiftin
       EN'i "founder" ya da "founding" der (Kurucu hediyesi, KURUCU DESTEKÇİ).
       Launch ücret rolünde KURUCU böylece iki yoldan kırmızıdır.

Dedektör her koşuda kendini sınar (sentetik çiftler); vakum: en az
`EN_AZ_CIFT` çift ve `EN_AZ_CREATOR` creator çifti görülmeden yeşil denmez.
Değer basılmaz: yalnız dosya · anahtar yolu · kural.
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, KIRMIZI, OLCULEMEDI, YESIL, bitir, izlenen_dosyalar  # noqa: E402

EN_AZ_CIFT, EN_AZ_CREATOR = 4000, 16  # 2026-10-08 ölçümü: 40 dosya çifti · 4296 çift · 18 creator çifti

EN_CREATOR = re.compile(r"\bcreators?\b|\bcreator['’]s\b", re.I)
EN_FOUNDER = re.compile(r"\bfound(?:er|ers|ing)\b", re.I)
TR_YARATICI = re.compile(r"yaratıcı")
TR_KURUCU = re.compile(r"kurucu")


def kucuk(s):
    """Türkçe küçük harf: I → ı, İ → i (Python lower() I'yı i yapar)."""
    return s.replace("I", "ı").replace("İ", "i").lower()


def cift_yuru(en, tr, yol, cikti):
    if isinstance(en, str) and isinstance(tr, str):
        cikti.append((yol, en, tr))
    elif isinstance(en, dict) and isinstance(tr, dict):
        for k in en:
            if k in tr:
                cift_yuru(en[k], tr[k], f"{yol}.{k}" if yol else k, cikti)
    elif isinstance(en, list) and isinstance(tr, list) and len(en) == len(tr):
        for i, (a, b) in enumerate(zip(en, tr)):
            cift_yuru(a, b, f"{yol}[{i}]", cikti)


def oku(yol):
    with open(os.path.join(KOK, yol), encoding="utf-8") as f:
        return json.load(f)


def ciftler():
    dosya_ciftleri = []
    for en in izlenen_dosyalar("src/**/en.json"):
        tr = os.path.join(os.path.dirname(en), "tr.json")
        if os.path.exists(os.path.join(KOK, tr)):
            dosya_ciftleri.append((en, tr))
    for en in izlenen_dosyalar("src/sk/bilgi/icerik/*.icerik.json"):
        ad = os.path.basename(en)[: -len(".icerik.json")]
        tr = f"src/sk/bilgi/icerik-tr/{ad}.icerik.tr.json"
        if os.path.exists(os.path.join(KOK, tr)):
            dosya_ciftleri.append((en, tr))
    sonuc = []
    for en, tr in dosya_ciftleri:
        c = []
        cift_yuru(oku(en), oku(tr), "", c)
        sonuc += [(tr, y, e, t) for y, e, t in c]
    return dosya_ciftleri, sonuc


def c1(c):
    return [(d, y, "C1 creator→yaratıcı") for d, y, e, t in c
            if EN_CREATOR.search(e) and (not TR_YARATICI.search(kucuk(t)) or TR_KURUCU.search(kucuk(t)))]


def c2(c):
    return [(d, y, "C2 kurucu yalnız founder") for d, y, e, t in c
            if TR_KURUCU.search(kucuk(t)) and not EN_FOUNDER.search(e)]


def oz_sinama():
    def s(en, tr):
        return [("x", "k", en, tr)]
    beklenen = [
        (c1(s("CREATOR FEES", "KURUCU ÜCRETİ")), 1),
        (c1(s("CREATOR FEES", "YARATICI ÜCRETİ")), 0),
        (c1(s("HALF TO THE CREATOR", "YARISI YARATICIYA")), 0),
        (c1(s("THE SALE SHOWS ON THE TAPE AS THE CREATOR’S", "SATIŞ ŞERİTTE KURUCUNUN OLARAK GÖRÜNÜR")), 1),
        (c1(s("A creator dumping…", "…boşaltan yaratıcı…")), 0),
        (c2(s("CREATOR FEES", "KURUCU ÜCRETİ")), 1),
        (c2(s("Founder gift", "Kurucu hediyesi")), 0),
        (c2(s("FOUNDING SUPPORTER", "KURUCU DESTEKÇİ")), 0),
    ]
    return [i for i, (r, n) in enumerate(beklenen) if len(r) != n]


def main():
    bozuk = oz_sinama()
    if bozuk:
        bitir(KIRMIZI, f"tr_yaratici: dedektör kendi sınavından kaldı (vaka {bozuk})")
    dosyalar, c = ciftler()
    creator = sum(1 for _d, _y, e, _t in c if EN_CREATOR.search(e))
    if len(c) < EN_AZ_CIFT or creator < EN_AZ_CREATOR:
        bitir(OLCULEMEDI, f"tr_yaratici: vakum — {len(dosyalar)} dosya çifti · {len(c)} çift "
                          f"(en az {EN_AZ_CIFT}) · {creator} creator çifti (en az {EN_AZ_CREATOR})")
    isabet = c1(c) + c2(c)
    for d, y, k in isabet:
        print(f"  {d} · {y} · {k}")
    ozet = f"{len(dosyalar)} dosya çifti · {len(c)} çift · {creator} creator çifti"
    if isabet:
        bitir(KIRMIZI, f"tr_yaratici: {len(isabet)} ihlal (KARAR 57 b) · {ozet}")
    bitir(YESIL, f"tr_yaratici: creator → yaratıcı, kurucu yalnız founder · {ozet}")


if __name__ == "__main__":
    main()
