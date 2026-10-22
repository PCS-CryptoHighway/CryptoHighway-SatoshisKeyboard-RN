#!/usr/bin/env python3
"""kesme_tek mutasyon koşusu (Blok 214 · onay 40; elle koşulur, nöbet değil).

Her mutant tek satırı değiştirir; `tools/nobet/kesme_tek.py` KIRMIZI (çıkış 1) vermeli, yoksa YAŞADI.
Dosya her durumda geri yazılır. iOS kökü nöbetinkiyle aynı env'den.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
NOBET = ["python3", "tools/nobet/kesme_tek.py"]

M = [
    ("M1 RN-yerli EN tabloda kıvrık kesme", "src/localization/locales/en.json",
     "Don't worry! It happens.", "Don’t worry! It happens."),
    ("M2 Server ⓘ aynasında kıvrık kesme", "src/sk/bilgi/icerik/vote.icerik.json",
     "verified on the swap router's token list", "verified on the swap router’s token list"),
    ("M3 RN-yerli TR tabloda kıvrık kesme", "src/localization/locales/tr.json",
     "CryptoHighway'e Hoş Geldin", "CryptoHighway’e Hoş Geldin"),
    # Blok 391: hukuki satır düz ' ile indi, [H] istisnası silindi → M4 ters yönü sınar (kıvrık geri gelirse kırmızı).
    ("M4 hukuki satıra kıvrık ’ geri gelir (istisna kapandı)", "src/localization/locales/tr.json",
     "Gizlilik Sözleşmesi'ni", "Gizlilik Sözleşmesi’ni"),
    ("M5 kaynak-aynası istisnası iOS'tan ayrı düzeldi", "src/sk/ekranlar/defterler/dil/en.json",
     "Turns at the season’s end date.", "Turns at the season's end date."),
    ("M6 istisna satırı başka anahtarı örter", "tools/nobet/kesme_tek.py",
     '("src/sk/ekranlar/defterler/dil/tr.json", "dayLedger.clock.week", "K", "tr.lproj/DayLedger.strings"),',
     '("src/sk/ekranlar/defterler/dil/tr.json", "dayLedger.clock.week", "K", "tr.lproj/DayLedger.strings"),\n'
     '    ("src/localization/locales/en.json", "forgotPassword.subtitle", "H", None),'),
    # Onay 40 A-5: capFull.hxp ISTISNA satırı silindi (dil-ustune düz ' yazar) → kıvrık geri gelirse kırmızı.
    ("M7 capFull.hxp kıvrık ’ geri gelir (istisna kapandı)", "src/sk/ekranlar/defterler/dil/tr.json",
     "00:00 UTC'de açılıyor.", "00:00 UTC’de açılıyor."),
    # Blok 334 (onay 42 §C d): sefer.empty ISTISNA satırı silindi (dil-ustune düz ' yazar; Server 2bd2c66a) → kıvrık geri gelirse kırmızı.
    ("M8 sefer.empty kıvrık ’ geri gelir (istisna kapandı)", "src/sk/ekranlar/sefer/dil/tr.json",
     "alır: LFA'da düşen", "alır: LFA’da düşen"),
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
    temiz = subprocess.run(["git", "status", "--porcelain", "--", "src", "tools/nobet/kesme_tek.py"],
                           cwd=KOK, capture_output=True, text=True).stdout.strip()
    print(f"\nTUTTU {tuttu}/{len(M)} · geçersiz {gecersiz}")
    print("ağaç: temiz" if not temiz else f"ağaç: KİRLİ\n{temiz}")
    sys.exit(0 if tuttu == len(M) and not temiz else 1)


if __name__ == "__main__":
    main()
