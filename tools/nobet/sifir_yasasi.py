#!/usr/bin/env python3
"""ZERO LAW durum sözleri ekranın dilinde (R-durum 2026-10-08; iOS dil-rol KARAR 58 b · 61 a).

Bir örnek (TR'de "NOT YET", "UNMARKED") → aynı roldeki her yer. İki ölçü:
  1. `src/sk/sifir/ayna.json` iOS `ZeroLaw.swift` @ origin/sk ile aynı (`uret.mjs --dogrula`;
     iOS yoksa ⚪). Sözlük yalnız iki dilli `dil("EN", "TR")` biçimini kabul eder.
  2. Ürün kodunda (`src/**/*.ts(x)`; testler, `src/sk/sifir/` ve Admin ekranları hariç)
     durum sözü LİTERAL yazılmaz — EN ("NOT YET" · "UNMARKED" · "UNSEALED" · "UNMEASURED" ·
     "DAY ONE") ya da TR ("HENÜZ DEĞİL" …) tek dilli kopya ya da "TO ${n}" hedef kalıbı 🔴.
     Söz `SifirYasasi`dan gelir. Yorum satırları sayılmaz.
Vakum: tarama 0 dosya görürse ⚪ (yeşil değil); tüketici (`sifir/sifir` içe aktaran) sayısı
TABAN'ın altına düşerse 🔴 (sözlük sessizce koddan çıkmış olur).
"""
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK, YESIL, KIRMIZI, OLCULEMEDI, bitir, izlenen_dosyalar  # noqa: E402

# R-durum'da bağlanan tüketiciler: ilerleme · ayarlar · lonca · sezon · kanıt · mağaza · üst bar · salon.
TUKETICI_TABAN = 8

SOZLER = ["NOT YET", "UNMARKED", "UNSEALED", "UNMEASURED", "DAY ONE",
          "HENÜZ DEĞİL", "İŞARETSİZ", "MÜHÜRSÜZ", "ÖLÇÜLMEDİ", "İLK GÜN"]
LITERAL = re.compile(r"""(['"`])(?:%s)\1""" % "|".join(re.escape(s) for s in SOZLER))
# `'NOT YET'` gömülü şablon: `${x > 0 ? … : 'NOT YET'} / member` → LITERAL yakalar; çıplak "TO ${n}":
HEDEF = re.compile(r"`(?:TO|HEDEF) \$\{")
YORUM = re.compile(r"^\s*(//|\*|/\*)")

r = subprocess.run(["node", os.path.join(KOK, "src/sk/sifir/uret.mjs"), "--dogrula"],
                   cwd=KOK, capture_output=True, text=True)
if r.returncode == 2:
    bitir(OLCULEMEDI, f"sifir_yasasi: iOS ZeroLaw.swift okunamadı — {(r.stderr or r.stdout).strip()[:120]}")
kirmizi = []
if r.returncode != 0:
    kirmizi.append((r.stderr or r.stdout).strip().splitlines()[0])

dosyalar = [p for p in izlenen_dosyalar("src/*.ts", "src/*.tsx")
            if "__tests__" not in p and "__yardim__" not in p
            and not p.startswith("src/sk/sifir/") and not p.startswith("src/screens/Admin/")]
if not dosyalar:
    bitir(OLCULEMEDI, "sifir_yasasi: taranacak dosya yok (vakum)")

tuketici = 0
for p in dosyalar:
    with open(os.path.join(KOK, p), encoding="utf-8") as f:
        satirlar = f.read().splitlines()
    if any("sifir/sifir'" in s for s in satirlar):
        tuketici += 1
    for i, s in enumerate(satirlar, 1):
        if YORUM.match(s):
            continue
        if LITERAL.search(s):
            kirmizi.append(f"{p}:{i} tek dilli durum sözü literal (SifirYasasi kullan)")
        elif HEDEF.search(s):
            kirmizi.append(f"{p}:{i} elle hedef kalıbı (SifirYasasi.toTarget kullan)")

if tuketici < TUKETICI_TABAN:
    kirmizi.append(f"tüketici {tuketici} < taban {TUKETICI_TABAN} (sözlük koddan çıkmış)")

if kirmizi:
    for k in kirmizi:
        print(f"   {k}")
    bitir(KIRMIZI, f"sifir_yasasi: {len(kirmizi)} ihlal")
bitir(YESIL, f"sifir_yasasi: ayna iOS ile aynı · {len(dosyalar)} dosya, literal 0 · tüketici {tuketici}")
