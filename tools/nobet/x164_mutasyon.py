#!/usr/bin/env python3
"""X164 mutasyon koşusu (iOS X157 hatasını RN'e bilerek sokar; elle koşulur, nöbet değil).
Her mutant tek çapa; derlenmeyen GEÇERSİZ; denetçi jest KIRMIZI vermeli; C* kontrol yeşil kalmalı. Dosya her durumda geri
yazılır. Alt süreçler süre sınırlı (tsc/jest 300 sn).
  `jest` = `src/providers/Price/__tests__/x164-canli-oncelik.test.tsx`
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True, timeout=120).stdout.strip()
TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
JEST = ["node", "node_modules/.bin/jest", "--ci", "--silent", "src/providers/Price/__tests__/x164-canli-oncelik.test.tsx"]
LT, ST, HK = "src/hook/useLiveTicker.ts", "src/hook/useSymbolStats.ts", "src/providers/Price/hooks.ts"
M = [
    ("T1 tickers depoya yazar (iOS X157 hatası)", HK, "    queryFn: () => tickerlariGetir(),",
     "    queryFn: () => tickerlariGetir().then(t => { fiyatDeposu.fiyatlariAl(t); return t; }),", True),
    ("T2 OFFLINE'da ticker fiyatına düşer", LT, "      price: 0,\n", "      price: ticker?.currentPrice ?? 0,\n", True),
    ("T3 gösterilen fiyat ticker'dan", ST, "      currentPrice: ani.fiyat,", "      currentPrice: ticker.currentPrice,", True),
    ("C1 kontrol: 24 sa yüzde yine ticker'dan (eşdeğer yazım)", LT, "changePercent: ticker?.priceChangePercentage24h ?? NaN,",
     "changePercent: (ticker?.priceChangePercentage24h) ?? NaN,", False),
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
