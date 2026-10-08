#!/usr/bin/env python3
"""Büyük harf rolünde çarpan x mutasyon koşusu (RN-birlesim-4 (c), Blok 82, KARAR 62 b, 2026-10-08; elle koşulur, nöbet değil).

iOS `RDLKasa.buyut` aynası: `buyukHarfDilde` büyüttükten sonra `sayı + X` → `sayı + x`.
Her mutasyon tek çapayı değiştirir. ÖNCE `tsc` ile derlenir: derlenmeyen mutant
GEÇERSİZ sayılır (öldü sayılmaz). Denetçi `jest` = harf + piyasa + sayı testleri
KIRMIZI vermeli — yeşil kalırsa mutasyon YAŞADI. Dosya her durumda geri yazılır.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
HA = "src/sk/harf/harf.ts"
ME = "src/sk/harf/Metin.tsx"
SA = "src/sk/sayi/sayi.ts"

TSC = ["node_modules/.bin/tsc", "--noEmit", "-p", "."]
DENETCI = {"jest": ["node_modules/.bin/jest", "--ci", "--silent", "src/sk/harf", "src/sk/piyasa/__tests__", "src/sk/sayi"]}

DESEN = r"/(?<![\p{L}\p{N}])(\d(?:[\d.,]*\d)?)X(?![\p{L}\p{N}])/gu"

M = [
    # (ad, dosya, eski, yeni, denetçiler)
    ("X1 x küçültme yok", HA, ".toUpperCase().replace(CARPAN_PARCASI, '$1x');", ".toUpperCase();", ["jest"]),
    ("X2 değiştirme X yazar", HA, ".replace(CARPAN_PARCASI, '$1x');", ".replace(CARPAN_PARCASI, '$1X');", ["jest"]),
    ("X3 yalnız TR'de küçülür", HA, ".replace(CARPAN_PARCASI, '$1x');", ".replace(dil === 'tr' ? CARPAN_PARCASI : /$^/, '$1x');", ["jest"]),
    ("X4 g bayrağı yok (yalnız ilk çarpan)", HA, DESEN, DESEN[:-2] + "u", ["jest"]),
    # (u bayrağını düşürmek tsc'de derlenmez — `\\p` sınıfı u ister; mutant değil, derleyici koruması.)
    ("X5 her X küçülür (MAx)", HA, ".replace(CARPAN_PARCASI, '$1x');", ".replace(/X/g, 'x');", ["jest"]),
    ("X6 arkada harf denetimi yok (B2X → B2x)", HA, r"/(?<![\p{L}\p{N}])(\d", r"/(\d", ["jest"]),
    ("X7 önde harf/rakam denetimi yok (0X1F → 0x1F)", HA, r")X(?![\p{L}\p{N}])/gu", r")X/gu", ["jest"]),
    ("X8 kod kipi kuralın dışında", HA, "  buyukHarfDilde(metin, kip === 'kod' ? 'en' : metinDili(metin));",
     "  kip === 'kod' ? metin.toUpperCase() : buyukHarfDilde(metin, metinDili(metin));", ["jest"]),
    ("X9 SK Text tek yardımcıyı atlar", ME, "typeof c === 'string' ? (dil ? buyukHarfDilde(c, dil) : buyukHarf(c, 'dil')) : c;",
     "typeof c === 'string' ? (dil ? buyukHarfDilde(c, dil) : buyukHarf(c, 'dil')).replace(/x\\b/g, 'X') : c;", ["jest"]),
    ("X10 kaldıraç sonda büyük X", SA, "  return sayiMetni(x, dil, { min: hane, max: hane }) + 'x';", "  return sayiMetni(x, dil, { min: hane, max: hane }) + 'X';", ["jest"]),
    ("X11 kaldıraç sonda ×", SA, "  return sayiMetni(x, dil, { min: hane, max: hane }) + 'x';", "  return sayiMetni(x, dil, { min: hane, max: hane }) + '×';", ["jest"]),
    ("X12 çarpan önde ×", SA, "  return sayiMetni(x, dil, hane) + 'x';", "  return '×' + sayiMetni(x, dil, hane);", ["jest"]),
]


def kos(komut):
    return subprocess.run(komut, cwd=KOK, capture_output=True, text=True).returncode


def main():
    secim = sys.argv[1:]
    liste = [m for m in M if not secim or any(m[0].split()[0] == s for s in secim)]
    olen = gecersiz = 0
    for ad, yol, eski, yeni, denetciler in liste:
        p = os.path.join(KOK, yol)
        with open(p, encoding="utf-8") as f:
            asil = f.read()
        if asil.count(eski) != 1:
            print(f"{ad}: ÇAPA YOK ({asil.count(eski)} eşleşme) — sayılmadı", flush=True)
            gecersiz += 1
            continue
        sonuc = {}
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni, 1))
            derlendi = kos(TSC) == 0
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
        yasayan = [d for d, k in sonuc.items() if k == 0]
        if yasayan:
            print(f"{ad}: YAŞADI ({', '.join(yasayan)} yeşil)", flush=True)
        else:
            olen += 1
            print(f"{ad}: öldü ({', '.join(f'{d}={k}' for d, k in sonuc.items())})", flush=True)
    print(f"\nTUTTU {olen}/{len(liste)} · geçersiz {gecersiz}")
    temiz = subprocess.run(["git", "status", "--porcelain", "--", "src"], cwd=KOK, capture_output=True, text=True).stdout.strip()
    print("ağaç: temiz" if not temiz else f"ağaç KİRLİ:\n{temiz}")
    sys.exit(0 if olen == len(liste) and not temiz else 1)


if __name__ == "__main__":
    main()
