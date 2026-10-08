#!/usr/bin/env python3
"""TR YARATICI mutasyon koşusu (KARAR 57 b · sk-rn-yaratici, 2026-10-08; elle koşulur, nöbet değil):
her mutasyon tek çapayı değiştirir, `tr_yaratici.py` koşar. M* KIRMIZI (vakum ⚪), K* (kontrol) YEŞİL beklenir.
Dosya her durumda geri yazılır; sonda git status temiz olmalı."""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
PD = "src/sk/piyasa/dil/tr.json"
LA = "src/sk/bilgi/icerik-tr/launch.icerik.tr.json"
MA = "src/sk/bilgi/icerik-tr/manip.icerik.tr.json"
MG = "src/sk/ekranlar/magaza/dil/tr.json"
NB = "tools/nobet/tr_yaratici.py"
M = [
    ("M1 Launch ücret satırı KURUCU ÜCRETİ", "KIRMIZI", PD, '"YARATICI ÜCRETİ"', '"KURUCU ÜCRETİ"'),
    ("M2 ücret yarısı KURUCUYA", "KIRMIZI", PD, '"YARISI YARATICIYA"', '"YARISI KURUCUYA"'),
    ("M3 hata YALNIZ KURUCU", "KIRMIZI", PD, '"ÜCRETİ YALNIZ YARATICI ALIR"', '"ÜCRETİ YALNIZ KURUCU ALIR"'),
    ("M4 rug kuralı KURUCUNUN", "KIRMIZI", PD, "ŞERİTTE YARATICININ OLARAK", "ŞERİTTE KURUCUNUN OLARAK"),
    ("M5 manip ⓘ boşaltan kurucu", "KIRMIZI", MA, "boşaltan yaratıcı eğriyi", "boşaltan kurucu eğriyi"),
    ("M6 launch ⓘ başlık Kurucu ücreti", "KIRMIZI", LA, '"baslik": "Yaratıcı ücreti"', '"baslik": "Kurucu ücreti"'),
    ("M7 C1 yalnız: yaratıcı düştü (sahibine)", "KIRMIZI", LA, "Yarısı yaratıcıya, mezuniyetten", "Yarısı sahibine, mezuniyetten"),
    ("M8 C2 yalnız: founder olmayan satırda kurucu", "KIRMIZI", PD, '"sk.m3.piyasa.vested": "VESTED"', '"sk.m3.piyasa.vested": "KURUCU VESTED"'),
    ("M9 dedektör: Türkçe küçük harf yok", "KIRMIZI", NB, 'return s.replace("I", "ı").replace("İ", "i").lower()', "return s.lower()"),
    ("M10 dedektör: vakum tabanı aşılır", "OLCULEMEDI", NB, "EN_AZ_CIFT, EN_AZ_CREATOR = 4000, 16", "EN_AZ_CIFT, EN_AZ_CREATOR = 4000, 19"),
    ("K1 KONTROL: founder rolünde KURUCU kalır", "YESIL", MG, '"KURUCU DESTEKÇİ"', '"KURUCU DESTEKÇİSİ"'),
    ("K2 KONTROL: creator cümlesi yaratıcıyla değişir", "YESIL", LA, "Yarısı yaratıcıya, mezuniyetten", "Ücretin yarısı yaratıcıya, mezuniyetten"),
]


def nobet():
    r = subprocess.run([sys.executable, NB], cwd=KOK, capture_output=True, text=True)
    son = (r.stdout.strip().splitlines() or ["(çıktı yok)"])[-1]
    return r.returncode, son


def main():
    tutan = 0
    for ad, bekle, yol, eski, yeni in M:
        p = os.path.join(KOK, yol)
        with open(p, encoding="utf-8") as f:
            asil = f.read()
        if asil.count(eski) != 1:
            print(f"{ad}: ÇAPA YOK ({asil.count(eski)} eşleşme)", flush=True)
            continue
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni, 1))
            kod, ozet = nobet()
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        sonuc = {0: "YESIL", 2: "OLCULEMEDI"}.get(kod, "KIRMIZI")
        tuttu = sonuc == bekle
        tutan += tuttu
        print(f"{ad}: bekle={bekle} sonuc={sonuc} {'TUTTU' if tuttu else 'KAÇIRDI'} · {ozet}", flush=True)
    kod0, ozet0 = nobet()
    durum = subprocess.run(["git", "status", "--short"], cwd=KOK, capture_output=True, text=True).stdout
    print(f"M0' geri alındı, taban: {'YESIL' if kod0 == 0 else 'KIRMIZI'} · {ozet0}")
    print(f"\nTUTTU {tutan}/{len(M)} · git status: {'temiz' if not durum.strip() else durum}")
    sys.exit(0 if tutan == len(M) and kod0 == 0 and not durum.strip() else 1)


if __name__ == "__main__":
    main()
