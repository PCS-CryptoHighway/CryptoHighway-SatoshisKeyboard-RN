#!/usr/bin/env python3
"""Süresiz alt süreç nöbeti + yardımcı mutasyon koşusu (X222; elle koşulur, nöbet değil).
Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Derlenenlerde listelenen HER denetçi KIRMIZI
vermeli — biri yeşil kalırsa mutasyon YAŞADI. C* kontrolleri eşdeğer değişikliktir:
hepsi YEŞİL kalmalı. Dosya her durumda geri yazılır. Koşu sürerken bu dosyalar düzenlenmez.
Her alt süreç süre sınırlı (jest 300 sn, ötekiler 120 sn; SIGKILL).
  `nobet` = `tools/nobet/alt_surec.py`
  `jest`  = `tools/jest/__tests__/altSurec.test.ts`
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True, timeout=120).stdout.strip()
YAR = "tools/jest/altSurec.ts"
P02 = "src/sk/ekranlar/train/__tests__/p02.test.tsx"
SAN = "src/sk/para/__tests__/sanalDolar.test.ts"
LIS = "__tests__/acik-kaynak/lisanslar.test.tsx"
P11 = "src/sk/ekranlar/train/__tests__/p11.test.tsx"
SAB = "tools/ch-dil/sabitDize.ts"
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {
    "nobet": ["python3", "tools/nobet/alt_surec.py"],
    "jest": ["node", "node_modules/.bin/jest", "--ci", "--silent", "tools/jest/__tests__/altSurec.test.ts"],
}
SURE = {"nobet": 120, "jest": 300}
YARDIMCI_P02 = "import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';"
YARDIMCI_SAN = "import { sinirliExecFileSync as execFileSync } from '../../../../tools/jest/altSurec';"
M = [
    # (ad, dosya, eski, yeni, denetçiler)
    ("T1 p02 ham spawnSync'e döner", P02, YARDIMCI_P02, "import { spawnSync } from 'child_process';", ("nobet",)),
    ("T2 node: önekli ham execFileSync", SAN, YARDIMCI_SAN, "import { execFileSync } from 'node:child_process';", ("nobet",)),
    ("T3 çok satırlı ham import", SAN, YARDIMCI_SAN, "import {\n  execFileSync,\n} from 'child_process';", ("nobet",)),
    ("T4 require biçimi", SAN, YARDIMCI_SAN, "const { execFileSync } = require('child_process');", ("nobet",)),
    ("T5 jest.requireActual biçimi (eski lisanslar)", LIS,
     "import { sinirliExecFileSync as execFileSync } from '../../tools/jest/altSurec';",
     "const { execFileSync } = jest.requireActual('child_process');", ("nobet",)),
    ("T6 p11 satır içi ham kopya geri gelir", P11,
     "import { sinirliSpawnSync } from '../../../../../tools/jest/altSurec';",
     "import { spawnSync as sinirliSpawnSync } from 'child_process';", ("nobet",)),
    ("T7 jest yardımcısı (sabitDize) ham execSync", SAB,
     "import { sinirliExecSync as execSync } from '../jest/altSurec';",
     "import { execSync } from 'node:child_process';", ("nobet",)),
    ("T8 yardımcı: SIGKILL düşer (SIGTERM'i yok sayan süreç sınırı aşar)", YAR,
     "  killSignal: 'SIGKILL' as const,\n});", "});", ("jest",)),
    ("T9 yardımcı: girdisiz stdin boru olur", YAR,
     "  stdio: secenek.input === undefined ? (['ignore', 'pipe', 'pipe'] as const) : ('pipe' as const),",
     "  stdio: 'pipe' as const,", ("jest",)),
    ("T10 yardımcı: exec* sınır aşımı ham hatayla çıkar (metin kaybolur)", YAR,
     "    if ((e as NodeJS.ErrnoException).code === 'ETIMEDOUT') throw new Error(asimMetni(komut, argumanlar, ms));\n",
     "", ("jest",)),
    ("T11 yardımcı: çağıranın timeout'u sınırı ezer", YAR,
     "  ...secenek,\n  timeout: ms,", "  timeout: ms,\n  ...secenek,", ("jest",)),
    ("T12 nöbet kapsamı: tools/jest dışarıda kalır", "tools/nobet/alt_surec.py",
     '        or yol.startswith(("tools/jest/", "tools/ch-dil/"))', "        or False", ("nobet",)),
    ("C1 kontrol: yalnız tip importu", P02, YARDIMCI_P02,
     YARDIMCI_P02 + "\nimport type { SpawnSyncReturns } from 'child_process';\nexport type _Kontrol = SpawnSyncReturns<string>;", ()),
    ("C2 kontrol: yorumda modül adı", SAN, YARDIMCI_SAN, YARDIMCI_SAN + "\n// child_process yerine yardımcı", ()),
]


def oku(p):
    with open(os.path.join(KOK, p), encoding="utf-8") as f:
        return f.read()


def yaz(p, s):
    with open(os.path.join(KOK, p), "w", encoding="utf-8") as f:
        f.write(s)


def kos(cmd, sure=120):
    try:
        return subprocess.run(cmd, cwd=KOK, capture_output=True, text=True, timeout=sure).returncode
    except subprocess.TimeoutExpired:
        return 124


def main():
    print("taban:", {k: kos(v, SURE[k]) for k, v in DENETCI.items()}, "tsc", kos(TSC, 300))
    oldu = yasadi = gecersiz = kontrol_kirmizi = 0
    for ad, dosya, eski, yeni, denetciler in M:
        orijinal = oku(dosya)
        if orijinal.count(eski) != 1:
            print(f"?? {ad}: çapa {orijinal.count(eski)} kez ({dosya})")
            gecersiz += 1
            continue
        yaz(dosya, orijinal.replace(eski, yeni, 1))
        try:
            if dosya.endswith((".ts", ".tsx")) and kos(TSC, 300) != 0:
                print(f"-- {ad}: derlenmedi → GEÇERSİZ")
                gecersiz += 1
                continue
            sonuc = {k: kos(DENETCI[k], SURE[k]) for k in (denetciler or DENETCI.keys())}
            if not denetciler:
                if all(v == 0 for v in sonuc.values()):
                    print(f"ok {ad}: yeşil kaldı {sonuc}")
                else:
                    print(f"!! {ad}: KONTROL KIRMIZI {sonuc}")
                    kontrol_kirmizi += 1
                continue
            if all(v != 0 for v in sonuc.values()):
                print(f"++ {ad}: öldü {sonuc}")
                oldu += 1
            else:
                print(f"!! {ad}: YAŞADI {sonuc}")
                yasadi += 1
        finally:
            yaz(dosya, orijinal)
    print("geri alma tabanı:", {k: kos(v, SURE[k]) for k, v in DENETCI.items()})
    print(f"SONUÇ: öldü {oldu} · yaşadı {yasadi} · geçersiz {gecersiz} · kontrol kırmızı {kontrol_kirmizi}")
    sys.exit(0 if yasadi == 0 and gecersiz == 0 and kontrol_kirmizi == 0 else 1)


if __name__ == "__main__":
    main()
