#!/usr/bin/env python3
"""uretec_ios_kok mutasyon koşusu (RN Blok 357; elle koşulur, nöbet değil).

Her mutant tek yeri değiştirir (yardımcı `tools/iosKok.mjs`, yedi üretecin çağrısı, iki nöbet);
`tools/nobet/uretec_ios_kok.py` KIRMIZI (çıkış 1) vermeli, yoksa YAŞADI. Dosya her durumda geri
yazılır. Koşarken depoya yazma (geri yükleme okunan hâli yazar).
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
NOBET = ["python3", "tools/nobet/uretec_ios_kok.py"]
YAR = "tools/iosKok.mjs"
ENV = "const kaynak = ix >= 0 ? args[ix + 1] : ortam.SK_IOS_KOK;"
KORUMA = "if (!kaynak || kaynak.startsWith('--')) {"
URETECLER = [
    "src/sk/ekranlar/ayarlar/dil/uret.mjs",
    "src/sk/ekranlar/magaza/dil/cikar.mjs",
    "src/sk/ekranlar/rehber/dil/uret.mjs",
    "src/sk/ekranlar/lonca/sozlesme/cikar.mjs",
    "tools/sk-kabuk/dil-cikar.mjs",
    "tools/sk-kabuk/sozlesme-cikar.mjs",
    "tools/sk-kabuk/bilgi-ayna.mjs",
]
AYARLAR = "src/sk/ekranlar/ayarlar/nobet.sh"
MAGAZA = "src/sk/ekranlar/magaza/nobet.sh"

M = [
    ("Y1 yardımcı sessiz ../IOS varsayılanı döner", YAR, ENV,
     "const kaynak = ix >= 0 ? args[ix + 1] : ortam.SK_IOS_KOK || '../IOS';"),
    ("Y2 yardımcı env okumaz (RN 350 hâli)", YAR, ENV, "const kaynak = ix >= 0 ? args[ix + 1] : undefined;"),
    ("Y3 yardımcı sıra ters: env --ios'tan önce", YAR, ENV,
     "const kaynak = ortam.SK_IOS_KOK || (ix >= 0 ? args[ix + 1] : undefined);"),
    ("Y4 yardımcı bayrak-kök koruması düşer", YAR, KORUMA, "if (!kaynak) {"),
    ("Y5 yardımcı kök yokken çıkış 1 (⚪ değil)", YAR, "    process.exit(2);", "    process.exit(1);"),
    ("Y6 yardımcı koruma kapalı", YAR, KORUMA, "if (false) {"),
    ("Y7 yardımcı başka env adı (SK_IOS_DIR)", YAR, ENV,
     "const kaynak = ix >= 0 ? args[ix + 1] : ortam.SK_IOS_DIR;"),
]
for u in URETECLER:
    M.append((f"U {u} env'siz çağırır", u, "iosKoku(args)", "iosKoku(args, {})"))
M += [
    ("N1 ayarlar nöbeti eski SK_IOS_DIR + ../IOS", AYARLAR, 'IOS="${SK_IOS_KOK:-${SK_IOS_DIR:-}}"',
     'IOS="${SK_IOS_DIR:-$KOK/../IOS}"'),
    ("N2 mağaza nöbeti ../IOS'u kendisi verir", MAGAZA, "magaza/dil/cikar.mjs --dogrula;",
     'magaza/dil/cikar.mjs --ios "${SK_IOS_KOK:-../IOS}" --dogrula;'),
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
    temiz = subprocess.run(["git", "status", "--porcelain", "--", YAR, AYARLAR, MAGAZA, *URETECLER],
                           cwd=KOK, capture_output=True, text=True).stdout.strip()
    print(f"\nTUTTU {tuttu}/{len(M)} · geçersiz {gecersiz}")
    print("ağaç: temiz" if not temiz else f"ağaç: KİRLİ\n{temiz}")
    sys.exit(0 if tuttu == len(M) and not temiz else 1)


if __name__ == "__main__":
    main()
