#!/usr/bin/env python3
"""TR PANO mutasyon koşusu (KARAR 59 n · sk-rn-tr-pano, 2026-10-08; elle koşulur, nöbet değil):
her mutasyon tek çapayı değiştirir, `tr_pano.py` koşar. M* KIRMIZI (vakum ⚪), K* (kontrol) YEŞİL beklenir.
Dosya her durumda geri yazılır; sonda git status temiz olmalı."""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
SE = "src/sk/ekranlar/sefer/dil/tr.json"
SE_EN = "src/sk/ekranlar/sefer/dil/en.json"
IL = "src/sk/ekranlar/ilerleme/dil/tr.json"
LO = "src/localization/locales/tr.json"
DE = "src/sk/ekranlar/defterler/dil/tr.json"
TE = "src/sk/terminal/dil/tr.json"
KA = "src/sk/kabuk/dil/tr.json"
LC = "src/sk/ekranlar/lonca/dil/tr.json"
PO = "src/sk/terminal/SkPozisyonPaneli.tsx"
FP = "src/screens/LeaderboardScreen/FilterPickers.tsx"
NB = "tools/nobet/tr_pano.py"
M = [
    ("M1 Hunt tablo başlığı TAHTA EĞİMİ", "KIRMIZI", SE, '"TABLO EĞİMİ"', '"TAHTA EĞİMİ"'),
    ("M2 Daily Pano → Tahta", "KIRMIZI", IL, "Pano herkes için aynı.", "Tahta herkes için aynı."),
    ("M3 Daily pano yerine tablo (karşıt rol)", "KIRMIZI", IL, "Pano herkes için aynı.", "Tablo herkes için aynı."),
    ("M4 görev şeridi pano yerine tablo (karşıt rol)", "KIRMIZI", LO, "— pano 00:00 UTC", "— tablo 00:00 UTC"),
    ("M5 emir defteri → tahta", "KIRMIZI", LO, '"Emir defterinde bekliyor"', '"Emir tahtada bekliyor"'),
    ("M5b emir defteri yerine çıplak defter", "KIRMIZI", LO, '"Emir defterinde bekliyor"', '"Emir defterde bekliyor"'),
    ("M6 skor tablosu → skor tahtası (ilk geçiş)", "KIRMIZI", DE, "bir skor tablosu değildir", "bir skor tahtası değildir"),
    ("M7 terminal Fun tablosu → Tahta", "KIRMIZI", TE, '"Tablo yükleniyor…"', '"Tahta yükleniyor…"'),
    ("M8b çekmece BOARDS geri PANOLAR (karşıt rol)", "KIRMIZI", KA, '"sk.cekmece.boards": "TABLOLAR"', '"sk.cekmece.boards": "PANOLAR"'),
    ("M8 çapasız TR değer: LİDERLİK TAHTALARI (İ/ı)", "KIRMIZI", KA, '"sk.cip.leaderboards": "LİDERLİK TABLOLARI"', '"sk.cip.leaderboards": "LİDERLİK TAHTALARI"'),
    ("M8c TR Leaderboard geri (T5)", "KIRMIZI", LO, '"🏆 MR LİDERLİK TABLOSU"', '"🏆 MR LEADERBOARD"'),
    ("M9 kaynak literali: Tahtada …", "KIRMIZI", PO, "'trailing stop at'", "'Tahtada stop at'"),
    ("M10 silerek yeşil: görev panosu sözü düştü", "KIRMIZI", SE, '"Görev panosu gelmedi."', '"Görev gelmedi."'),
    ("M11 ölü istisna: Clash tahta sözü düştü", "KIRMIZI", LC, '"Tahta okunuyor…"', '"Saha okunuyor…"'),
    ("M12 dedektör: Türkçe küçük harf yok", "KIRMIZI", NB,
     "if TAHTA.search(kucuk(v)) and (d, y) not in ISTISNA]", "if TAHTA.search(v) and (d, y) not in ISTISNA]"),
    ("M13 dedektör: vakum tabanı aşılır", "OLCULEMEDI", NB,
     "EN_AZ_DEGER, EN_AZ_LITERAL = 4800, 1000", "EN_AZ_DEGER, EN_AZ_LITERAL = 6000, 1000"),
    ("K1 KONTROL: Clash oyun alanı tahta kalır", "YESIL", LC, '"Tahta okunuyor…"', '"Tahta yeniden okunuyor…"'),
    ("K2 KONTROL: yorumdaki 'tahta kümesi'", "YESIL", FP,
     "— tek kaynak `services/leaderboard/tahtalar.ts`.", "— tek kaynak 'tahta kümesi' `services/leaderboard/tahtalar.ts`."),
    ("K3 KONTROL: EN değişir, TR rol aynı", "YESIL", SE_EN, '"BOARD LEAN"', '"BOARD TILT"'),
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
        print(f"{ad}: bekle={bekle} sonuc={sonuc} {'TUTTU' if tuttu else 'KAÇIRDI'} · {ozet[:140]}", flush=True)
    kod0, ozet0 = nobet()
    durum = subprocess.run(["git", "status", "--short", "--", "src", "tools"], cwd=KOK, capture_output=True, text=True).stdout
    durum = "".join(s for s in durum.splitlines(True) if not s.rstrip().endswith("tr-pano-mutasyon-karnesi.txt"))
    print(f"M0' geri alındı, taban: {'YESIL' if kod0 == 0 else 'KIRMIZI'} · {ozet0[:140]}")
    print(f"\nTUTTU {tutan}/{len(M)} · git status: {'temiz' if not durum.strip() else durum}")
    sys.exit(0 if tutan == len(M) and kod0 == 0 and not durum.strip() else 1)


if __name__ == "__main__":
    main()
