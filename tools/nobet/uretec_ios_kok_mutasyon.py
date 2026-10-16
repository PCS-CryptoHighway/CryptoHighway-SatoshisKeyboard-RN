#!/usr/bin/env python3
"""uretec_ios_kok mutasyon koşusu (RN Blok 357; elle koşulur, nöbet değil).

Her mutant tek yeri değiştirir (JS + Python yardımcı, on bir üretecin çağrısı, dört nöbet);
`tools/nobet/uretec_ios_kok.py` KIRMIZI (çıkış 1) vermeli, yoksa YAŞADI. Dosya her durumda geri
yazılır. Koşarken depoya yazma (geri yükleme okunan hâli yazar).
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
NOBET = ["python3", "tools/nobet/uretec_ios_kok.py"]
YAR = "tools/iosKok.mjs"
ENV = "const kaynak = ix >= 0 ? args[ix + 1] : ortam.SK_IOS_KOK || ortam.SK_AYNA_IOS;"
KORUMA = "if (!kaynak || kaynak.startsWith('--')) {"
URETECLER = [
    "src/sk/ekranlar/ayarlar/dil/uret.mjs",
    "src/sk/ekranlar/magaza/dil/cikar.mjs",
    "src/sk/ekranlar/rehber/dil/uret.mjs",
    "src/sk/ekranlar/lonca/sozlesme/cikar.mjs",
    "tools/sk-kabuk/dil-cikar.mjs",
    "tools/sk-kabuk/sozlesme-cikar.mjs",
    "tools/sk-kabuk/bilgi-ayna.mjs",
    "src/sk/ekranlar/gunlukDonus/dil/uret.mjs",
    "src/sk/piyasa/sozlesme/uret.mjs",
    "src/sk/tema/sozlesme/uret.mjs",
]
UYANIS = "tools/sk-uyanis/ayna.mjs"
PY = "tools/nobet/ortak.py"
PY_KABUK = "tools/nobet/sk_kabuk_sozlesme.py"
PY_UYANIS = "tools/nobet/sk_uyanis_ayna.py"
AYARLAR = "src/sk/ekranlar/ayarlar/nobet.sh"
MAGAZA = "src/sk/ekranlar/magaza/nobet.sh"

M = [
    ("Y1 yardımcı sessiz ../IOS varsayılanı döner", YAR, ENV,
     "const kaynak = ix >= 0 ? args[ix + 1] : ortam.SK_IOS_KOK || ortam.SK_AYNA_IOS || '../IOS';"),
    ("Y2 yardımcı env okumaz (RN 350 hâli)", YAR, ENV, "const kaynak = ix >= 0 ? args[ix + 1] : undefined;"),
    ("Y3 yardımcı sıra ters: env --ios'tan önce", YAR, ENV,
     "const kaynak = ortam.SK_IOS_KOK || ortam.SK_AYNA_IOS || (ix >= 0 ? args[ix + 1] : undefined);"),
    ("Y4 yardımcı bayrak-kök koruması düşer", YAR, KORUMA, "if (!kaynak) {"),
    ("Y5 yardımcı kök yokken çıkış 1 (⚪ değil)", YAR, "    process.exit(2);", "    process.exit(1);"),
    ("Y6 yardımcı koruma kapalı", YAR, KORUMA, "if (false) {"),
    ("Y7 yardımcı başka env adı (SK_IOS_DIR)", YAR, ENV,
     "const kaynak = ix >= 0 ? args[ix + 1] : ortam.SK_IOS_DIR || ortam.SK_AYNA_IOS;"),
    ("Y8 takma ad SK_IOS_KOK'u ezer", YAR, ENV,
     "const kaynak = ix >= 0 ? args[ix + 1] : ortam.SK_AYNA_IOS || ortam.SK_IOS_KOK;"),
    ("Y9 takma ad düşer", YAR, ENV, "const kaynak = ix >= 0 ? args[ix + 1] : ortam.SK_IOS_KOK;"),
]
for u in URETECLER:
    M.append((f"U {u} env'siz çağırır", u, "iosKoku(args)", "iosKoku(args, {})"))
M += [
    (f"U {UYANIS} env'siz çağırır", UYANIS, "iosKoku()", "iosKoku(undefined, {})"),
    ("P1 Python yardımcı ../IOS'a sessiz düşer", PY,
     '    bitir(OLCULEMEDI, "iOS kökü verilmedi',
     '    return os.path.normpath(os.path.join(KOK, "..", "IOS"))\n    bitir(OLCULEMEDI, "iOS kökü verilmedi'),
    ("P2 Python yardımcı SK_IOS_KOK okumaz", PY, '("SK_IOS_KOK", "SK_AYNA_IOS")', '("SK_AYNA_IOS",)'),
    ("P3 kabuk nöbeti eski ../IOS satırına döner", PY_KABUK, 'IOS_KOK = ios_koku("SK_KABUK_IOS_KOK")',
     'IOS_KOK = os.environ.get("SK_KABUK_IOS_KOK") or os.environ.get("SK_IOS_KOK") or os.path.join(os.path.dirname(KOK), "IOS")'),
    ("P4 uyanış nöbeti eski ../IOS döngüsüne döner", PY_UYANIS, "if not os.path.isdir(ios_koku()):",
     'if not os.path.isdir(os.environ.get("SK_IOS_KOK") or os.path.join(os.path.dirname(KOK), "IOS")):'),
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
    temiz = subprocess.run(["git", "status", "--porcelain", "--", YAR, AYARLAR, MAGAZA, UYANIS, PY, PY_KABUK, PY_UYANIS, *URETECLER],
                           cwd=KOK, capture_output=True, text=True).stdout.strip()
    print(f"\nTUTTU {tuttu}/{len(M)} · geçersiz {gecersiz}")
    print("ağaç: temiz" if not temiz else f"ağaç: KİRLİ\n{temiz}")
    sys.exit(0 if tuttu == len(M) and not temiz else 1)


if __name__ == "__main__":
    main()
