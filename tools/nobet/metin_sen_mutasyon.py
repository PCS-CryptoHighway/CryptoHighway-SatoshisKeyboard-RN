#!/usr/bin/env python3
"""metin_sen mutasyon koşusu (Blok 233; elle koşulur, nöbet değil).

Her mutant tek satırı değiştirir; `tools/nobet/metin_sen.py` KIRMIZI (çıkış 1) vermeli, yoksa YAŞADI.
Dosya her durumda geri yazılır.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
NOBET = ["python3", "tools/nobet/metin_sen.py"]

M = [
    ("M1 ürün satırına 'edin' döner (R? e-posta başlığı)", "src/localization/locales/tr.json",
     "\"Lütfen e-postanı kontrol et\"", "\"Lütfen e-postanızı kontrol edin\""),
    ("M2 iyelik -nız döner (hesap silme)", "src/localization/locales/tr.json",
     "Hesabını silmek istediğinden emin misin?", "Hesabınızı silmek istediğinizden emin misiniz?"),
    ("M3 emir -In: 'bağlayın' döner", "src/localization/locales/tr.json",
     "\"Solana cüzdanını bağla\"", "\"Solana cüzdanınızı bağlayın\""),
    ("M4 SK ⓘ içeriğine 'siz' girer (icerik-tr)", "src/sk/bilgi/icerik-tr/strike.icerik.tr.json",
     "15 saniye sonra kapanır, sen kapatırsan daha erken.", "15 saniye sonra kapanır, siz kapatırsanız daha erken."),
    ("M5 SK dil katalogu 'size' (ekran dili)", "src/sk/ekranlar/rehber/dil/tr.json",
     "\"Get Started\": \"Başla\"", "\"Get Started\": \"Size uygun başlayın\""),
    ("M6 hukuki istisna bayat (Reader olur demeden önce de yakalanır)", "src/localization/locales/tr.json",
     "Politikası</1>'nı kabul etmiş sayılırsınız.\"", "Politikası</1>'nı kabul etmiş sayılırsın.\""),
    ("M7 çoğul istisna bayat (rift)", "src/sk/ekranlar/salon/dil/tr.json",
     "Ya birlikte kazarsınız", "Ya birlikte kazarsın"),
    # Blok 255 eki (onay 11): rehber `Get Started` ve `linkSolanaWallet.title` ONAY → defterden çıktı; çapa DÜZELT satırlarına.
    # Blok 255 eki 3 (onay 12): 233 kümesinde tek satır kaldı (`inventory.empty.description`); çapalar ona.
    # Blok 255 eki 4 (onay 15): 233 kümesi boş → T3 kümeye onaylı (defterde olmayan) satır geri girince kırmızı.
    ("M8 233 kümesine onaylı satır geri girer (defterde yok)", "tools/nobet/onaysiz_233.py",
     "BEKLENEN_233 = frozenset({\n})", "BEKLENEN_233 = frozenset({\n    \"signin.header\",\n})"),
    ("M9 233 kümesine SK katalog satırı geri girer (dosya:anahtar)", "tools/nobet/onaysiz_233.py",
     "BEKLENEN_233 = frozenset({\n})", "BEKLENEN_233 = frozenset({\n    \"src/sk/ekranlar/rehber/dil/tr.json:Get Started\",\n})"),
    ("M10 izin listesine sızdırma: 'sizin' sözü (siz…)", "src/localization/locales/tr.json",
     "Hesabını silmek istediğinden emin misin?", "Sizin hesabı silmek istediğinden emin misin?"),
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
    temiz = subprocess.run(["git", "status", "--porcelain", "--", "src", "tools/nobet/metin_sen.py", "tools/i18n"],
                           cwd=KOK, capture_output=True, text=True).stdout.strip()
    print(f"\nTUTTU {tuttu}/{len(M)} · geçersiz {gecersiz}")
    print("ağaç: temiz" if not temiz else f"ağaç: KİRLİ\n{temiz}")
    sys.exit(0 if tuttu == len(M) and not temiz else 1)


if __name__ == "__main__":
    main()
