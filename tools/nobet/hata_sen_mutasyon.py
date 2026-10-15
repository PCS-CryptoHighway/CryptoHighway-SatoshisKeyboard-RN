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
    ("M4 tablo defterden sapar (bayt)", "src/localization/locales/tr.json",
     "\"Bilinmeyen bir hata oluştu. Lütfen daha sonra tekrar dene.\"",
     "\"Bilinmeyen bir hata oluştu. Lütfen daha sonra tekrar dene\""),
    ("M5 defter satırı onaysız silinir", "tools/i18n/onaysiz_tr.txt",
     "errors.auth.tooManyRequests\t\"Çok fazla deneme yapıldı. Lütfen daha sonra tekrar dene.\"\n", ""),
    ("M6 salon STANCE CHAMBER döner", "src/sk/ekranlar/salon/dil/tr.json",
     "\"fight.gate.stanceChamber\": \"DURUŞ ODASI\"", "\"fight.gate.stanceChamber\": \"STANCE CHAMBER\""),
    ("M8 ONAY'lı satır deftere geri yazılır (Blok 234)", "tools/i18n/onaysiz_tr.txt",
     "errors.auth.tooManyRequests\t", "trades.empty.error\t\"Yüklenemedi. Tekrar denemek için dokun.\"\nerrors.auth.tooManyRequests\t"),
    ("M9 #19 'asla' düşer (tablo ↔ defter)", "src/localization/locales/tr.json",
     "Sanal $ asla satılmaz, ücretsiz edinilir: hesabını bağla", "Sanal $ satılmaz, ücretsiz edinilir: hesabını bağla"),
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
