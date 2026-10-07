#!/usr/bin/env python3
"""Sayı biçimi mutasyon koşusu (R-K6, 2026-10-07; elle koşulur, nöbet değil).

Nöbet: `src/sk/sayi/__tests__/sayi.test.ts` (Server vektör aynası, Intl ölçümü,
eksen JS, iki grafik sayfasının davranışı) + bicim kopyalarının testleri.
Her mutasyon kararın bir maddesini bozar (KARAR 52 i · KARAR 62 · K6); hedef
jest KIRMIZI olmalı. Dosya her durumda geri yazılır; sonda git status temiz.
`sanal_dolar_mutasyon.py` deseni.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
SY = "src/sk/sayi/sayi.ts"
HTML = "android/app/src/main/assets/charts/grafik.html"
GS = "src/sk/terminal/grafik/grafikSayfasi.ts"
T_SAYI = ["src/sk/sayi"]
M = [
    ("M1 TR ayraçları en-US", SY, "tr: { binlik: '.', ondalik: ',' },", "tr: { binlik: ',', ondalik: '.' },", T_SAYI),
    ("M2 TR yüzdede % sonda", SY, "return dil === 'tr' ? `${isaret}%${govde}` : `${isaret}${govde}%`;", "return `${isaret}${govde}%`;", T_SAYI),
    ("M3 sıfıra yuvarlanan negatif '-' taşır", SY, "const isaret = sifir ? '' : n < 0 ? '-' : isaretli ? '+' : '';", "const isaret = n < 0 ? '-' : isaretli && !sifir ? '+' : '';", T_SAYI),
    ("M4 fiyat hanesi eski 4 bandı", SY, "  if (p >= 0.01) return 5;\n  return 8;\n};", "  if (p >= 0.01) return 4;\n  return 8;\n};", T_SAYI),
    ("M5 fiyat eksisi $'dan sonra", SY, "return g.startsWith('-') ? `-$${g.slice(1)}` : `$${g}`;\n};\n\n/** Yüzde", "return `$${g}`;\n};\n\n/** Yüzde", T_SAYI),
    ("M6 kaldıraç ×", SY, "  return sayiMetni(x, dil, { min: hane, max: hane }) + 'x';", "  return sayiMetni(x, dil, { min: hane, max: hane }) + '×';", T_SAYI + ["src/sk/piyasa", "src/sk/terminal/__tests__/kural.test.ts"]),
    ("M7 eksen JS ondalık hep nokta", SY, "+(k?o+k:'');}`;", "+(k?'.'+k:'');}`;", T_SAYI),
    ("M8 grafik.html kopyası kaydı", HTML, "return p>=1000?2:p>=1?3:p>=0.01?5:8;}", "return p>=1000?2:p>=1?3:p>=0.01?4:8;}", T_SAYI),
    ("M9 terminal sayfası dili yok sayar", GS, "ayr=a.yerel==='tr-TR'?['.',',']:[',','.'];", "ayr=[',','.'];", T_SAYI),
    ("M10 A-2 sayfası hane güncellemez", HTML, "        if (typeof f === 'number' && isFinite(f) && BASAMAK(f) !== hane) {", "        if (false) {", T_SAYI),
    ("M11 terminal kaldıraç dilsiz", "src/sk/terminal/bicim.ts", "kaldiracMetni(x, dil, 1);", "kaldiracMetni(x, 'en', 1);", ["src/sk/terminal/__tests__/kural.test.ts"]),
    ("M12 canlı fiyat TR'de en-US", "src/sk/terminal/SkPazarListesi.tsx", "metin={hal === 'canli' && fiyat !== null ? fiyatIkiHane(fiyat, seciliParaDili()) : '—'}", "metin={hal === 'canli' && fiyat !== null ? fiyatIkiHane(fiyat, 'en') : '—'}", ["src/sk/terminal/__tests__/kok.test.tsx"]),
    ("M13 uyanış yüzdesi U+2212", "src/sk/uyanis/cekirdek/bicim.ts", "export const yuzde = (n: number, dil: SayiDili, basamak = 2): string => yuzdeMetni(n, dil, basamak);", "export const yuzde = (n: number, dil: SayiDili, basamak = 2): string => yuzdeMetni(n, dil, basamak).replace('-', '\\u2212');", ["__tests__/sk-uyanis/cekirdek.test.ts"]),
    ("M14 CH 1.3 tam kaldıraca ondalık", SY, "kaldiracMetni(x, dil, Number.isInteger(x) ? 0 : 1);", "kaldiracMetni(x, dil, 1);", T_SAYI),
]


def jest(hedef):
    komut = ["perl", "-e", "alarm 600; exec @ARGV", "npx", "jest", "--silent", *hedef]
    r = subprocess.run(komut, cwd=KOK, capture_output=True, text=True)
    son = [s for s in (r.stdout + r.stderr).splitlines() if s.startswith("Tests:")]
    return r.returncode, (son[-1] if son else "(Tests satırı yok)")


def main():
    sonuc = []
    for ad, yol, eski, yeni, hedef in M:
        p = os.path.join(KOK, yol)
        with open(p, encoding="utf-8") as f:
            asil = f.read()
        if asil.count(eski) != 1:
            sonuc.append((ad, "ÇAPA YOK", f"{asil.count(eski)} eşleşme"))
            print(f"{ad}: ÇAPA YOK ({asil.count(eski)} eşleşme)", flush=True)
            continue
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni, 1))
            kod, ozet = jest(hedef)
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        sonuc.append((ad, "ÖLDÜ ✓" if kod != 0 else "YAŞADI ✗", ozet))
        print(f"{ad}: {sonuc[-1][1]} · {ozet}", flush=True)
    durum = subprocess.run(["git", "status", "--short"], cwd=KOK, capture_output=True, text=True).stdout
    olen = sum(1 for _a, s, _o in sonuc if s.startswith("ÖLDÜ"))
    print(f"\nMUTASYON {olen}/{len(M)} öldü · git status: {'temiz' if not durum.strip() else durum}")
    sys.exit(0 if olen == len(M) and not durum.strip() else 1)


if __name__ == "__main__":
    main()
