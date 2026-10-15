#!/usr/bin/env python3
"""esya_rn mutasyon koşusu (Blok 255; elle koşulur, nöbet değil).

Her mutant tek satırı değiştirir; `tools/nobet/esya_rn.py` KIRMIZI (çıkış 1) vermeli, yoksa YAŞADI.
Dosya her durumda geri yazılır.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
NOBET = ["python3", "tools/nobet/esya_rn.py"]
LO = "src/localization/locales/tr.json"

M = [
    ("M1 item döner (cüzdan boş hâli)", LO, "\"Henüz eşya yok\"", "\"Henüz item yok\""),
    ("M2 ürün döner (Caravan boş hâli)", LO, "\"Şu an eşya yok.\"", "\"Şu an ürün yok.\""),
    ("M3 nesne girer (LFA loadout)", LO, "\"LFA eşyası bulunamadı\"", "\"LFA nesnesi bulunamadı\""),
    ("M4 trade rolünde takas döner (kilit ekranı)", LO, "pazarda al ve sat.", "pazarda takas et."),
    ("M5 kurban döner (rehber, dil-ustune satırı)", "src/sk/ekranlar/rehber/dil/tr.json",
     "\"forge.tut.rate.sacrifice.title\": \"Aynı seviye feda\"", "\"forge.tut.rate.sacrifice.title\": \"Aynı seviye kurban\""),
    ("M6 ayna istisnası bayat (iOS eşyayı getirdi, liste kalmış)", "src/sk/ekranlar/magaza/dil/tr.json",
     "seansından sonra item düşebilir", "seansından sonra eşya düşebilir"),
    ("M7 takas izni bayat (barter üçlüsü değişti)", LO,
     "hediye edilemez, takas edilemez, satılamaz", "hediye edilemez, devredilemez, satılamaz"),
    ("M8 defter satırı onaysız silinir", "tools/i18n/onaysiz_tr.txt", "walletScreen.noItems\t\"Henüz eşya yok\"\n", ""),
    ("M9 tablo defterden sapar (bayt)", LO, "\"Bu eşyaya sahip değilsin.\"", "\"Bu eşyaya sahip değilsin!\""),
    ("M10 SK ⓘ içeriğine item girer (icerik-tr)", "src/sk/bilgi/icerik-tr/inventory.icerik.tr.json",
     "öteki eşyalarının", "öteki item'larının"),
    ("M11 öge döner (Caravan arama)", LO, "\"Eşya ara...\"", "\"Öge ara...\""),
    ("M12 'trade yap' döner (karşılama)", LO, "kripto al ve sat.", "kripto trade yap."),
    ("M13 'Teklif işlem' döner (teklif başarı)", LO, "tutarındaki teklifin gönderildi.", "tutarındaki Teklif işlemin gönderildi."),
    ("M14 'BID' döner (satış geçmişi boş hâli)", LO, "eşya ya da teklif bulunamadı.", "eşya ya da BID bulunamadı."),
    ("M15 üç nokta döner (yükleniyor)", LO, "\"Yükleniyor…\"", "\"Yükleniyor...\""),
    ("M16 Bid/Ask istisnası bayat (etiket değişti, liste kalmış)", LO, "\"bidShort\": \"Bid\"", "\"bidShort\": \"Alış\""),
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
    temiz = subprocess.run(["git", "status", "--porcelain", "--", "src", "tools/nobet/esya_rn.py", "tools/i18n"],
                           cwd=KOK, capture_output=True, text=True).stdout.strip()
    print(f"\nTUTTU {tuttu}/{len(M)} · geçersiz {gecersiz}")
    print("ağaç: temiz" if not temiz else f"ağaç: KİRLİ\n{temiz}")
    sys.exit(0 if tuttu == len(M) and not temiz else 1)


if __name__ == "__main__":
    main()
