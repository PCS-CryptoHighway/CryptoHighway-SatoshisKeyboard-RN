#!/usr/bin/env python3
"""X243 · X240 mutasyon koşusu (Terminal düşen mum rolü + OFFLINE satırı; elle koşulur, nöbet değil).
Her mutant tek çapa; derlenmeyen GEÇERSİZ; denetçi jest KIRMIZI vermeli; C* kontrol yeşil kalmalı. Dosya her durumda geri
yazılır. Alt süreçler süre sınırlı (tsc/jest 300 sn).
  `jest` = `src/sk/terminal/__tests__/x243-x240.test.tsx` + `x231-mum.test`
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True, timeout=120).stdout.strip()
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
JEST = ["node", "node_modules/.bin/jest", "--ci", "--silent", "src/sk/terminal/__tests__/x243-x240.test.tsx", "src/sk/terminal/__tests__/x231-mum.test.tsx"]
G = "src/sk/terminal/grafik/SkTerminalGrafigi.tsx"
M = [
    ("T1 düşen mum kor rolüne döner", G, "      dusus: r.zarar,", "      dusus: r.kor,", True),
    ("T2 düşen mum veri rengi (yön kaybolur)", G, "      dusus: r.zarar,", "      dusus: r.veri,", True),
    ("T3 OFFLINE satırı ortaya döner (X240 öncesi)", G,
     "  katman: { position: 'absolute', left: 0, top: 0, padding: 8, alignItems: 'flex-start' },",
     "  katman: { position: 'absolute', left: 8, right: 8, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },", True),
    ("T4 kapsül zemini düşer", G, "[styles.kapsul, { backgroundColor: withAlpha(r.zemin, SATIR_ZEMINI) }]", "[styles.kapsul]", True),
    ("T5 kapsül zemini opak", G, "withAlpha(r.zemin, SATIR_ZEMINI)", "withAlpha(r.zemin, 1)", True),
    ("C1 kontrol: kapsül stil sırası", G, "  kapsul: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },",
     "  kapsul: { borderRadius: 999, paddingVertical: 4, paddingHorizontal: 8 },", False),
]


def kos(cmd):
    try:
        return subprocess.run(cmd, cwd=KOK, capture_output=True, text=True, timeout=300).returncode
    except subprocess.TimeoutExpired:
        return 124


def main():
    print("taban: jest", kos(JEST), "tsc", kos(TSC))
    oldu = yasadi = gecersiz = kk = 0
    for ad, dosya, eski, yeni, kirmizi in M:
        p = os.path.join(KOK, dosya)
        orijinal = open(p, encoding="utf-8").read()
        if orijinal.count(eski) != 1:
            print(f"?? {ad}: çapa {orijinal.count(eski)} kez"); gecersiz += 1; continue
        open(p, "w", encoding="utf-8").write(orijinal.replace(eski, yeni, 1))
        try:
            if kos(TSC) != 0:
                print(f"-- {ad}: derlenmedi → GEÇERSİZ"); gecersiz += 1; continue
            j = kos(JEST)
            if kirmizi:
                if j != 0: print(f"++ {ad}: öldü"); oldu += 1
                else: print(f"!! {ad}: YAŞADI"); yasadi += 1
            elif j == 0: print(f"ok {ad}: yeşil kaldı")
            else: print(f"!! {ad}: KONTROL KIRMIZI"); kk += 1
        finally:
            open(p, "w", encoding="utf-8").write(orijinal)
    print("geri alma tabanı: jest", kos(JEST))
    print(f"SONUÇ: öldü {oldu} · yaşadı {yasadi} · geçersiz {gecersiz} · kontrol kırmızı {kk}")
    sys.exit(0 if yasadi == gecersiz == kk == 0 else 1)


if __name__ == "__main__":
    main()
