#!/usr/bin/env python3
"""kaldirac_soz mutasyon koşusu (Blok 255 eki 2; elle koşulur, nöbet değil).

Her mutant tek satırı değiştirir; `tools/nobet/kaldirac_soz.py` KIRMIZI (çıkış 1) vermeli, yoksa YAŞADI.
Dosya her durumda geri yazılır.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
NOBET = ["python3", "tools/nobet/kaldirac_soz.py"]
EN = "src/localization/locales/en.json"
TR = "src/localization/locales/tr.json"

M = [
    ("M1 EN line2 eski söze döner", EN, "• This is a game on live market data with virtual money",
     "• This is a game experience, not a real exchange"),
    ("M2 TR line2 eski söze döner", TR, "• Bu oyun canlı piyasa verisi ve sanal parayla oynanır",
     "• Bu bir oyun deneyimidir, gerçek borsa değildir"),
    ("M3 TR madde imi düşer", TR, "\"• Bu oyun canlı piyasa", "\"Bu oyun canlı piyasa"),
    ("M4 EN tek harf sapar (bayt)", EN, "with virtual money\"", "with virtual money.\""),
    ("M5 'acoount' döner", EN, "\"Don't have an account? \"", "\"Don't have an acoount ? \""),
    ("M6 'succesfully' döner", EN, "has been changed successfully\"", "has been changed succesfully\""),
]


def main():
    tuttu, gecersiz = 0, 0
    for ad, yol, eski, yeni in M:
        p = os.path.join(KOK, yol)
        with open(p, encoding="utf-8") as f:
            asil = f.read()
        if asil.count(eski) != 1:
            print(f"{ad}: GEÇERSİZ (çapa {asil.count(eski)} kez)")
            gecersiz += 1
            continue
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni))
            kod = subprocess.run(NOBET, cwd=KOK, capture_output=True).returncode
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        if kod == 1:
            tuttu += 1
            print(f"{ad}: öldü (nobet=1)")
        else:
            print(f"{ad}: YAŞADI (nobet={kod})")
    temiz = subprocess.run(["git", "status", "--porcelain", "--", "src", "tools/nobet/kaldirac_soz.py"],
                           cwd=KOK, capture_output=True, text=True).stdout.strip()
    print(f"\nTUTTU {tuttu}/{len(M)} · geçersiz {gecersiz}")
    print("ağaç: temiz" if not temiz else f"ağaç: KİRLİ\n{temiz}")
    sys.exit(0 if tuttu == len(M) and not temiz else 1)


if __name__ == "__main__":
    main()
