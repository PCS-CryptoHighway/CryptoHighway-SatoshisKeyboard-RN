#!/usr/bin/env python3
"""uretec_ios_kok mutasyon koşusu (RN Blok 357; elle koşulur, nöbet değil).

Her mutant üreteçte tek yeri değiştirir; `tools/nobet/uretec_ios_kok.py` KIRMIZI (çıkış 1) vermeli,
yoksa YAŞADI. Dosya her durumda geri yazılır. Koşarken depoya yazma (geri yükleme okunan hâli yazar).
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
NOBET = ["python3", "tools/nobet/uretec_ios_kok.py"]
AY = "src/sk/ekranlar/ayarlar/dil/uret.mjs"
MG = "src/sk/ekranlar/magaza/dil/cikar.mjs"
ENV = "const iosKaynak = iosIx >= 0 ? args[iosIx + 1] : process.env.SK_IOS_KOK;"
KORUMA = "if (!iosKaynak || iosKaynak.startsWith('--')) {"

M = []
for kisa, yol in (("ayarlar", AY), ("magaza", MG)):
    M += [
        (f"{kisa} M1 eski sessiz ../IOS varsayılanı döner", yol, ENV,
         "const iosKaynak = iosIx >= 0 ? args[iosIx + 1] : process.env.SK_IOS_KOK || '../IOS';"),
        (f"{kisa} M2 env okunmaz (RN 350 hâli)", yol, ENV,
         "const iosKaynak = iosIx >= 0 ? args[iosIx + 1] : undefined;"),
        (f"{kisa} M3 sıra ters: env --ios'tan önce", yol, ENV,
         "const iosKaynak = process.env.SK_IOS_KOK || (iosIx >= 0 ? args[iosIx + 1] : undefined);"),
        (f"{kisa} M4 değersiz --ios koruması düşer", yol, KORUMA, "if (!iosKaynak) {"),
        (f"{kisa} M5 kök yokken çıkış 1 (⚪ değil)", yol,
         "(sessiz ../IOS varsayılanı yok)');\n  process.exit(2);",
         "(sessiz ../IOS varsayılanı yok)');\n  process.exit(1);"),
        (f"{kisa} M6 hata iletisi düşer, ../IOS'a sessiz geçer", yol, KORUMA,
         "if (false) {"),
        (f"{kisa} M7 başka env adı (SK_IOS_DIR)", yol, ENV,
         "const iosKaynak = iosIx >= 0 ? args[iosIx + 1] : process.env.SK_IOS_DIR;"),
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
    temiz = subprocess.run(["git", "status", "--porcelain", "--", AY, MG,
                            "src/sk/ekranlar/ayarlar/dil", "src/sk/ekranlar/magaza/dil"],
                           cwd=KOK, capture_output=True, text=True).stdout.strip()
    print(f"\nTUTTU {tuttu}/{len(M)} · geçersiz {gecersiz}")
    print("ağaç: temiz" if not temiz else f"ağaç: KİRLİ\n{temiz}")
    sys.exit(0 if tuttu == len(M) and not temiz else 1)


if __name__ == "__main__":
    main()
