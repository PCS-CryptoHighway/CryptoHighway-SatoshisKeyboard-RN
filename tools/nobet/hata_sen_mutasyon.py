#!/usr/bin/env python3
"""hata_sen mutasyon koşusu (Blok 232; elle koşulur, nöbet değil).

Her mutant tek satırı değiştirir; `tools/nobet/hata_sen.py` KIRMIZI (çıkış 1) vermeli, yoksa YAŞADI.
Dosya her durumda geri yazılır.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
NOBET = ["python3", "tools/nobet/hata_sen.py"]

M = [
    ("M1 hata satırına 'deneyin' döner", "src/localization/locales/tr.json",
     "Kod doğrulanamadı. Lütfen tekrar dene.", "Kod doğrulanamadı. Lütfen tekrar deneyin."),
    ("M2 iyelik -nız döner (R19)", "src/localization/locales/tr.json",
     "yeterli sanal $ bakiyen yok", "yeterli sanal $ bakiyeniz yok"),
    ("M3 fiil -sınız döner (R22)", "src/localization/locales/tr.json",
     "fazlasını listeleyemezsin.", "fazlasını listeleyemezsiniz."),
    # Blok 234: M4/M5 çapası onaylanan (defterden çıkan) satırdan defterde kalan DÜZELT satırına taşındı.
    # Blok 255 eki (onay 11): #1–3 ONAY → çapalar onay 11 DÜZELT satırlarına (defterde kalır) taşındı.
    # Blok 255 eki 3 (onay 12): onay 11 DÜZELT satırları ONAY → çapalar onay 12 DÜZELT / eki 3 satırlarına taşındı.
    # Blok 255 eki 4 (onay 15): defterde 3 satır kaldı (reconnecting · bidShort · askShort); çapalar onlara.
    # Onay 19: defter boş. Boş-defter kuralı: BEKLENEN dışı satır deftere girerse kırmızı (M5 · M8); tablo↔defter bayt
    # mutantı (M4 · M9) defter yeniden dolunca döner.
    ("M5 boş deftere BEKLENEN dışı satır girer", "tools/i18n/onaysiz_tr.txt",
     "# (onaysiz_272 BEKLENEN boş, aynı commit). Defter 0 satır; yorumlar tarihçe olarak kalır.\n",
     "# (onaysiz_272 BEKLENEN boş, aynı commit). Defter 0 satır; yorumlar tarihçe olarak kalır.\nterminal.sheet.buy\t\"Satın Al\"\n"),
    ("M6 salon STANCE CHAMBER döner", "src/sk/ekranlar/salon/dil/tr.json",
     "\"fight.gate.stanceChamber\": \"DURUŞ ODASI\"", "\"fight.gate.stanceChamber\": \"STANCE CHAMBER\""),
    ("M8 ONAY'lı satır deftere geri yazılır (onay 19 sonrası boş defter)", "tools/i18n/onaysiz_tr.txt",
     "# (onaysiz_272 BEKLENEN boş, aynı commit). Defter 0 satır; yorumlar tarihçe olarak kalır.\n",
     "# (onaysiz_272 BEKLENEN boş, aynı commit). Defter 0 satır; yorumlar tarihçe olarak kalır.\nerrors.auth.tooManyRequests\t\"Çok fazla deneme yapıldı. Lütfen daha sonra tekrar dene.\"\n"),
    ("M7 emir -In: 'dokunun' döner", "src/localization/locales/tr.json",
     "Tekrar denemek için dokun.", "Tekrar denemek için dokunun."),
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
    temiz = subprocess.run(["git", "status", "--porcelain", "--", "src", "tools/nobet/hata_sen.py", "tools/i18n"],
                           cwd=KOK, capture_output=True, text=True).stdout.strip()
    print(f"\nTUTTU {tuttu}/{len(M)} · geçersiz {gecersiz}")
    print("ağaç: temiz" if not temiz else f"ağaç: KİRLİ\n{temiz}")
    sys.exit(0 if tuttu == len(M) and not temiz else 1)


if __name__ == "__main__":
    main()
