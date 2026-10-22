#!/usr/bin/env python3
"""Kardeş depo kaynağı mutasyon koşusu (RN Blok 162; elle koşulur, nöbet değil).

Her mutasyon tek çapayı değiştirir. `.ts/.tsx` mutantı ÖNCE `tsc` ile derlenir: derlenmeyen
GEÇERSİZ sayılır. Listelenen HER denetçi KIRMIZI vermeli — biri yeşil kalırsa YAŞADI. `Y*`
satırları sahte pozitif sınavıdır: davranışı değiştirmeyen düzenlemede HER denetçi YEŞİL kalmalı.
  `nobet` = `tools/nobet/kardes_ref.py`
  `jest`  = `tools/jest/__tests__/kardesRef.test.ts` (JS = Python kuralı)
Dosya her durumda geri yazılır. Koşu sürerken bu dosyalar düzenlenmez.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "nobet": ["python3", "tools/nobet/kardes_ref.py"],
    "jest": ["node_modules/.bin/jest", "--ci", "--silent", "tools/jest/__tests__/kardesRef.test.ts"],
}
JSY = "tools/jest/kardesRef.js"
PYY = "tools/nobet/ortak.py"
M = [
    # (ad, dosya, eski, yeni, denetçiler)
    ("M1 üreteç sabit dala döner", "src/sk/ekranlar/sezon/dil/cikar.mjs", "const REF = deger('--ref', KARDES.ref);", "const REF = deger('--ref', 'origin/sk');", ("nobet",)),
    ("M2 test env'siz kök + sabit dal", "src/sk/ekranlar/sefer/__tests__/sozlesme.test.ts", "const { kok: IOS, ref: IOS_REF } = kardesKaynak('IOS');",
     "const IOS = path.resolve(__dirname, '../../../../../../IOS');\nconst IOS_REF = 'origin/sk';", ("nobet",)),
    ("M3 pin'li üreteç env'i bırakır", "src/sk/terminal/araclar/ayna.mjs", [
        ("const env = (ad, yedek) => process.env[ad] || yedek;\n", ""),
        ("resolve(MASA, env('SK_TERMINAL_IOS_KOK', 'IOS'))", "resolve(MASA, 'IOS')"),
        ("env('SK_TERMINAL_IOS_REF', '810dba66')", "'810dba66'"),
        ("resolve(MASA, env('SK_TERMINAL_SERVER_KOK', 'Server'))", "resolve(MASA, 'Server')"),
        ("env('SK_TERMINAL_SERVER_REF', 'a79230ba')", "'a79230ba'"),
     ], None, ("nobet",)),
    ("M4 Python nöbeti sabit dal", "tools/nobet/tahta_sekme.py", 'r = subprocess.run(["git", "-C", kok, "show", f"{ref}:{yol}"]',
     'r = subprocess.run(["git", "-C", kok, "show", f"origin/sk:{yol}"]', ("nobet",)),
    ("M5 JS yardımcı ref adı kayar", JSY, "ref: 'SK_IOS_REF'", "ref: 'SK_IOS_REV'", ("nobet", "jest")),
    ("M6 Python yardımcı kök sırası kayar", PYY, '"IOS": (("SK_IOS_KOK", "SK_IOS_DIR"),', '"IOS": (("SK_IOS_DIR", "SK_IOS_KOK"),', ("nobet", "jest")),
    ("M7 Python yardımcı Server yedek kökü düşer", PYY, '"Server": (("SK_SERVER_DIR", "SK_AYNA_SERVER"),', '"Server": (("SK_SERVER_DIR",),', ("nobet", "jest")),
    ("M8 kapı env varlığına bağlanır", "src/sk/paket/__tests__/dil.test.ts", "kosullu(olculdu, 'IOS')('ad/oran:",
     "kosullu(olculdu && !!process.env.SK_AYNA_IOS, 'IOS')('ad/oran:", ("nobet",)),
    ("M8b kapı env'den atanmış ada bağlanır", "src/sk/paket/__tests__/dil.test.ts", "  kosullu(olculdu, 'IOS')('ad/oran:",
     "  const aynaKlasoru = process.env.SK_AYNA_IOS;\n  kosullu(olculdu && !!aynaKlasoru, 'IOS')('ad/oran:", ("nobet",)),
    ("M9 kabuk betiği sabit dal", "src/sk/ekranlar/sefer/nobet.sh", 'IOS=$(node "$K" IOS kok);       IOS_REF=$(node "$K" IOS ref)',
     'IOS=$(node "$K" IOS kok);       IOS_REF=origin/sk', ("nobet",)),
    ("M10 varsayılan ref kayar", JSY, "const VARSAYILAN_REF = 'origin/sk';", "const VARSAYILAN_REF = 'origin/main';", ("jest",)),
    ("M11 test yardımcısız git okur", "src/sk/paket/__tests__/dil.test.ts", "    const { kok, ref } = kardesKaynak('IOS');\n",
     "    const kok = path.resolve(PAKET, '../../../../IOS');\n    const ref = 'origin/sk';\n", ("nobet",)),
    ("M12 Server okuyucusu env'siz", "src/sk/ekranlar/defterler/sozlesme/yanit-aynasi.mjs", "const KARDES = kardesRef.kardesKaynak('Server');",
     "const KARDES = { kok: resolve(RN_KOK, '..', 'Server'), ref: process.argv[99] ?? 'HEAD' };", ("nobet",)),
    # Sahte pozitif sınavı (YEŞİL kalmalı)
    ("Y1 yorumda dal adı", "src/sk/ekranlar/sezon/dil/cikar.mjs", "const REF = deger('--ref', KARDES.ref);",
     "// env yoksa origin/sk (yardımcının varsayılanı)\nconst REF = deger('--ref', KARDES.ref);", ("nobet",)),
    ("Y2 yardımcı eşdeğer yazım", "src/sk/ekranlar/sezon/dil/cikar.mjs", "const KARDES = kardesRef.kardesKaynak('IOS');",
     "const { kardesKaynak } = kardesRef;\nconst KARDES = kardesKaynak('IOS');", ("nobet",)),
]


def kos(komut):
    return subprocess.run(komut, cwd=KOK, capture_output=True, text=True).returncode


def main():
    secim = sys.argv[1:]
    liste = [m for m in M if not secim or any(m[0].split()[0] == s for s in secim)]
    olen = gecersiz = 0
    for ad, yol, eski, yeni, denetciler in liste:
        sahte = ad.startswith("Y")
        p = os.path.join(KOK, yol)
        with open(p, encoding="utf-8") as f:
            asil = f.read()
        ciftler = eski if isinstance(eski, list) else [(eski, yeni)]  # çok parçalı mutant (M3)
        eksik = [e for e, _ in ciftler if asil.count(e) != 1]
        if eksik:
            print(f"{ad}: ÇAPA YOK ({len(eksik)} parça) — sayılmadı", flush=True)
            gecersiz += 1
            continue
        mutant = asil
        for e, y in ciftler:
            mutant = mutant.replace(e, y, 1)
        sonuc = {}
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(mutant)
            derlendi = kos(TSC) == 0 if yol.endswith((".ts", ".tsx")) else True
            if derlendi:
                for d in denetciler:
                    sonuc[d] = kos(DENETCI[d])
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        if not derlendi:
            print(f"{ad}: GEÇERSİZ (tsc derlemedi)", flush=True)
            gecersiz += 1
            continue
        if sahte:
            kirmizi = [d for d, k in sonuc.items() if k != 0]
            if kirmizi:
                print(f"{ad}: SAHTE POZİTİF ({', '.join(kirmizi)} kırmızı)", flush=True)
            else:
                olen += 1
                print(f"{ad}: yeşil kaldı ✓", flush=True)
            continue
        yasayan = [d for d, k in sonuc.items() if k == 0]
        if yasayan:
            print(f"{ad}: YAŞADI ({', '.join(yasayan)} yeşil)", flush=True)
        else:
            olen += 1
            print(f"{ad}: öldü ({', '.join(f'{d}={k}' for d, k in sonuc.items())})", flush=True)
    print(f"\nTUTTU {olen}/{len(liste)} · geçersiz {gecersiz}")
    temiz = subprocess.run(["git", "status", "--porcelain", "--", "src", "tools/jest", "tools/nobet/ortak.py", "tools/nobet/tahta_sekme.py"],
                           cwd=KOK, capture_output=True, text=True).stdout.strip()
    print("ağaç: temiz" if not temiz else f"ağaç KİRLİ:\n{temiz}")
    sys.exit(0 if olen == len(liste) and not temiz else 1)


if __name__ == "__main__":
    main()
